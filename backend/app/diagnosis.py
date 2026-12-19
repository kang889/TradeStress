"""Evidence and sign-aware language for the six accounting contributions."""

from .models import Contribution, RawRun, ScenarioConfig


def diagnose(config: ScenarioConfig, run: RawRun, amounts: dict[str, int]) -> list[Contribution]:
    inventory = config.inventory_barrels
    target = config.hedge_contracts
    completed = run.filled_contracts
    f0, ft = run.initial_mark_ticks, run.terminal_mark_ticks
    marks = [run.decision_mark_event_id, run.terminal_mark_event_id]
    fill_ids = [fill.event_id for fill in run.fills]
    decision_ids = [decision.event_id for decision in run.decisions]
    decisions_by_id = {decision.decision_id: decision for decision in run.decisions}
    expires = [event for event in run.events if event.kind == "ioc_expire"]
    skipped = [decision for decision in run.decisions if decision.reason == "no_bid"]
    capped = [decision for decision in run.decisions if decision.reason == "liquidity_cap"]
    empty_submissions = [event for event in expires if decisions_by_id[event.decision_id].book.best_bid_ticks is None]
    expired_contracts = sum(event.unfilled_qty for event in expires)
    timed_fills = [
        {"qty_contracts": fill.fill_qty, "arrival_ticks": fill.arrival_mark_ticks,
         "execution_ticks": fill.fill_price_ticks, "fill_id": fill.fill_id,
         "decision_id": fill.decision_id, "time_ns": fill.time_ns}
        for fill in run.fills
    ]
    filled_decisions = [decisions_by_id[fill.decision_id].event_id for fill in run.fills]
    eligible = {checkpoint.decision_id: checkpoint.checkpoint_id for checkpoint in run.eligible_checkpoints}
    base = {"inventory_barrels": inventory, "target_contracts": target, "contract_barrels": 1000,
            "decision_mark_ticks": f0, "terminal_mark_ticks": ft}
    incomplete = target - completed
    if incomplete:
        details = [
            f"{incomplete} of {target} intended contracts remained open at the deadline.",
        ]
        if expires:
            details.append(f"Expired IOC quantity was {expired_contracts} across {len(expires)} child orders.")
        if empty_submissions:
            details.append("The pre-decision book was empty on the bid side for some submitted orders.")
        if skipped:
            details.append(f"No bid was available at {len(skipped)} assessments, so the policy skipped those attempts.")
        if capped:
            details.append(f"The displayed-depth cap reduced order size at {len(capped)} assessments.")
        if run.policy == "immediate":
            details.append("The immediate policy schedules one attempt.")
        elif run.policy == "twap":
            details.append("TWAP-style slices do not resubmit expired quantity.")
    else:
        details = ["The full intended futures hedge executed."]
    descriptions = [
        ("planned_exposure_pnl", "Planned exposure", base, marks, decision_ids,
         "Barrels deliberately left outside the intended hedge, valued over the change in the reference mark."),
        ("incomplete_hedge_pnl", "Incomplete hedge",
         {**base, "filled_contracts": completed, "unfilled_contracts": incomplete,
          "expired_child_contracts": expired_contracts, "no_bid_assessments": len(skipped) + len(empty_submissions)},
         marks + decision_ids + fill_ids + [event.event_id for event in expires], decision_ids,
         " ".join(details)),
        ("timing_pnl", "Timing", {**base, "fills": timed_fills}, marks[:1] + filled_decisions + fill_ids,
         filled_decisions, "Each filled contract is valued over the change from the common decision mark to its child arrival mark."),
        ("execution_price_pnl", "Execution price gap", {"contract_barrels": 1000, "fills": timed_fills},
         filled_decisions + fill_ids + [fill.resting_event_id for fill in run.fills], filled_decisions,
         "Each fill compares its actual resting price with the mark when the child arrived."),
        ("fee_pnl", "Fees", {"fee_per_contract_cents": config.fee_per_contract_cents, "filled_contracts": completed},
         fill_ids, filled_decisions, "The configured fee applies to each filled contract."),
        ("basis_pnl", "Basis", {"inventory_barrels": inventory, "start_basis_ticks": config.basis_ticks,
                              "terminal_basis_ticks": config.basis_ticks},
         marks, decision_ids, "The starting and ending spot-to-futures basis are equal in this model."),
    ]
    return [
        Contribution(
            id=key, label=label, signed_cents=amounts[key], formula_inputs=inputs,
            event_ids=list(dict.fromkeys(event_ids)),
            checkpoint_ids=list(dict.fromkeys(eligible[item] for item in related if item in eligible)),
            explanation=explanation,
        )
        for key, label, inputs, event_ids, related, explanation in descriptions
    ]
