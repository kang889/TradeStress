# TradeStress

TradeStress is a professional WTI crude hedge diagnosis and counterfactual replay workbench for finance students, trainee commodity traders, and trading developers. Compare Immediate, TWAP-style, and Liquidity-aware execution on a common synthetic tape, inspect the fills and order book behind signed P&L, then test a different policy from a pre-decision checkpoint.

**Synthetic market — hypothetical execution.** The simulation uses the CL contract's 1,000-barrel multiplier and one-cent tick. Results are marked to the model reference. The physical inventory is already held and stays constant throughout each replay. [CME contract and tick math](https://www.cmegroup.com/education/courses/introduction-to-futures/calculating-futures-contract-profit-or-loss) · [Data assumptions](docs/data-assumptions.md)

**Development status.** v1.6 adds the source-linked OPEC+ stress preset and compares both alternative policies from one verified checkpoint. The production build and focused browser checks passed locally. v1.6 CI, public release verification, the human pilot and submission are pending. [Progress](PROGRESS.md) · [Local verification](docs/testing.md#v16-focused-verification)

**Approved next refinement (not yet implemented):** Three historically informed presets (existing OPEC+, US oil reserve release, and banking-sector turmoil) plus Custom simulation, with a compact single-choice selector and event/price sources. The existing synthetic engine and checkpoint comparison are unchanged. [Specification](BUILD.md#991-historically-informed-scenario-preset--configure-innovation-impact) · [Verified observations](data/provenance/README.md)

## Using the workbench

The stage bar keeps the run, selected strategy, contribution and evidence available as you navigate. Replay keeps verified alternatives for the selected original decision, and a different run or checkpoint starts a new comparison.

1. **Configure.** Set inventory (bbl), target short futures (CL contracts), scenario and simulation duration. **OPEC+ production cuts — 2 April 2023** uses two daily WTI futures observations to set the initial price and synthetic upward shock while keeping your inventory, target, duration and other inputs. **Run comparison** uses the current inputs. **Run example** uses the controlled Golden A fixture (10,000 bbl, 10 CL, 5 minutes). [Source provenance](data/provenance/README.md)
2. **Compare.** See the selected strategy's final results, physical/futures reconciliation and all three strategies' completion. **Investigate {strategy}** opens the diagnosis. The market replay below shows charts and the order book at the selected time. **Reset zoom** restores the full simulation window.
3. **Investigate.** All six signed contributions on one absolute scale, the largest selected by default. The finding states the cause, shows the evidence as bars or per-fill price rows (full hedge and selected child order are labelled separately), and works the dollar impact as an equation, beside the exact pre-decision order book. Recorded events and calculation inputs are in expandable details. **Rewind & test another strategy** starts a fork from an eligible decision.
4. **Replay.** Choose **Run alternative** for one policy or **Compare all alternatives** to see both independent continuations alongside the original. Inspect either verified row for a pairwise comparison, exact signed waterfall and synchronized charts. The table shows which results have been verified and lets you retry a failed policy.

## Run locally

Install a C++20 compiler, CMake 3.24 or newer, Python 3.12 or 3.13, and Node.js 22 or newer. The first build downloads the pinned dependencies. No API keys are required.

### Windows PowerShell with Visual Studio

From the repository root:

```powershell
cmake -S engine -B build/engine
cmake --build build/engine --config Release --parallel 6
ctest --test-dir build/engine -C Release --output-on-failure

python -m venv .venv
.venv/Scripts/python -m pip install -r backend/requirements.lock.txt

Push-Location frontend
npm.cmd ci
npm.cmd run build
Pop-Location

Push-Location backend
../.venv/Scripts/python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

### Linux or macOS with a single-configuration CMake generator

```bash
cmake -S engine -B build/engine -DCMAKE_BUILD_TYPE=Release
cmake --build build/engine -j
ctest --test-dir build/engine --output-on-failure

python3 -m venv .venv
.venv/bin/python -m pip install -r backend/requirements.lock.txt
(cd frontend && npm ci && npm run build)
(cd backend && ../.venv/bin/python -m uvicorn app.main:app --host 127.0.0.1 --port 8000)
```

Open [the local workbench](http://127.0.0.1:8000). Try **Run example** for the verified 8-of-10 Immediate fill. Try a generated configuration to compare all three policies under different market conditions. The charts, diagnosis and branch use server-computed records.

If you use a different build directory, set `TRADESTRESS_ENGINE` to the absolute executable path before starting the API. The local process expects trusted operator configuration.

### Docker

```bash
docker build -t tradestress .
docker run --rm -p 127.0.0.1:8000:8000 tradestress
```

After building the image, the demo runs without an internet connection. The external CME, EIA and TradingView links require connectivity if followed.

## Verify and study

- [Test commands](docs/testing.md) and the [contract audit](docs/audit.md).
- [Architecture and replay identities](docs/architecture.md).
- [Measured benchmarks and financial experiments](docs/results/README.md).
- [Playwright usability findings and screenshots](docs/results/usability.md).
- [Human pilot protocol](docs/human-pilot.md), pending owner-led recruitment and testing.
- [Demo and submission draft](docs/demo.md) and [third-party notices](THIRD_PARTY_NOTICES.md).

The project began with the owner-authored [implementation contract](BUILD.md). OpenAI Codex and Kiro assisted implementation and verification. See [PROGRESS.md](PROGRESS.md) for tracked phase gates and release notes.
