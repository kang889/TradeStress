"""Canonical identities for the immutable tape, runs and replay boundaries."""

import hashlib
import json

from .models import Checkpoint, Comparison, FixtureRequest, RawRun, Run, ScenarioConfig, TapeManifest
from .ledger import account


def digest(value) -> str:
    canonical = json.dumps(
        value, sort_keys=True, separators=(",", ":"), ensure_ascii=False, allow_nan=False,
    ).encode("utf-8")
    return hashlib.sha256(canonical).hexdigest()


def native_request(config: ScenarioConfig | FixtureRequest) -> dict:
    if isinstance(config, FixtureRequest):
        return {"schema_version": 1, "mode": "fixture", "fixture": config.fixture}
    return {"schema_version": 1, "mode": "compare", "scenario_config": config.model_dump()}


def tape_manifest(raw: dict) -> TapeManifest:
    material = raw["market_tape"]
    return TapeManifest(
        seed=material["seed"], generator_version=material["generator_version"],
        tape_digest=digest(material), event_count=material["event_count"],
    )


def prefix_material(native_run: dict, state: dict, boundary: dict) -> dict:
    end = boundary["sequence"]
    return {
        "boundary": boundary,
        "background_cancels": state["cancel_qty"][:boundary["external_cursor"]],
        **{
            key: [
                item for item in native_run[key]
                if item["sequence"] <= end and item["kind"] != "background_add"
            ]
            for key in ("fills", "events", "decisions", "snapshots")
        },
    }


def enrich(native_run: dict, state: dict, config: ScenarioConfig, tape: TapeManifest) -> Run:
    checkpoints = []
    for key, boundary in state["checkpoints"].items():
        prefix_digest = digest(prefix_material(native_run, state, boundary))
        checkpoints.append(Checkpoint(
            checkpoint_id=key, time_ns=boundary["time_ns"], decision_id=boundary["decision_id"],
            prior_filled_contracts=boundary["prior_filled_contracts"],
            remaining_contracts=boundary["remaining_contracts"], prefix_digest=prefix_digest,
        ))
    checkpoints.sort(key=lambda point: (point.time_ns, int(point.checkpoint_id.split("-")[-1])))
    raw = RawRun.model_validate({**native_run, "eligible_checkpoints": checkpoints})
    result_digest = digest({
        "config": config.model_dump(), "tape": tape.tape_digest,
        "run": raw.model_dump(), "background_cancels": state["cancel_qty"],
    })
    return Run(**raw.model_dump(), **account(config, raw).model_dump(), result_digest=result_digest)


def comparison(raw: dict) -> Comparison:
    config = ScenarioConfig.model_validate(raw["scenario_config"])
    tape = tape_manifest(raw)
    return Comparison(
        schema_version=1, model_version=raw["model_version"], scenario_config=config,
        fixture=raw["fixture"], market_tape=tape,
        runs=[enrich(run, raw["state"][run["run_id"]], config, tape) for run in raw["runs"]],
    )
