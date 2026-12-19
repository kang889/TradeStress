"""Reconstruct and verify the original before authorizing a native policy fork."""

from .engine_client import EngineError, run_engine
from .models import Ancestry, BranchRequest, BranchResult, ScenarioConfig
from .run_manifest import digest, enrich, native_request, prefix_material, tape_manifest


def make_branch(request: BranchRequest) -> BranchResult:
    baseline = run_engine(native_request(request.scenario_config))
    config = ScenarioConfig.model_validate(baseline["scenario_config"])
    tape = tape_manifest(baseline)
    original_raw = next(run for run in baseline["runs"] if run["policy"] == request.original_policy)
    original_state = baseline["state"][original_raw["run_id"]]
    original = enrich(original_raw, original_state, config, tape)
    boundary = original_state["checkpoints"].get(request.checkpoint_id)
    if (
        not boundary or tape.tape_digest != request.tape_digest
        or original.result_digest != request.original_result_digest
        or digest(prefix_material(original_raw, original_state, boundary)) != request.prefix_digest
    ):
        raise EngineError(409, "stale_checkpoint", "The checkpoint does not match the original simulation.")

    changed = run_engine({
        "schema_version": 1, "mode": "branch", "scenario_config": config.model_dump(),
        "fixture": baseline["fixture"], "market_records": baseline["market_tape"]["records"],
        "original_policy": request.original_policy, "alternate_policy": request.alternate_policy,
        "boundary": boundary,
    })
    alternative_raw, = changed["runs"]
    alternative_state = changed["state"][alternative_raw["run_id"]]
    if (
        changed["verified_boundary"] != boundary
        or tape_manifest(changed) != tape
        or digest(prefix_material(alternative_raw, alternative_state, boundary)) != request.prefix_digest
        or alternative_raw["deadline_ns"] != original.deadline_ns
        or alternative_raw["initial_mark_ticks"] != original.initial_mark_ticks
        or alternative_raw["terminal_mark_ticks"] != original.terminal_mark_ticks
    ):
        raise EngineError(409, "stale_checkpoint", "The replay could not preserve the original prefix.")

    alternative = enrich(alternative_raw, alternative_state, config, tape)
    original_amounts = {row.id: row.signed_cents for row in original.attribution}
    deltas = {row.id: row.signed_cents - original_amounts[row.id] for row in alternative.attribution}
    net_delta = alternative.net_pnl_cents - original.net_pnl_cents
    if sum(deltas.values()) != net_delta:
        raise ValueError("Replay contribution deltas do not reconcile")
    return BranchResult(
        original=original, alternative=alternative, market_tape=tape,
        ancestry=Ancestry(
            config_digest=digest(config.model_dump()), original_result_digest=original.result_digest,
            tape_digest=tape.tape_digest, checkpoint_id=request.checkpoint_id,
            time_ns=boundary["time_ns"], prefix_digest=request.prefix_digest,
            prior_filled_contracts=boundary["prior_filled_contracts"], alternate_policy=request.alternate_policy,
        ),
        net_pnl_delta_cents=net_delta,
        filled_contracts_delta=alternative.filled_contracts - original.filled_contracts,
        remaining_exposure_delta_barrels=alternative.remaining_exposure_barrels - original.remaining_exposure_barrels,
        attribution_deltas_cents=deltas,
    )
