"""Bounded invocation of the trusted, locally built exchange simulator."""

import json
import logging
import os
import subprocess
from pathlib import Path
from threading import BoundedSemaphore

ROOT = Path(__file__).resolve().parents[2]
INPUT_LIMIT = 4 * 1024 * 1024
OUTPUT_LIMIT = 24 * 1024 * 1024 + 2
TIMEOUT_SECONDS = 15
SLOTS = BoundedSemaphore(2)
log = logging.getLogger(__name__)


class EngineError(Exception):
    def __init__(self, status: int, code: str, message: str):
        super().__init__(message)
        self.status, self.code = status, code


def executable() -> Path:
    if path := os.environ.get("TRADESTRESS_ENGINE"):
        return Path(path).resolve()
    directory = ROOT / "build" / "engine"
    if os.name == "nt":
        return directory / "Release" / "tradestress_cli.exe"
    return directory / "tradestress_cli"


def run_engine(request: dict) -> dict:
    payload = json.dumps(request, separators=(",", ":"), allow_nan=False).encode("utf-8")
    if len(payload) > INPUT_LIMIT:
        raise EngineError(422, "invalid_request", "Engine request exceeds its byte limit.")
    if not SLOTS.acquire(blocking=False):
        raise EngineError(503, "engine_busy", "The simulation engine is busy. Try again shortly.")
    try:
        # The fixed native binary checks its output size before writing to stdout.
        result = subprocess.run(
            [str(executable())], input=payload, capture_output=True, shell=False,
            timeout=TIMEOUT_SECONDS, check=False, cwd=ROOT,
        )
    except subprocess.TimeoutExpired as exc:
        raise EngineError(504, "engine_timeout", "The simulation exceeded its time limit.") from exc
    except OSError as exc:
        raise EngineError(503, "engine_unavailable", "The simulation engine is unavailable.") from exc
    finally:
        SLOTS.release()
    if len(result.stdout) > OUTPUT_LIMIT:
        raise EngineError(503, "invalid_engine_response", "The simulation output exceeded its byte limit.")
    if result.returncode:
        log.warning("Native simulator exited with status %s", result.returncode)
        if result.returncode == 2:
            raise EngineError(422, "invalid_request", "The native engine rejected the simulation input.")
        if result.returncode == 4:
            raise EngineError(409, "stale_checkpoint", "The checkpoint does not match the original simulation.")
        raise EngineError(503, "engine_failure", "The native simulation could not finish.")
    try:
        response = json.loads(result.stdout)
        if not isinstance(response, dict) or response.get("schema_version") != 1:
            raise ValueError("invalid engine schema")
        return response
    except (ValueError, UnicodeError) as exc:
        raise EngineError(503, "invalid_engine_response", "The simulation returned invalid data.") from exc
