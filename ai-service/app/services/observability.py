import logging
import os
import threading
import time
from contextvars import ContextVar, Token
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Any
from uuid import UUID

from langchain_core.callbacks import BaseCallbackHandler
from langchain_core.outputs import LLMResult

from app.config.settings import settings

logger = logging.getLogger(__name__)

# Request-scoped correlation ID shared across logs and async tasks
_request_id_ctx: ContextVar[str] = ContextVar("repscan_request_id", default="-")


def get_request_id() -> str:
    """Return the active correlation request ID for the current async context."""
    return _request_id_ctx.get()


def set_request_id(request_id: str) -> Token[str]:
    """Bind a correlation request ID to the current async context."""
    return _request_id_ctx.set(request_id or "-")


def reset_request_id(token: Token[str]) -> None:
    """Restore the previous correlation request ID context token."""
    _request_id_ctx.reset(token)


def configure_langsmith() -> bool:
    """
    Export LangSmith tracing environment variables when configured via settings.

    LangChain and LangGraph read tracing flags from ``os.environ`` rather than
    Pydantic settings, so syncing them explicitly makes ``.env`` configuration
    take effect automatically without extra code changes in chains or graphs.
    """
    if not (settings.LANGSMITH_TRACING and settings.LANGSMITH_API_KEY.strip()):
        return False

    os.environ["LANGSMITH_TRACING"] = "true"
    os.environ["LANGCHAIN_TRACING_V2"] = "true"
    os.environ["LANGSMITH_API_KEY"] = settings.LANGSMITH_API_KEY.strip()
    os.environ["LANGCHAIN_API_KEY"] = settings.LANGSMITH_API_KEY.strip()
    os.environ["LANGSMITH_PROJECT"] = settings.LANGSMITH_PROJECT
    os.environ["LANGCHAIN_PROJECT"] = settings.LANGSMITH_PROJECT
    os.environ["LANGSMITH_ENDPOINT"] = settings.LANGSMITH_ENDPOINT
    return True


def is_rate_limit_error(error: BaseException | str) -> bool:
    """Best-effort detection of upstream HTTP 429 / rate-limit errors."""
    text = str(error).lower()
    return "429" in text or "rate limit" in text or "rate_limit" in text or "too many requests" in text


@dataclass
class ProviderStats:
    calls: int = 0
    errors: int = 0
    rate_limits_429: int = 0
    retries: int = 0
    total_latency_ms: float = 0.0
    max_latency_ms: float = 0.0
    input_tokens: int = 0
    output_tokens: int = 0
    total_tokens: int = 0
    last_error: str | None = None
    last_error_at: str | None = None

    def to_dict(self) -> dict[str, Any]:
        avg_latency = round(self.total_latency_ms / self.calls, 2) if self.calls > 0 else 0.0
        return {
            "calls": self.calls,
            "errors": self.errors,
            "error_rate": round(self.errors / self.calls, 4) if self.calls > 0 else 0.0,
            "rate_limits_429": self.rate_limits_429,
            "retries": self.retries,
            "avg_latency_ms": avg_latency,
            "max_latency_ms": round(self.max_latency_ms, 2),
            "tokens": {
                "input": self.input_tokens,
                "output": self.output_tokens,
                "total": self.total_tokens,
            },
            "last_error": self.last_error,
            "last_error_at": self.last_error_at,
        }


@dataclass
class EndpointStats:
    calls: int = 0
    errors: int = 0
    cache_hits: int = 0
    total_latency_ms: float = 0.0
    max_latency_ms: float = 0.0

    def to_dict(self) -> dict[str, Any]:
        avg_latency = round(self.total_latency_ms / self.calls, 2) if self.calls > 0 else 0.0
        return {
            "calls": self.calls,
            "errors": self.errors,
            "cache_hits": self.cache_hits,
            "avg_latency_ms": avg_latency,
            "max_latency_ms": round(self.max_latency_ms, 2),
        }


