"""Authoritative v1 API models. Run backend/export_schema.py after changes."""

from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

Policy = Literal["immediate", "twap", "liquidity_aware"]
Scenario = Literal["normal", "inventory_shock", "liquidity_crisis"]
Side = Literal["buy", "sell"]
Digest = Annotated[str, Field(pattern=r"^[0-9a-f]{64}$")]
CheckpointId = Annotated[str, Field(pattern=r"^checkpoint-[0-9]{1,4}$")]
Category = Literal[
    "planned_exposure_pnl", "incomplete_hedge_pnl", "timing_pnl",
    "execution_price_pnl", "fee_pnl", "basis_pnl",
]


class Model(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)


class ScenarioConfig(Model):
    schema_version: Literal[1] = 1
    scenario: Scenario = "inventory_shock"
    duration_minutes: Literal[5, 30, 60, 120] = 60
    seed: int = Field(42, ge=0, le=2**32 - 1)
    initial_price_ticks: int = Field(8000, ge=100, le=100000)
    inventory_barrels: int = Field(10000, ge=1000, le=1000000)
    hedge_contracts: int = Field(10, ge=1, le=1000)
    shock_direction: Literal["down", "up"] = "down"
    shock_size_ticks: int = Field(200, ge=1, le=2000)
    basis_ticks: int = Field(0, ge=-1000, le=1000)
    fee_per_contract_cents: int = Field(0, ge=0, le=100000)

    @model_validator(mode="before")
    @classmethod
    def reject_non_integer_literals(cls, data):
        if isinstance(data, dict):
            for key in ("schema_version", "duration_minutes"):
                if key in data and type(data[key]) is not int:
                    raise ValueError(f"{key} must be an integer")
        return data

    @model_validator(mode="after")
    def check_hedge_and_prices(self):
        if self.hedge_contracts * 1000 > self.inventory_barrels:
            raise ValueError("Target hedge exceeds physical inventory")
        if self.initial_price_ticks + self.basis_ticks <= 0:
            raise ValueError("Initial spot must be positive")
        if (
            self.scenario == "inventory_shock"
            and self.shock_direction == "down"
            and self.initial_price_ticks - self.shock_size_ticks <= max(0, -self.basis_ticks)
        ):
            raise ValueError("Configured downward shock must leave futures and spot positive")
        return self


class FixtureRequest(Model):
    fixture: Literal["golden_a"]


class BranchRequest(Model):
    scenario_config: ScenarioConfig | FixtureRequest
    original_policy: Policy
    original_result_digest: Digest
    tape_digest: Digest
    checkpoint_id: CheckpointId
    prefix_digest: Digest
    alternate_policy: Policy

    @model_validator(mode="after")
    def changed_policy(self):
        if self.original_policy == self.alternate_policy:
            raise ValueError("Select a different execution policy")
        return self


class Level(Model):
    price_ticks: int
    qty: int


class Book(Model):
    best_bid_ticks: int | None
    best_ask_ticks: int | None
    bids: list[Level]
    asks: list[Level]


class Record(Model):
    time_ns: int
    sequence: int
    event_id: str


class Mark(Record):
    kind: Literal["reference_update"]
    source: Literal["external"]
    prior_mark_ticks: int
    mark_ticks: int
    reason: Literal["open", "walk", "shock", "fixture"]
    clipped: bool


class BackgroundAdd(Record):
    kind: Literal["background_add"]
    source: Literal["external"]
    order_id: int
    side: Side
    limit_ticks: int
    qty: int


class Submit(Record):
    kind: Literal["submit"]
    source: Literal["strategy"]
    child_order_id: int
    parent_order_id: str
    decision_id: str
    requested_qty: int
    side: Literal["sell"]
    time_in_force: Literal["IOC"]
    limit_ticks: int | None
    arrival_mark_ticks: int


class Expiry(Record):
    kind: Literal["ioc_expire"]
    source: Literal["strategy"]
    child_order_id: int
    decision_id: str
    unfilled_qty: int
    reason: Literal["empty_or_exhausted", "price_bound"]


class Terminal(Record):
    kind: Literal["terminal"]
    source: Literal["system"]
    mark_ticks: int
    filled_contracts: int
    unfilled_contracts: int


