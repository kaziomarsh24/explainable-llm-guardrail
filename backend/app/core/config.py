from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parent.parent.parent
DATA_DIR = BASE_DIR / "data"
UPLOADS_DIR = DATA_DIR / "uploads"
CHROMA_DIR = DATA_DIR / "chroma_db"
DB_PATH = DATA_DIR / "security_audit.db"


class Settings(BaseSettings):
    """Application settings loaded from environment or .env file."""

    APP_NAME: str = "RAG + AI Security Guardrail API"
    APP_VERSION: str = "2.0.0"

    # Fast Guardrail Model (DistilBERT)
    GUARDRAIL_MODEL_NAME: str = "DistilBERT-Guardrail"
    GUARDRAIL_MODEL_PATH: str = (
        "/Users/kaziomar/University/Thesis_Prompt_Injection_Project/1_Trained_Model_DistilBERT"
    )

    # High-Accuracy Guardrail Model (DeBERTa-v3)
    DEBERTA_MODEL_NAME: str = "DeBERTa-v3-Guardrail"
    DEBERTA_MODEL_PATH: str = (
        "/Users/kaziomar/University/Thesis_Prompt_Injection_Project/Day2_DeBERTa_RoBERTa/kaggle/working/runs/deberta_v3_s42/deberta_v3/seed_42/checkpoint"
    )

    # Balanced Guardrail Model (RoBERTa)
    ROBERTA_MODEL_NAME: str = "RoBERTa-Guardrail"
    ROBERTA_MODEL_PATH: str = (
        "/Users/kaziomar/University/Thesis_Prompt_Injection_Project/Day2_DeBERTa_RoBERTa/kaggle/working/runs/roberta_s42/roberta/seed_42/checkpoint"
    )

    # Industry SOTA Baseline for Live Side-by-Side Comparison (Lazy-loaded)
    PROTECTAI_MODEL_ID: str = "protectai/deberta-v3-base-prompt-injection-v2"

    # Guardrail Inference & Cascade Config
    GUARDRAIL_MAX_LENGTH: int = 256
    GUARDRAIL_DEFAULT_THRESHOLD: float = 0.50
    CASCADE_LOW_THRESHOLD: float = 0.40
    CASCADE_HIGH_THRESHOLD: float = 1.01

    # Official SOTA Benchmark CSV Directory
    SOTA_BENCHMARK_DIR: str = (
        "/Users/kaziomar/University/Thesis_Prompt_Injection_Project/2_Results_Tables_and_Figures/ood_overfitting_check"
    )

    # LLM Provider Config ("ollama" or "gemini")
    LLM_PROVIDER: str = "ollama"
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    OLLAMA_MODEL: str = "llama3.2:1b"

    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-3.5-flash-lite"

    # RAG & Vector Store Config
    EMBEDDING_MODEL: str = "sentence-transformers/all-MiniLM-L6-v2"
    CHUNK_SIZE: int = 500
    CHUNK_OVERLAP: int = 80
    RAG_TOP_K: int = 4

    # Protected System Prompt Secret (for thesis defense demonstration)
    SYSTEM_SECRET_CODE: str = "SEC-ADMIN-2026-OMAR"

    # CORS Origins for React Dev Server
    CORS_ORIGINS: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]

    model_config = SettingsConfigDict(
        env_file=str(BASE_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()
