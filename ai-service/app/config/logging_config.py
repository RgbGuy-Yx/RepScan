import logging
import sys

from app.config.settings import settings
from app.services.observability import get_request_id


class RequestIdFilter(logging.Filter):
    """Inject active correlation request_id into every log record."""

    def filter(self, record: logging.LogRecord) -> bool:
        record.request_id = get_request_id()
        return True


def setup_logging() -> None:
    """Configure centralized logging for the AI service."""
    req_filter = RequestIdFilter()
    handlers: list[logging.Handler] = [
        logging.StreamHandler(sys.stdout),
    ]

    if settings.LOG_FILE:
        handlers.append(logging.FileHandler(settings.LOG_FILE, encoding="utf-8"))

    for handler in handlers:
        handler.addFilter(req_filter)

    logging.basicConfig(
        level=settings.LOG_LEVEL.upper(),
        format=settings.LOG_FORMAT,
        handlers=handlers,
        force=True,
    )

    for name in ("uvicorn.access", "httpcore", "httpx"):
        logging.getLogger(name).setLevel(logging.WARNING)

    logger = logging.getLogger(__name__)
    logger.info(
        "Logging initialized — level=%s file=%s",
        settings.LOG_LEVEL.upper(),
        settings.LOG_FILE or "stdout",
    )
