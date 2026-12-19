import subprocess
from pathlib import Path

from fastapi.testclient import TestClient

from app import engine_client
from app.main import app

client = TestClient(app)


def test_engine_absent_has_structured_status(monkeypatch):
    monkeypatch.setattr(engine_client, "executable", lambda: Path(__file__).resolve().parent / "missing-engine")
    response = client.post("/api/v1/runs", json={})
    assert response.status_code == 503
    assert response.json()["error"]["code"] == "engine_unavailable"


def test_engine_timeout_has_structured_status_and_releases_slot(monkeypatch):
    def expired(args, **kwargs):
        raise subprocess.TimeoutExpired(args, kwargs["timeout"])

    monkeypatch.setattr(engine_client.subprocess, "run", expired)
    for _ in range(3):
        response = client.post("/api/v1/runs", json={})
        assert response.status_code == 504
        assert response.json()["error"]["code"] == "engine_timeout"
