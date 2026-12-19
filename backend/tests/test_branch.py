from fastapi.testclient import TestClient

from app.engine_client import run_engine
from app.main import app
from app.models import ScenarioConfig
from app.run_manifest import native_request

client = TestClient(app)


def test_branch_preserves_prior_fills_and_same_tape_with_reconciled_delta():
    config = {"duration_minutes": 5, "hedge_contracts": 25, "inventory_barrels": 25000}
    original = client.post("/api/v1/runs", json=config).json()
    run = original["runs"][1]
    checkpoint = run["eligible_checkpoints"][2]
    payload = {
        "scenario_config": config, "original_policy": run["policy"],
        "original_result_digest": run["result_digest"], "tape_digest": original["market_tape"]["tape_digest"],
        "checkpoint_id": checkpoint["checkpoint_id"], "prefix_digest": checkpoint["prefix_digest"],
        "alternate_policy": "immediate",
    }
    response = client.post("/api/v1/branches", json=payload)
    assert response.status_code == 200, response.text[:300]
    branch = response.json()
    alternative = branch["alternative"]
    assert branch["original"] == run
    assert branch["market_tape"] == original["market_tape"]
    assert branch["ancestry"]["prior_filled_contracts"] > 0
    assert branch["ancestry"]["prefix_digest"] == checkpoint["prefix_digest"]
    assert alternative["deadline_ns"] == run["deadline_ns"]
    assert alternative["terminal_mark_ticks"] == run["terminal_mark_ticks"]
    assert [item for item in alternative["fills"] if item["time_ns"] < checkpoint["time_ns"]] == [
        item for item in run["fills"] if item["time_ns"] < checkpoint["time_ns"]
    ]
    assert alternative["decisions"] != run["decisions"]
    assert alternative["filled_contracts"] <= config["hedge_contracts"]
    assert sum(branch["attribution_deltas_cents"].values()) == branch["net_pnl_delta_cents"]
    for key, value in {
        "original_result_digest": "0" * 64, "prefix_digest": "0" * 64,
        "tape_digest": "0" * 64, "checkpoint_id": "checkpoint-999",
    }.items():
        failed = client.post("/api/v1/branches", json={**payload, key: value})
        assert failed.status_code == 409
        assert failed.json()["error"]["code"] == "stale_checkpoint"


def test_native_no_intervention_continues_original_scheduler():
    config = ScenarioConfig(duration_minutes=5, inventory_barrels=49000, hedge_contracts=49)
    baseline = run_engine(native_request(config))
    original = baseline["runs"][1]
    state = baseline["state"]["twap"]["checkpoints"]["checkpoint-2"]
    control = run_engine({
        "schema_version": 1, "mode": "branch", "scenario_config": config.model_dump(),
        "fixture": None, "market_records": baseline["market_tape"]["records"],
        "original_policy": "twap", "alternate_policy": None, "boundary": state,
    })
    assert control["runs"] == [original]
    assert control["state"]["twap"] == baseline["state"]["twap"]
    assert control["market_tape"] == baseline["market_tape"]
