# Measured results

Measured 19 December 2026 on an Intel Core i7-14700HX with 28 logical processors, Windows 11 build 26300, MSVC 19.50.35721 x64, Release `/O2 /DNDEBUG /std:c++20`, CMake 4.3.2 and Google Benchmark 1.9.2. API timing used Python 3.13.7 and the FastAPI, Starlette and Uvicorn versions in the runtime lock. These are local measurements on one machine. The Git base was `c5de5e818a89320123699c2c5a087d85d3bbb343`. The measured, uncommitted C++ source fingerprint is included in the throughput JSON. Host name and absolute executable path were removed from its metadata.

## Native performance

| Workload | Median across 5 repeats | Observed throughput |
| --- | ---: | ---: |
| Matching and cancel | 0.369 ms per 4,096 operations | 11.11 million operations/s |
| Native 60-minute liquidity-aware replay | 6.991 ms per replay | 11.20 million external instructions/s |

The matching workload repeats 512 identical eight-operation cycles per iteration. Each cycle adds three bids, sweeps two orders at the same price with a sell IOC, cancels a partial remainder, submits an out-of-bound IOC, cancels the remaining bid, and submits an IOC into an empty book. Operation means one submit or one cancellation call. The throughput repeats ranged from 10.79 to 15.25 million operations/s. Book setup and teardown, validity verification, tape processing, trace serialization, and I/O are outside the timed matching loop.

The separate native replay benchmark uses the default 60-minute inventory shock, seed 42, and 60 intended contracts against 60,000 barrels. It starts each iteration with a fresh book, consumes a pre-generated tape, and runs matching, policy decisions and invariants without capture or serialization. This measurement uses external tape instructions as its throughput denominator.

### Sampled latency

Each of five passes used 8,192 matching cycles and sampled one rotating operation per cycle with `std::chrono::steady_clock`. Raw durations include the measurement clock reads and are rounded to the platform clock's observed granularity. A zero-duration reading means both reads fell within the same reported interval.

| Operation set | Samples | p50 | p95 | p99 |
| --- | ---: | ---: | ---: | ---: |
| Mixed submit/cancel | 40,960 | 100 ns | 100 ns | 200 ns |
| Back-to-back clock reads | 40,960 | 0 ns | 100 ns | 100 ns |

The measurements describe this in-process workload. The clock resolution is too coarse to distinguish individual timings near its own overhead. No overhead subtraction or network-latency estimate was applied. [Raw throughput JSON](native-throughput.json) · [Raw latency CSV (gzip)](native-latency.csv.gz) · [Quantile script](measure.py)

## Financial experiments

The [frozen experiment plan](experiment-plan.md) combined four conditions, four seeds and three target sizes. Each 60-minute baseline comparison used a single tape for all policies. All 144 rows appear in the [raw experiment CSV](financial-experiments.csv).

| Policy | Gains | Losses | Incomplete hedges | Median marked P&L across 48 cases |
| --- | ---: | ---: | ---: | ---: |
| Immediate | 22 | 26 | 36 | −$140.00 |
| TWAP-style | 26 | 22 | 20 | +$675.00 |
| Liquidity-aware | 22 | 26 | 0 | −$370.00 |

Liquidity-aware marked below Immediate in 22 cases and below TWAP-style in 25 cases. Completion and net portfolio value can favor different policies, particularly when rising oil benefits residual long exposure. No empirical market frequencies or expected live performance are estimated by these controlled cases.

Across the 48 actual comparison POSTs, loopback response time including native capture, serialization, Python accounting, evidence and response transfer was **412.7 ms p50, 457.7 ms p95, 467.7 ms p99**. One warm-up call was excluded. This is separate from native matching and excludes browser rendering. The script saves one HTTP time per comparison, repeated on each policy row for attribution to its configuration. [Experiment runner](run_experiments.py)

## Reproduce

From the root with a Release engine build:

```powershell
$bench = "build/engine/Release/tradestress_benchmarks.exe"
& $bench --benchmark_repetitions=5 --benchmark_min_time=0.30s --benchmark_out=docs/results/native-throughput.json --benchmark_out_format=json
.venv/Scripts/python docs/results/measure.py --latency-binary $bench
```

A single-configuration Linux or macOS build uses `build/engine/tradestress_benchmarks`. To keep the original evidence, copy the measured files before rerunning into the same output paths. Start the local API according to [README](../../README.md), then run:

```bash
python docs/results/run_experiments.py
python docs/results/measure.py
```
