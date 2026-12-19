"""Save native latency samples and calculate reproducible benchmark summaries."""

import argparse
import csv
import gzip
import json
import math
import statistics
import subprocess
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def quantiles(values):
    ordered = sorted(values)
    return [ordered[math.ceil(q * len(ordered)) - 1] for q in (.50, .95, .99)]


def summarize():
    throughput = json.loads((ROOT / "native-throughput.json").read_text(encoding="utf-8"))
    for row in throughput["benchmarks"]:
        if row.get("aggregate_name") == "median":
            print(row["name"], round(row["real_time"], 4), row["time_unit"], round(row["items_per_second"]))
    groups = defaultdict(list)
    with gzip.open(ROOT / "native-latency.csv.gz", mode="rt", encoding="utf-8") as file:
        for row in csv.DictReader(file):
            name = row["operation"]
            ns = int(row["latency_ns"])
            groups[name].append(ns)
            if name != "clock_pair":
                groups["mixed"].append(ns)
    for name, values in groups.items():
        print(name, len(values), *quantiles(values))

    with (ROOT / "financial-experiments.csv").open(newline="", encoding="utf-8") as file:
        rows = list(csv.DictReader(file))
    cases = defaultdict(dict)
    for row in rows:
        key = row["scenario"], row["shock_direction"], row["seed"], row["hedge_contracts"]
        cases[key][row["policy"]] = row
    api = [float(case["immediate"]["api_elapsed_ms"]) for case in cases.values()]
    print("HTTP milliseconds p50 p95 p99", *quantiles(api))
    for name in ("immediate", "twap", "liquidity_aware"):
        samples = [case[name] for case in cases.values()]
        counts = Counter(
            "gain" if int(row["net_pnl_cents"]) > 0 else "loss" if int(row["net_pnl_cents"]) < 0 else "zero"
            for row in samples
        )
        incomplete = sum(float(row["fill_rate"]) < 1 for row in samples)
        print(name, dict(counts), "incomplete", incomplete,
              "median P&L cents", statistics.median(int(row["net_pnl_cents"]) for row in samples))
    for baseline in ("immediate", "twap"):
        worse = sum(int(case["liquidity_aware"]["net_pnl_cents"]) < int(case[baseline]["net_pnl_cents"])
                    for case in cases.values())
        print("Liquidity-aware worse than", baseline, "in", worse, "of", len(cases))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--latency-binary", type=Path)
    args = parser.parse_args()
    if args.latency_binary:
        data = subprocess.check_output([str(args.latency_binary.resolve()), "--latency"])
        (ROOT / "native-latency.csv.gz").write_bytes(gzip.compress(data, mtime=0))
    else:
        summarize()


if __name__ == "__main__":
    main()
