# TradeStress

TradeStress is a professional WTI crude hedge diagnosis and counterfactual replay workbench for finance students, trainee commodity traders, and trading developers. Compare Immediate, TWAP-style, and Liquidity-aware execution on a common synthetic tape, inspect the fills and order book behind signed P&L, then test a different policy from a pre-decision checkpoint.

**Synthetic market — hypothetical execution.** The simulation uses the CL contract's 1,000-barrel multiplier and one-cent tick. Results are marked to the model reference. The physical inventory is already held and stays constant throughout each replay. [CME contract and tick math](https://www.cmegroup.com/education/courses/introduction-to-futures/calculating-futures-contract-profit-or-loss) · [Data assumptions](docs/data-assumptions.md)

**Development status:** prototype and partial v1.2 frontend implemented (baseline `d3f624d`). The approved [v1.3 task-focused presentation revision](BUILD.md#9-website-ux-specification--approved-task-focused-presentation-revision-v13) is pending implementation and regression testing. It keeps one Configure → Compare → Investigate → Replay workflow, with focused views, evidence-linked financial diagnosis and original/alternative attribution differences before replay charts. The commands and labels below describe the current baseline until the v1.3 UI is verified.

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

Open [the local workbench](http://127.0.0.1:8000). Try **Run golden fixture** (planned v1.3 label: **Run example**) for the verified 8-of-10 Immediate fill. Try a generated configuration to compare all three policies under different market conditions. The charts, diagnosis and branch use server-computed records.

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

The project began with the owner-authored [implementation contract](BUILD.md). OpenAI Codex assisted implementation and verification. See [PROGRESS.md](PROGRESS.md) for tracked phase gates and release notes.