@dataclass
class RagQualityStats:
    total_queries: int = 0
    zero_review_fast_paths: int = 0
    chroma_fallbacks: int = 0
    semantic_docs_total: int = 0
    combined_docs_total: int = 0
    raw_citations_total: int = 0
    validated_citations_total: int = 0
    dropped_citations_total: int = 0
    guardrail_source_fallbacks: int = 0
    confidence_distribution: dict[str, int] = field(
        default_factory=lambda: {"High": 0, "Medium": 0, "Low": 0}
    )

    def to_dict(self) -> dict[str, Any]:
        queries = self.total_queries
        raw_total = self.raw_citations_total
        return {
            "total_queries": queries,
            "zero_review_fast_paths": self.zero_review_fast_paths,
            "chroma_fallbacks": self.chroma_fallbacks,
            "chroma_fallback_rate": round(self.chroma_fallbacks / queries, 4) if queries > 0 else 0.0,
            "avg_semantic_docs": round(self.semantic_docs_total / queries, 2) if queries > 0 else 0.0,
            "avg_combined_docs": round(self.combined_docs_total / queries, 2) if queries > 0 else 0.0,
            "citations": {
                "raw_total": raw_total,
                "validated_total": self.validated_citations_total,
                "dropped_total": self.dropped_citations_total,
                "drop_rate": round(self.dropped_citations_total / raw_total, 4) if raw_total > 0 else 0.0,
            },
            "guardrail_source_fallbacks": self.guardrail_source_fallbacks,
            "confidence_distribution": dict(self.confidence_distribution),
        }


def _extract_llm_tokens(response: LLMResult) -> tuple[int, int, int]:
    """Extract (input_tokens, output_tokens, total_tokens) from LangChain LLMResult."""
    input_tokens = 0
    output_tokens = 0
    total_tokens = 0

    for gen_list in response.generations:
        for gen in gen_list:
            msg = getattr(gen, "message", None)
            usage = getattr(msg, "usage_metadata", None) if msg is not None else None
            if isinstance(usage, dict):
                input_tokens += int(usage.get("input_tokens") or usage.get("prompt_tokens") or 0)
                output_tokens += int(usage.get("output_tokens") or usage.get("completion_tokens") or 0)
                total_tokens += int(usage.get("total_tokens") or 0)

    if total_tokens == 0 and isinstance(response.llm_output, dict):
        token_usage = response.llm_output.get("token_usage") or response.llm_output.get("usage") or {}
        if isinstance(token_usage, dict):
            input_tokens = int(token_usage.get("prompt_tokens") or token_usage.get("input_tokens") or 0)
            output_tokens = int(token_usage.get("completion_tokens") or token_usage.get("output_tokens") or 0)
            total_tokens = int(token_usage.get("total_tokens") or (input_tokens + output_tokens))

    if total_tokens == 0 and (input_tokens or output_tokens):
        total_tokens = input_tokens + output_tokens

    return input_tokens, output_tokens, total_tokens


class LangChainObservabilityCallback(BaseCallbackHandler):
    """Lightweight LangChain callback handler capturing real token usage, latency, and rate limits."""

    def __init__(self, observability: "AIObservabilityService", operation: str = "llm") -> None:
        super().__init__()
        self._obs = observability
        self._operation = operation
        self._starts: dict[UUID, float] = {}

    def on_llm_start(
        self,
        serialized: dict[str, Any],
        prompts: list[str],
        *,
        run_id: UUID,
        **kwargs: Any,
    ) -> None:
        self._starts[run_id] = time.perf_counter()

    def on_chat_model_start(
        self,
        serialized: dict[str, Any],
        messages: list[list[Any]],
        *,
        run_id: UUID,
        **kwargs: Any,
    ) -> None:
        self._starts[run_id] = time.perf_counter()

    def on_llm_end(self, response: LLMResult, *, run_id: UUID, **kwargs: Any) -> None:
        started = self._starts.pop(run_id, None)
        latency_ms = (time.perf_counter() - started) * 1000.0 if started is not None else 0.0
        in_tok, out_tok, tot_tok = _extract_llm_tokens(response)

        self._obs.record_provider_call(
            provider="groq",
            latency_ms=latency_ms,
            success=True,
            input_tokens=in_tok,
            output_tokens=out_tok,
            total_tokens=tot_tok,
        )
        logger.info(
            "[AI][groq][%s] latency_ms=%.1f tokens_in=%d tokens_out=%d tokens_total=%d",
            self._operation,
            latency_ms,
            in_tok,
            out_tok,
            tot_tok,
        )

    def on_llm_error(self, error: BaseException, *, run_id: UUID, **kwargs: Any) -> None:
        started = self._starts.pop(run_id, None)
        latency_ms = (time.perf_counter() - started) * 1000.0 if started is not None else 0.0
        rate_limited = is_rate_limit_error(error)

        self._obs.record_provider_call(
            provider="groq",
            latency_ms=latency_ms,
            success=False,
            is_rate_limit=rate_limited,
            error=str(error),
        )
        logger.warning(
            "[AI][groq][%s] error rate_limited=%s latency_ms=%.1f err=%s",
            self._operation,
            rate_limited,
            latency_ms,
            error,
        )


