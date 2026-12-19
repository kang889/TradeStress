"""Local TradeStress API and same-origin production frontend."""

import os
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import ValidationError

from .engine_client import EngineError, executable, run_engine
from .models import BranchRequest, BranchResult, Comparison, ErrorDetail, ErrorResponse, FixtureRequest, Presets, ScenarioConfig
from .run_manifest import comparison, native_request
from .branch import make_branch

app = FastAPI(title="TradeStress", version="1")
HTTP_INPUT_LIMIT = 16 * 1024


def problem(status: int, code: str, message: str, fields: list[str] | None = None):
    error = ErrorResponse(error=ErrorDetail(code=code, message=message, fields=fields or []))
    return JSONResponse(error.model_dump(), status_code=status)


class BoundedRequestBody:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http" or scope["method"] != "POST":
            await self.app(scope, receive, send)
            return
        data = bytearray()
        while True:
            message = await receive()
            if message["type"] == "http.disconnect":
                return
            chunk = message.get("body", b"")
            if len(data) + len(chunk) > HTTP_INPUT_LIMIT:
                await problem(422, "invalid_request", "Request body exceeds its byte limit.")(scope, receive, send)
                return
            data.extend(chunk)
            if not message.get("more_body", False):
                break
        first_read = True

        async def replay():
            nonlocal first_read
            if first_read:
                first_read = False
                return {"type": "http.request", "body": bytes(data), "more_body": False}
            return await receive()

        await self.app(scope, replay, send)


app.add_middleware(BoundedRequestBody)


@app.exception_handler(RequestValidationError)
async def validation_problem(_request: Request, error: RequestValidationError):
    fields = list(dict.fromkeys(".".join(map(str, item["loc"][1:])) for item in error.errors()))
    details = list(dict.fromkeys(item["msg"] for item in error.errors()))
    return problem(422, "invalid_request", details[0], fields)


@app.exception_handler(EngineError)
async def engine_problem(_request: Request, error: EngineError):
    return problem(error.status, error.code, str(error))


@app.get("/health")
def health():
    available = executable().is_file()
    return JSONResponse(
        {"status": "ok" if available else "engine_unavailable", "model_version": "1", "schema_version": 1},
        status_code=200 if available else 503,
    )


@app.get("/api/v1/presets", response_model=Presets)
def presets():
    return Presets(
        defaults=ScenarioConfig(), scenarios=["normal", "inventory_shock", "liquidity_crisis"],
        durations_minutes=[5, 30, 60, 120], contract_barrels=1000, tick_cents_per_barrel=1,
        tick_value_cents=1000, notice="Synthetic market — hypothetical execution",
        eia_schedule_url="https://www.eia.gov/petroleum/supply/weekly/schedule.php",
        cme_spec_url="https://www.cmegroup.com/markets/energy/crude-oil/light-sweet-crude/specs",
        fixture="golden_a",
    )


@app.post("/api/v1/runs", response_model=Comparison)
def runs(config: ScenarioConfig | FixtureRequest) -> Comparison:
    raw = run_engine(native_request(config))
    try:
        return comparison(raw)
    except (KeyError, TypeError, ValueError, ValidationError) as exc:
        raise EngineError(503, "invalid_engine_response", "The simulation trace failed validation.") from exc


@app.post("/api/v1/branches", response_model=BranchResult)
def branches(request: BranchRequest) -> BranchResult:
    try:
        return make_branch(request)
    except (KeyError, TypeError, ValueError) as exc:
        raise EngineError(503, "invalid_engine_response", "The replay trace failed validation.") from exc


static = Path(os.environ.get(
    "TRADESTRESS_WEB", Path(__file__).resolve().parents[2] / "frontend" / "dist",
))
if static.is_dir():
    app.mount("/", StaticFiles(directory=static, html=True), name="web")
