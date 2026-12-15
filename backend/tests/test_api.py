"""Smoke tests: run against a throwaway SQLite DB, no Postgres needed."""
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
os.environ.setdefault("SECRET_KEY", "test-secret-key-for-tests-only-1234")
os.environ.setdefault("ADMIN_EMAIL", "admin@example.com")
os.environ.setdefault("ADMIN_PASSWORD", "TestPassword123!")

from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import create_engine  # noqa: E402
from sqlalchemy.orm import sessionmaker  # noqa: E402
from sqlalchemy.pool import StaticPool  # noqa: E402

import app.models  # noqa: E402,F401
from app.db import Base, get_db  # noqa: E402
from app.main import app  # noqa: E402
from app.models import AdminUser  # noqa: E402
from app.security import hash_password  # noqa: E402

engine = create_engine(
    "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
)
Base.metadata.create_all(bind=engine)
TestingSession = sessionmaker(bind=engine, autoflush=False, autocommit=False)

with TestingSession() as db:
    db.add(
        AdminUser(
            name="Test Admin",
            email="admin@example.com",
            password_hash=hash_password("TestPassword123!"),
            role="admin",
        )
    )
    db.commit()


def override_get_db():
    db = TestingSession()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)


def test_health():
    r = client.get("/api/health")
    assert r.status_code == 200 and r.json()["status"] == "ok"


def test_login_required_for_admin():
    assert client.get("/api/v1/admin/services").status_code == 401


def test_login_and_me():
    r = client.post(
        "/api/v1/auth/login",
        json={"email": "admin@example.com", "password": "TestPassword123!"},
    )
    assert r.status_code == 200
    assert r.json()["user"]["role"] == "admin"
    assert client.get("/api/v1/auth/me").status_code == 200


def test_bad_login_rejected():
    r = client.post(
        "/api/v1/auth/login",
        json={"email": "admin@example.com", "password": "wrong"},
    )
    assert r.status_code == 401


def test_invalid_enquiry_rejected():
    r = client.post(
        "/api/v1/enquiries",
        json={"name": "A", "email": "nope", "subject": "x", "message": "short"},
    )
    assert r.status_code == 422


def test_valid_enquiry_accepted():
    r = client.post(
        "/api/v1/enquiries",
        json={
            "name": "Test User",
            "email": "test@example.com",
            "subject": "Quote request",
            "message": "Please quote delivery of goods to Abuja.",
        },
    )
    assert r.status_code == 201