class AIObservabilityService:
    """Thread-safe in-memory AI observability telemetry store for RepScan."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self.reset()

    def reset(self) -> None:
        """Reset all in-memory telemetry counters (primarily for tests)."""
        with self._lock:
            self._started_at_monotonic = time.monotonic()
            self._started_at_iso = datetime.now(timezone.utc).isoformat()
            self._providers: dict[str, ProviderStats] = {}
            self._endpoints: dict[str, EndpointStats] = {}
            self._rag = RagQualityStats()

    def get_langchain_callback(self, operation: str = "llm") -> LangChainObservabilityCallback:
        """Create a per-operation LangChain callback handler linked to this telemetry store."""
        return LangChainObservabilityCallback(self, operation=operation)

    def record_provider_call(
        self,
        provider: str,
        latency_ms: float,
        *,
        success: bool = True,
        is_rate_limit: bool = False,
        retries: int = 0,
        input_tokens: int = 0,
        output_tokens: int = 0,
        total_tokens: int = 0,
        error: str | None = None,
    ) -> None:
        with self._lock:
            stats = self._providers.setdefault(provider, ProviderStats())
            stats.calls += 1
            stats.retries += max(0, retries)
            stats.total_latency_ms += max(0.0, latency_ms)
            stats.max_latency_ms = max(stats.max_latency_ms, latency_ms)
            stats.input_tokens += max(0, input_tokens)
            stats.output_tokens += max(0, output_tokens)
            stats.total_tokens += max(0, total_tokens)
            if not success:
                stats.errors += 1
                stats.last_error = (error or "unknown error")[:300]
                stats.last_error_at = datetime.now(timezone.utc).isoformat()
            if is_rate_limit:
                stats.rate_limits_429 += 1

    def record_endpoint_call(
        self,
        endpoint: str,
        latency_ms: float,
        *,
        success: bool = True,
        cached: bool = False,
    ) -> None:
        with self._lock:
            stats = self._endpoints.setdefault(endpoint, EndpointStats())
            stats.calls += 1
            stats.total_latency_ms += max(0.0, latency_ms)
            stats.max_latency_ms = max(stats.max_latency_ms, latency_ms)
            if cached:
                stats.cache_hits += 1
            if not success:
                stats.errors += 1

    def record_rag_retrieval(
        self,
        *,
        semantic_docs_count: int = 0,
        combined_docs_count: int = 0,
        chroma_fallback: bool = False,
    ) -> None:
        with self._lock:
            self._rag.semantic_docs_total += max(0, semantic_docs_count)
            self._rag.combined_docs_total += max(0, combined_docs_count)
            if chroma_fallback:
                self._rag.chroma_fallbacks += 1

    def record_rag_verification(
        self,
        *,
        raw_sources_count: int,
        validated_sources_count: int,
        dropped_sources_count: int,
        guardrail_fallback_used: bool,
        confidence: str,
        zero_review_fast_path: bool = False,
    ) -> None:
        with self._lock:
            self._rag.total_queries += 1
            if zero_review_fast_path:
                self._rag.zero_review_fast_paths += 1
            self._rag.raw_citations_total += max(0, raw_sources_count)
            self._rag.validated_citations_total += max(0, validated_sources_count)
            self._rag.dropped_citations_total += max(0, dropped_sources_count)
            if guardrail_fallback_used:
                self._rag.guardrail_source_fallbacks += 1
            if confidence in self._rag.confidence_distribution:
                self._rag.confidence_distribution[confidence] += 1

    def get_snapshot(self) -> dict[str, Any]:
        """Return a JSON-serializable snapshot of provider, endpoint, and RAG telemetry."""
        with self._lock:
            langsmith_active = bool(
                os.environ.get("LANGSMITH_TRACING", "").lower() == "true"
                and (os.environ.get("LANGSMITH_API_KEY") or settings.LANGSMITH_API_KEY)
            )
            return {
                "service": settings.APP_NAME,
                "environment": settings.ENVIRONMENT,
                "started_at": self._started_at_iso,
                "uptime_seconds": round(time.monotonic() - self._started_at_monotonic, 1),
                "models": {
                    "groq": settings.GROQ_MODEL,
                    "voyage": settings.VOYAGE_MODEL,
                    "sarvam_translation": settings.SARVAM_TRANSLATION_MODEL,
                },
                "langsmith": {
                    "enabled": langsmith_active,
                    "project": settings.LANGSMITH_PROJECT,
                },
                "providers": {name: p.to_dict() for name, p in sorted(self._providers.items())},
                "endpoints": {name: e.to_dict() for name, e in sorted(self._endpoints.items())},
                "rag_quality": self._rag.to_dict(),
            }


ai_observability = AIObservabilityService()
