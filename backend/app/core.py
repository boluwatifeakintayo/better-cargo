from pathlib import Path

from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

PROJECT_ROOT = Path(__file__).resolve().parents[2]

PLACEHOLDERS = {
    "change-me",
    "change_me",
    "change-this-secret",
    "change_this_database_password",
    "replace_with_a_long_random_secret",
    "ChangeThisPassword123!",
}


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=PROJECT_ROOT / ".env", extra="ignore")

    environment: str = "development"
    database_url: str = (
        "postgresql+psycopg://better_cargo_app:change_me@localhost:5432/better_cargo_db"
    )
    # Required: no usable defaults. Supply via .env / environment.
    secret_key: str
    admin_name: str = "Better Cargo Admin"
    admin_email: str
    admin_password: str
    # Comma-separated list of allowed browser origins.
    frontend_origin: str = "http://localhost:5173,http://127.0.0.1:5173"
    cookie_secure: bool = False
    # Optional SMTP for enquiry notifications. Empty host = notifications off.
    smtp_host: str = ""
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: str = ""
    smtp_from: str = ""
    smtp_tls: bool = True
    notify_email: str = ""

    @property
    def cors_origins(self) -> list[str]:
        return [o.strip().rstrip("/") for o in self.frontend_origin.split(",") if o.strip()]

    @model_validator(mode="after")
    def check_production_safety(self):
        if self.environment.lower() != "production":
            return self
        problems = []
        if self.secret_key in PLACEHOLDERS or len(self.secret_key) < 32:
            problems.append("SECRET_KEY must be a long random value in production")
        if self.admin_password in PLACEHOLDERS or len(self.admin_password) < 12:
            problems.append("ADMIN_PASSWORD must be strong in production")
        if "change_me" in self.database_url or "change_this" in self.database_url:
            problems.append("DATABASE_URL still contains a placeholder password")
        if not self.cookie_secure:
            problems.append("COOKIE_SECURE must be true in production (HTTPS)")
        if problems:
            raise ValueError("Insecure production settings: " + "; ".join(problems))
        return self


settings = Settings()
UPLOAD_DIR = Path(__file__).resolve().parents[1] / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)
