"""Run the frozen 48-case design over the actual loopback HTTP API."""

import csv
import itertools
import json
import sys
from pathlib import Path
from time import perf_counter_ns
from urllib.request import Request, build_opener, ProxyHandler

OUT = Path(__file__).resolve().parent
CASES = [
    ("normal", "down"), ("liquidity_crisis", "down"),
    ("inventory_shock", "down"), ("inventory_shock", "up"),
]


def main(base_url: str):
    opener = build_opener(ProxyHandler({}))

    def measure(config):
        request = Request(
            base_url.rstrip("/") + "/api/v1/runs", data=json.dumps(config).encode(),
            headers={"Content-Type": "application/json"},
        )
        start = perf_counter_ns()
        with opener.open(request, timeout=25) as response:
            raw = response.read()
        return json.loads(raw), (perf_counter_ns() - start) / 1e6, len(raw)

    measure({})
    rows = []
    for (scenario, direction), seed, target in itertools.product(CASES, (7, 42, 91, 2026), (10, 60, 150)):
        config = {
            "schema_version": 1, "scenario": scenario, "duration_minutes": 60, "seed": seed,
            "initial_price_ticks": 8000, "inventory_barrels": target * 1000, "hedge_contracts": target,
            "shock_direction": direction, "shock_size_ticks": 200, "basis_ticks": 0,
            "fee_per_contract_cents": 0,
        }
        simulation, elapsed, bytes_read = measure(config)
        assert simulation["scenario_config"] == config
        assert len(simulation["runs"]) == 3
        for run in simulation["runs"]:
            assert run["reconciliation_ok"]
            rows.append({
                "market_notice": "Synthetic market — hypothetical execution",
                **config, "model_version": simulation["model_version"],
                "tape_digest": simulation["market_tape"]["tape_digest"],
                "result_digest": run["result_digest"], "policy": run["policy"],
                "api_elapsed_ms": round(elapsed, 3), "api_response_bytes": bytes_read,
                **{key: run[key] for key in (
                    "filled_contracts", "fill_rate", "remaining_exposure_barrels",
                    "net_pnl_cents", "implementation_shortfall_cents", "max_drawdown_cents",
                )},
            })
    assert len(rows) == 144
    with (OUT / "financial-experiments.csv").open("w", newline="", encoding="utf-8") as file:
        writer = csv.DictWriter(file, fieldnames=rows[0])
        writer.writeheader()
        writer.writerows(rows)
    print(f"Recorded {len(rows)} real simulation results.")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8000")
