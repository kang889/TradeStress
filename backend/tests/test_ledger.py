import pytest

from app.engine_client import run_engine
from app.ledger import account
from app.models import FixtureRequest, RawRun, ScenarioConfig
from app.run_manifest import native_request


@pytest.fixture(scope="module")
def golden_raw():
    native = run_engine(native_request(FixtureRequest(fixture="golden_a")))
    return RawRun.model_validate({**native["runs"][0], "eligible_checkpoints": []})


def test_zero_fills_with_upward_mark_keep_exposure(golden_raw):
    snapshots = [point.model_copy(update={"filled_contracts": 0, "remaining_contracts": 10})
                 for point in golden_raw.snapshots]
    snapshots[-1] = snapshots[-1].model_copy(update={"mark_ticks": 8200})
    raw = golden_raw.model_copy(update={
        "fills": [], "snapshots": snapshots, "filled_contracts": 0, "unfilled_contracts": 10,
        "terminal_mark_ticks": 8200,
    })
    result = account(ScenarioConfig(), raw)
    values = {item.id: item.signed_cents for item in result.attribution}
    assert result.net_pnl_cents == values["incomplete_hedge_pnl"] == 2000000
    assert result.remaining_exposure_barrels == 10000
    assert result.average_sell_price_ticks is None
    assert result.implementation_shortfall_cents == -2000000


def test_full_ideal_hedge_offsets_the_physical_mark(golden_raw):
    fill, = golden_raw.fills
    perfect = fill.model_copy(update={"fill_price_ticks": 8000, "fill_qty": 10})
    raw = golden_raw.model_copy(update={
        "fills": [perfect], "filled_contracts": 10, "unfilled_contracts": 0,
        "snapshots": [
            snap.model_copy(update={"filled_contracts": 10, "remaining_contracts": 0})
            if snap.sequence >= fill.sequence else snap for snap in golden_raw.snapshots
        ],
    })
    result = account(ScenarioConfig(basis_ticks=150), raw)
    assert result.net_pnl_cents == result.implementation_shortfall_cents == 0
    assert result.physical_pnl_cents == -result.short_futures_pnl_cents == -2000000


def test_fees_timing_and_execution_are_distinct(golden_raw):
    fill, = golden_raw.fills
    raw = golden_raw.model_copy(update={"fills": [fill.model_copy(update={"arrival_mark_ticks": 8020})]})
    result = account(ScenarioConfig(inventory_barrels=12000, fee_per_contract_cents=345), raw)
    values = {item.id: item.signed_cents for item in result.attribution}
    assert values["fee_pnl"] == -2760
    assert values["timing_pnl"] == 160000
    assert values["execution_price_pnl"] == -240000
    assert values["planned_exposure_pnl"] == -400000
    assert values["incomplete_hedge_pnl"] == -400000
    assert result.net_pnl_cents == sum(values.values()) == -882760
