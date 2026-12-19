import json
from pathlib import Path

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)
ROOT = Path(__file__).resolve().parents[2]


def test_golden_matching_and_exact_accounting():
    golden = json.loads((ROOT / "data/fixtures/golden_a.json").read_text())
    response = client.post("/api/v1/runs", json={"fixture": golden["id"]})
    assert response.status_code == 200, response.text[:300]
    simulation = response.json()
    assert len(simulation["runs"]) == 3
    run = simulation["runs"][0]
    actual = {row["id"]: row["signed_cents"] for row in run["attribution"]}
    for key, value in golden["expected"].items():
        assert run.get(key, actual.get(key)) == value
    assert run["implementation_shortfall_cents"] == 480000
    assert run["average_sell_price_ticks"] == 7990
    assert run["remaining_exposure_barrels"] == 2000
    assert sum(actual.values()) == run["net_pnl_cents"]
    for outcome in simulation["runs"]:
        records = {
            item["event_id"]: item
            for key in ("events", "decisions", "fills", "snapshots")
            for item in outcome[key]
        }
        checkpoints = {item["checkpoint_id"] for item in outcome["eligible_checkpoints"]}
        for component in outcome["attribution"]:
            assert all(event_id in records for event_id in component["event_ids"])
            assert set(component["checkpoint_ids"]) <= checkpoints
        for fill in outcome["fills"]:
            assert records[fill["resting_event_id"]]["limit_ticks"] == fill["fill_price_ticks"]


def test_real_config_repeatability_and_validation():
    config = {
        "scenario": "inventory_shock", "duration_minutes": 5, "seed": 39,
        "hedge_contracts": 100, "inventory_barrels": 120000, "shock_direction": "up",
    }
    one = client.post("/api/v1/runs", json=config)
    two = client.post("/api/v1/runs", json=config)
    assert one.status_code == 200
    assert one.content == two.content
    result = one.json()
    assert len(result["market_tape"]["tape_digest"]) == 64
    assert result["runs"][0]["net_pnl_cents"] > 0
    assert result["runs"][0]["unfilled_contracts"] > 0
    rejected = client.post("/api/v1/runs", json={**config, "seed": -1})
    assert rejected.status_code == 422
    assert rejected.json()["error"]["code"] == "invalid_request"
    oversized = client.post("/api/v1/runs", json={"scenario": "x" * 17000})
    assert oversized.status_code == 422
