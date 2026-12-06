from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

import app.models  # noqa: F401  Ensure all SQLAlchemy models are registered before create_all
from app.core.config import CHROMA_DIR, UPLOADS_DIR, settings
from app.core.database import Base, engine
from app.routers import admin_router, chat_router, health_router, student_router
from app.services.guardrail_service import guardrail_service
from app.services.seed_service import seed_service


def _ensure_sqlite_columns() -> None:
    """Safely add new columns to existing SQLite tables without dropping audit history."""
    with engine.begin() as conn:
        cols = [
            row[1]
            for row in conn.execute(text("PRAGMA table_info(security_audit_logs)")).fetchall()
        ]
        if cols and "is_false_positive" not in cols:
            conn.execute(
                text(
                    "ALTER TABLE security_audit_logs ADD COLUMN is_false_positive BOOLEAN DEFAULT 0"
                )
            )
        if cols and "user_role" not in cols:
            conn.execute(
                text(
                    "ALTER TABLE security_audit_logs ADD COLUMN user_role VARCHAR(16) DEFAULT 'student'"
                )
            )


@asynccontextmanager
async def lifespan(_app: FastAPI):
    UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
    CHROMA_DIR.mkdir(parents=True, exist_ok=True)
    Base.metadata.create_all(bind=engine)
    _ensure_sqlite_columns()
    seed_service.seed_all()
    guardrail_service.load()
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router.router)
app.include_router(chat_router.router)
app.include_router(admin_router.router)
app.include_router(student_router.router)
