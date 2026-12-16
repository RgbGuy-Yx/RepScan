import os
from typing import Any

from fastapi import APIRouter

from app.config.settings import settings
from app.services.chroma import chroma_service

router = APIRouter()


@router.get(
    "/health",
    summary="Health check",
    response_description="AI service health status",
    tags=["Health"],
)
async def health_check() -> dict[str, Any]:
    """
    Return the health status of the RepScan AI Service.

    Verifies ChromaDB initialization and reports AI key and tracing configuration status.
    """
    chroma_ok = False
    chroma_count: int | None = None
    groq_configured = bool(settings.GROQ_API_KEY)
    voyage_configured = bool(settings.VOYAGE_API_KEY)
    sarvam_configured = bool(settings.SARVAM_API_KEY)
    langsmith_enabled = bool(
        (settings.LANGSMITH_TRACING or os.environ.get("LANGSMITH_TRACING", "").lower() == "true")
        and (settings.LANGSMITH_API_KEY or os.environ.get("LANGSMITH_API_KEY"))
    )

    try:
        chroma_ok = chroma_service.health_check()
        if chroma_ok:
            chroma_count = chroma_service.collection.count()
    except Exception:
        pass

    return {
        "status": "healthy" if chroma_ok else "degraded",
        "chromadb": chroma_ok,
        "chroma_document_count": chroma_count,
        "groq_configured": groq_configured,
        "voyage_configured": voyage_configured,
        "sarvam_configured": sarvam_configured,
        "langsmith_enabled": langsmith_enabled,
    }
