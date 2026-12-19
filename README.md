# TradeStress

TradeStress is a professional WTI crude hedge diagnosis and counterfactual replay workbench for finance students, trainee commodity traders, and trading developers. Compare Immediate, TWAP-style, and Liquidity-aware execution on a common synthetic tape, inspect the fills and order book behind signed P&L, then test a different policy from a pre-decision checkpoint.

**Synthetic market — hypothetical execution.** The simulation uses the CL contract's 1,000-barrel multiplier and one-cent tick. Results are marked to the model reference. The physical inventory is already held and stays constant throughout each replay. [CME contract and tick math](https://www.cmegroup.com/education/courses/introduction-to-futures/calculating-futures-contract-profit-or-loss) · [Data assumptions](docs/data-assumptions.md)

**Development status:** the approved [v1.3 task-focused presentation revision](BUILD.md#9-website-ux-specification--approved-task-focused-presentation-revision-v13) is implemented at `639313be2982d583823996a545b02bb953cd2532`. The approved [v1.4 visual diagnosis and replay refinement](BUILD.md#97-approved-v14--visual-diagnosis-replay-and-contextual-learning-p0) is implemented in the working tree and awaiting owner review (not committed): quantity bars and worked equations in Investigate, completion bars and a signed waterfall in Replay, contextual definitions, and a timeline that keeps its range on resize with **Fit full timeline**. Local gates pass (see [PROGRESS.md](PROGRESS.md)); the CI container smoke fix has not yet run on GitHub Actions. Human participant testing and submission remain pending.

## Using the workbench

One workflow, four views, reachable from the stage bar at the top. The run, selected strategy, chosen contribution, evidence, selected time and replay result are kept when you move between them.

1. **Configure.** Enter inventory (barrels) and a target short futures quantity (CL contracts; 1 CL = 1,000 barrels), the scenario and the execution window. The shock size is entered in USD per barrel and converted exactly to integer ticks; values with more than two decimals or outside $0.01–$20.00 are rejected. **Run comparison** uses your inputs. **Run example** runs the controlled synthetic Golden A fixture with its own fixed inputs (10,000 barrels, 10 CL, 5-minute window).
2. **Compare.** The selected strategy's final results at the deadline, the physical/futures reconciliation, and a table of all three strategies with completion bars. Short definitions (short hedge, IOC, TWAP-style, shortfall) open under the table. **Investigate {strategy}** opens the diagnosis. Below it, the market replay shows the state at the selected time (pinned before or after the order decision) with charts, order book and play/seek/step controls. Mouse-wheel zoom stays while you seek or play; **Fit full timeline** restores the whole window.
3. **Investigate.** All six signed contributions on one absolute scale, the largest selected by default. The finding states the cause, shows the evidence as bars or per-fill price rows (full hedge and selected child order are labelled separately), and works the dollar impact as an equation, beside the exact pre-decision order book. Recorded events and calculation inputs are in expandable details. **Rewind & test another strategy** starts a fork from an eligible decision.
4. **Replay.** Choose the alternative and **Run alternative**. Net P&L and residual-exposure changes, completion bars for both runs, and a signed waterfall from $0 through each changed component to the net change appear before the synchronized charts; the six-row table is one click away. A changed but unrun choice is labelled as pending.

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
