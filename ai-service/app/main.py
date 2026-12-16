import logging
import time
import uuid
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.router import v1_router
from app.config.exceptions import register_exception_handlers
from app.config.logging_config import setup_logging
from app.config.settings import settings
from app.services.chroma import chroma_service
from app.services.observability import (
    configure_langsmith,
    reset_request_id,
    set_request_id,
)

setup_logging()
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan event handler for starting and stopping background resources."""
    langsmith_active = configure_langsmith()
    chroma_service.initialize()
    logger.info(
        "%s v%s started (%s) | langsmith=%s (project=%s)",
        settings.APP_NAME,
        settings.APP_VERSION,
        settings.ENVIRONMENT,
        "enabled" if langsmith_active else "disabled",
        settings.LANGSMITH_PROJECT,
    )
    try:
        yield
    finally:
        logger.info("%s shutting down", settings.APP_NAME)


def create_app() -> FastAPI:
    """Application factory for the RepScan AI Service."""
    app = FastAPI(
        title=settings.APP_NAME,
        description=(
            "RepScan AI Service — handles ChromaDB vector storage, "
            "embeddings, and AI-powered analysis."
        ),
        version=settings.APP_VERSION,
        docs_url=settings.DOCS_URL,
        redoc_url=settings.REDOC_URL,
        openapi_url=settings.OPENAPI_URL,
        lifespan=lifespan,
    )

    # ── Middleware ────────────────────────────────────────────────
    @app.middleware("http")
    async def request_correlation_middleware(request: Request, call_next):
        req_id = request.headers.get("X-Request-Id") or uuid.uuid4().hex[:12]
        token = set_request_id(req_id)
        started = time.perf_counter()
        try:
            response = await call_next(request)
            latency_ms = (time.perf_counter() - started) * 1000.0
            response.headers["X-Request-Id"] = req_id
            if request.url.path != "/api/v1/health":
                logger.info(
                    "%s %s -> %d (%.1fms)",
                    request.method,
                    request.url.path,
                    response.status_code,
                    latency_ms,
                )
            return response
        finally:
            reset_request_id(token)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # ── Exception handlers ───────────────────────────────────────
    register_exception_handlers(app)

    # ── Routers ──────────────────────────────────────────────────
    app.include_router(v1_router)

    return app


app = create_app()
