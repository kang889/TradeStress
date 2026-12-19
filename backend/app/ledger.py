"""Decision-anchored, signed integer-cents accounting for an existing long inventory."""

from .diagnosis import diagnose
from .models import Ledger, PnlPoint, RawRun, ScenarioConfig

CONTRACT_BARRELS = 1000


def account(config: ScenarioConfig, run: RawRun) -> Ledger:
    inventory = config.inventory_barrels
    target = config.hedge_contracts
    f0, ft = run.initial_mark_ticks, run.terminal_mark_ticks
    s0, st = f0 + config.basis_ticks, ft + config.basis_ticks
    quantity = sum(fill.fill_qty for fill in run.fills)
    if quantity != run.filled_contracts or target - quantity != run.unfilled_contracts or not 0 <= quantity <= target:
        raise ValueError("Engine fill quantities do not reconcile")
    weighted_price = sum(fill.fill_qty * fill.fill_price_ticks for fill in run.fills)
    fees = quantity * config.fee_per_contract_cents
    physical = inventory * (st - s0)
    futures = CONTRACT_BARRELS * (weighted_price - quantity * ft)
    net = physical + futures - fees
    amounts = {
        "planned_exposure_pnl": (inventory - target * CONTRACT_BARRELS) * (ft - f0),
        "basis_pnl": inventory * ((st - ft) - (s0 - f0)),
        "incomplete_hedge_pnl": (target - quantity) * CONTRACT_BARRELS * (ft - f0),
        "timing_pnl": CONTRACT_BARRELS * sum(
            fill.fill_qty * (fill.arrival_mark_ticks - f0) for fill in run.fills
        ),
        "execution_price_pnl": CONTRACT_BARRELS * sum(
            fill.fill_qty * (fill.fill_price_ticks - fill.arrival_mark_ticks) for fill in run.fills
        ),
        "fee_pnl": -fees,
    }
    if net != sum(amounts.values()):
        raise ValueError("Hedge attribution does not reconcile")

    pnl_path = []
    fill_index = executed = execution_ticks = peak = drawdown = 0
    for snap in run.snapshots:
        if snap.time_ns < run.decision_time_ns:
            continue
        while fill_index < len(run.fills) and run.fills[fill_index].sequence <= snap.sequence:
            fill = run.fills[fill_index]
            executed += fill.fill_qty
            execution_ticks += fill.fill_qty * fill.fill_price_ticks
            fill_index += 1
        if snap.filled_contracts != executed:
            raise ValueError("Engine snapshot quantity does not reconcile")
        mark = snap.mark_ticks
        pnl = (
            inventory * ((mark + config.basis_ticks) - s0)
            + CONTRACT_BARRELS * (execution_ticks - executed * mark)
            - executed * config.fee_per_contract_cents
        )
        peak = max(peak, pnl)
        drawdown = max(drawdown, peak - pnl)
        pnl_path.append(PnlPoint(
            time_ns=snap.time_ns, sequence=snap.sequence, net_pnl_cents=pnl,
            remaining_exposure_barrels=inventory - executed * CONTRACT_BARRELS,
        ))
    if not pnl_path or pnl_path[-1].net_pnl_cents != net or pnl_path[-1].time_ns != run.deadline_ns:
        raise ValueError("Terminal P&L path does not reconcile")

    return Ledger(
        physical_pnl_cents=physical, short_futures_pnl_cents=futures, net_pnl_cents=net,
        intended_contracts=target, remaining_exposure_barrels=inventory - quantity * CONTRACT_BARRELS,
        fill_rate=quantity / target, average_sell_price_ticks=weighted_price / quantity if quantity else None,
        implementation_shortfall_cents=amounts["planned_exposure_pnl"] + amounts["basis_pnl"] - net,
        max_drawdown_cents=drawdown, pnl_path=pnl_path, attribution=diagnose(config, run, amounts),
        reconciliation_ok=True,
    )
