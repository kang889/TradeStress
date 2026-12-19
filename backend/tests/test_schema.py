import json
from pathlib import Path

import pytest
from pydantic import ValidationError

from app.models import ScenarioConfig
from export_schema import generate

ROOT = Path(__file__).resolve().parents[2]


def test_shared_schema_and_fixture():
    assert (ROOT / "frontend/src/api/schema.ts").read_text() == generate()
    fixture = json.loads((ROOT / "data/fixtures/golden_a.json").read_text())
    config = ScenarioConfig.model_validate(fixture["config"])
    assert config.hedge_contracts == config.inventory_barrels // 1000
    assert config.initial_price_ticks == fixture["initial_mark_ticks"]


@pytest.mark.parametrize("values", [
    {"schema_version": True}, {"duration_minutes": 5.0}, {"seed": -1},
    {"seed": 2**32}, {"inventory_barrels": 1000}, {"fee_per_contract_cents": -1},
    {"initial_price_ticks": 100}, {"basis_ticks": -1000, "initial_price_ticks": 800},
    {"hedge_contracts": 0}, {"unknown": 1},
])
def test_invalid_config(values):
    with pytest.raises(ValidationError):
        ScenarioConfig.model_validate(values)


def test_non_shock_only_requires_positive_initial_spot():
    assert ScenarioConfig.model_validate({"scenario": "normal", "initial_price_ticks": 100})