class Decision(Record):
    kind: Literal["child_decision"]
    source: Literal["strategy"]
    decision_id: str
    policy: Policy
    checkpoint_id: CheckpointId | None
    remaining_contracts: int
    mark_ticks: int
    book: Book
    opportunities: int
    observed_bid_depth: int
    depth_cap: int
    pace: int
    limit_ticks: int | None
    planned_qty: int
    reason: Literal["immediate", "twap_slice", "liquidity_cap", "paced", "no_bid"]
    mark_event_id: str


class Fill(Record):
    kind: Literal["fill"]
    source: Literal["strategy"]
    fill_id: str
    child_order_id: int
    resting_order_id: int
    resting_event_id: str
    decision_id: str
    fill_price_ticks: int
    fill_qty: int
    arrival_mark_ticks: int
    depth_before: int
    depth_after: int


class Snapshot(Record):
    kind: Literal["snapshot"]
    source: Literal["system"]
    mark_ticks: int
    book: Book
    filled_contracts: int
    remaining_contracts: int
    phase: Literal["regular", "pre_decision", "fill", "expiry", "shock"]


class Checkpoint(Model):
    checkpoint_id: CheckpointId
    time_ns: int
    decision_id: str
    prior_filled_contracts: int
    remaining_contracts: int
    prefix_digest: Digest


class TapeManifest(Model):
    seed: int
    generator_version: Literal["1"]
    tape_digest: Digest
    event_count: int


class RawRun(Model):
    run_id: str
    policy: Policy
    decision_time_ns: int
    deadline_ns: int
    initial_mark_ticks: int
    terminal_mark_ticks: int
    decision_mark_event_id: str
    terminal_mark_event_id: str
    decisions: list[Decision]
    fills: list[Fill]
    events: list[Annotated[Mark | BackgroundAdd | Submit | Expiry | Terminal, Field(discriminator="kind")]]
    snapshots: list[Snapshot]
    eligible_checkpoints: list[Checkpoint]
    filled_contracts: int
    unfilled_contracts: int


class PnlPoint(Model):
    time_ns: int
    sequence: int
    net_pnl_cents: int
    remaining_exposure_barrels: int


class Contribution(Model):
    id: Category
    label: str
    signed_cents: int
    formula_inputs: dict[str, int | list[dict[str, str | int]]]
    event_ids: list[str]
    checkpoint_ids: list[CheckpointId]
    explanation: str


class Ledger(Model):
    physical_pnl_cents: int
    short_futures_pnl_cents: int
    net_pnl_cents: int
    intended_contracts: int
    remaining_exposure_barrels: int
    fill_rate: float
    average_sell_price_ticks: float | None
    implementation_shortfall_cents: int
    max_drawdown_cents: int
    pnl_path: list[PnlPoint]
    attribution: list[Contribution]
    reconciliation_ok: Literal[True]


class Run(RawRun, Ledger):
    result_digest: Digest


class Comparison(Model):
    schema_version: Literal[1]
    model_version: Literal["1"]
    scenario_config: ScenarioConfig
    fixture: Literal["golden_a"] | None
    market_tape: TapeManifest
    runs: list[Run]


class Ancestry(Model):
    original_result_digest: Digest
    config_digest: Digest
    tape_digest: Digest
    checkpoint_id: CheckpointId
    time_ns: int
    prefix_digest: Digest
    prior_filled_contracts: int
    alternate_policy: Policy


class BranchResult(Model):
    original: Run
    alternative: Run
    market_tape: TapeManifest
    ancestry: Ancestry
    net_pnl_delta_cents: int
    filled_contracts_delta: int
    remaining_exposure_delta_barrels: int
    attribution_deltas_cents: dict[Category, int]


class Presets(Model):
    defaults: ScenarioConfig
    scenarios: list[Scenario]
    durations_minutes: list[int]
    contract_barrels: int
    tick_cents_per_barrel: int
    tick_value_cents: int
    notice: str
    eia_schedule_url: str
    cme_spec_url: str
    fixture: Literal["golden_a"]


class ErrorDetail(Model):
    code: str
    message: str
    fields: list[str] = Field(default_factory=list)


class ErrorResponse(Model):
    error: ErrorDetail
