from typing import Any

from fastapi import APIRouter

from app.services.cache import ai_cache
from app.services.observability import ai_observability

router = APIRouter(prefix="/observability", tags=["AI Observability"])


@router.get("")
async def get_observability_snapshot() -> dict[str, Any]:
    """
    Return live AI observability metrics:
    - Provider call counts, latency, 429 rate limits, and real Groq token usage
    - Endpoint latency and error rates
    - RAG grounding quality metrics (Chroma fallback rate, citation drop rate, confidence breakdown)
    - Centralized AI cache stats and LangSmith tracing status
    """
    snapshot = ai_observability.get_snapshot()
    snapshot["cache"] = await ai_cache.get_stats()
    return snapshot
