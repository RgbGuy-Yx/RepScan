import os
from types import SimpleNamespace
from unittest.mock import patch
from uuid import uuid4

import pytest
from httpx import ASGITransport, AsyncClient
from langchain_core.messages import AIMessage
from langchain_core.outputs import ChatGeneration, LLMResult

from app.main import create_app
from app.services.observability import (
    ai_observability,
    configure_langsmith,
    get_request_id,
)
from app.services.rag.graph import verify_and_format_proof_node


@pytest.fixture(autouse=True)
def reset_observability():
    ai_observability.reset()
    yield
    ai_observability.reset()


@pytest.mark.asyncio
async def test_request_id_propagation_and_validation_header():
    app = create_app()
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Incoming X-Request-Id is echoed back
        resp = await client.get("/api/v1/health", headers={"X-Request-Id": "trace-abc-123"})
        assert resp.status_code == 200
        assert resp.headers.get("X-Request-Id") == "trace-abc-123"
        data = resp.json()
        assert "sarvam_configured" in data
        assert "langsmith_enabled" in data

        # Missing header generates one even on 422 validation failure
        err_resp = await client.post("/api/v1/chat", json={"business_id": "b1", "query": "   "})
        assert err_resp.status_code == 422
        assert err_resp.headers.get("X-Request-Id")
        assert get_request_id() == "-"


@pytest.mark.asyncio
async def test_observability_endpoint_and_rag_metrics():
    state = {
        "draft_answer": "Service was friendly.",
        "sources": [
            {"raw_item_id": "real-1", "excerpt": "friendly staff"},
            {"raw_item_id": "fake-id", "excerpt": "invented"},
        ],
        "retrieved_docs": [
            {
                "raw_item_id": "real-1",
                "content": "The clinic has super friendly staff and clean rooms.",
                "platform": "google",
                "author": "Nina",
                "rating": 5.0,
                "date": "2026-10-01",
            }
        ],
        "structured_context": {"total_reviews": 1},
    }
    await verify_and_format_proof_node(state)

    app = create_app()
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        obs_resp = await client.get("/api/v1/observability")
        assert obs_resp.status_code == 200
        payload = obs_resp.json()
        assert payload["rag_quality"]["total_queries"] == 1
        assert payload["rag_quality"]["citations"]["raw_total"] == 2
        assert payload["rag_quality"]["citations"]["validated_total"] == 1
        assert payload["rag_quality"]["citations"]["dropped_total"] == 1
        assert payload["rag_quality"]["citations"]["drop_rate"] == 0.5
        assert payload["rag_quality"]["confidence_distribution"]["Low"] == 1
        assert "cache" in payload
        assert "providers" in payload


def test_langchain_callback_tracks_tokens_and_rate_limits():
    cb = ai_observability.get_langchain_callback(operation="test_op")
    run_id = uuid4()
    cb.on_chat_model_start({}, [[]], run_id=run_id)

    ai_msg = AIMessage(
        content="ok",
        usage_metadata={"input_tokens": 120, "output_tokens": 45, "total_tokens": 165},
    )
    result = LLMResult(generations=[[ChatGeneration(message=ai_msg)]])
    cb.on_llm_end(result, run_id=run_id)

    err_run_id = uuid4()
    cb.on_chat_model_start({}, [[]], run_id=err_run_id)
    cb.on_llm_error(RuntimeError("Error code: 429 - rate_limit_exceeded"), run_id=err_run_id)

    snapshot = ai_observability.get_snapshot()
    groq_stats = snapshot["providers"]["groq"]
    assert groq_stats["calls"] == 2
    assert groq_stats["errors"] == 1
    assert groq_stats["rate_limits_429"] == 1
    assert groq_stats["tokens"]["input"] == 120
    assert groq_stats["tokens"]["output"] == 45
    assert groq_stats["tokens"]["total"] == 165


def test_configure_langsmith_sets_env_when_enabled():
    env_keys = (
        "LANGSMITH_TRACING",
        "LANGCHAIN_TRACING_V2",
        "LANGSMITH_API_KEY",
        "LANGCHAIN_API_KEY",
        "LANGSMITH_PROJECT",
        "LANGCHAIN_PROJECT",
        "LANGSMITH_ENDPOINT",
    )
    saved = {key: os.environ.get(key) for key in env_keys}
    try:
        for key in env_keys:
            os.environ.pop(key, None)

        with (
            patch("app.services.observability.settings.LANGSMITH_TRACING", True),
            patch("app.services.observability.settings.LANGSMITH_API_KEY", "lsv2_test_key"),
            patch("app.services.observability.settings.LANGSMITH_PROJECT", "repscan-prod"),
        ):
            enabled = configure_langsmith()
            assert enabled is True
            assert os.environ["LANGSMITH_TRACING"] == "true"
            assert os.environ["LANGCHAIN_TRACING_V2"] == "true"
            assert os.environ["LANGSMITH_API_KEY"] == "lsv2_test_key"
            assert os.environ["LANGSMITH_PROJECT"] == "repscan-prod"
    finally:
        for key, prev in saved.items():
            if prev is None:
                os.environ.pop(key, None)
            else:
                os.environ[key] = prev
