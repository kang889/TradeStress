# Running validation

Use the setup in [README](../README.md) to build the engine and install locked Python and npm dependencies.

## Native gates

```bash
cmake --build build/engine --parallel 6
ctest --test-dir build/engine --output-on-failure
```

For Visual Studio add `--config Release` to the build and `-C Release` to CTest.

```bash
cmake -S engine -B build/sanitizers -DCMAKE_BUILD_TYPE=Debug \
  -DTRADESTRESS_SANITIZERS=ON -DTRADESTRESS_BUILD_BENCHMARKS=OFF
cmake --build build/sanitizers --parallel 6
ctest --test-dir build/sanitizers --output-on-failure
```

On GCC or Clang the debug option enables ASan and UBSan. The native suite covers price/FIFO priority, IOC limits, finite liquidity, cancellation, 128 generated conservation cases, tape repeatability, policy schedules, look-ahead prevention and real golden fills.

## Python ledger, API and fork

From `backend/` with the repository virtual environment active:

```bash
python export_schema.py --check
python -m pytest -p no:cacheprovider
```

Checks include the known-answer fixture through actual C++ matching, signed accounting including zero and upward outcomes, fee/timing separation, every evidence link, bounded request/engine errors, no-intervention replay equality, changed suffix reconciliation and stale request rejection.

## Browser and usability

From `frontend/`:

```bash
npm run build
npx playwright install chromium
npm test
```

Playwright starts Uvicorn if port 8000 is free. It detects the repository virtual environment. To use a different Python executable, set `TRADESTRESS_PYTHON` to its absolute path. Chromium on Linux may require `npx playwright install --with-deps chromium`. Set `TRADESTRESS_CAPTURE_DIR` to a writable directory to save persona screenshots.

[Automated usability findings](results/usability.md) and [human pilot materials](human-pilot.md) track separate activities.


### v1.3 focused workflow regression (run 19 December 2026)

Executed on the v1.3 working tree (base `18da5ef`, Windows 11, Node 25.2.1, Python 3.13.7, MSVC Release, Docker Desktop). Results: native CTest 1/1 (10 Catch2 cases, 2,821 assertions); Linux ASan/UBSan Debug build in `debian:bookworm-slim` 10 cases / 2,821 assertions; `export_schema.py --check` exit 0; pytest 21/21; `npx playwright test` 16/16; `npm audit` 0 vulnerabilities; release image rebuilt and an offline (`--network none`) smoke run served the v1.3 bundle and returned Golden A −480,000 cents and fork deltas −1,200,000 + 60,000 = −1,140,000. The browser suite runs with one worker because the local server allows two concurrent engine calls.

Sanitizer command used on Windows hosts with Docker:

```bash
docker run --rm -v "$PWD/engine:/src/engine:ro" -v "$PWD/data:/src/data:ro" -w /src debian:bookworm-slim sh -c \
  "apt-get update && apt-get install -y --no-install-recommends build-essential cmake ca-certificates git && \
   cmake -S engine -B /tmp/san -DCMAKE_BUILD_TYPE=Debug -DTRADESTRESS_SANITIZERS=ON -DTRADESTRESS_BUILD_BENCHMARKS=OFF && \
   cmake --build /tmp/san --parallel 6 && ctest --test-dir /tmp/san --output-on-failure"
```

Coverage of the original plan, now in `frontend/tests/`:

- Configure (`workflow.spec.ts`): example vs custom request bodies, exact `1.5` → 150 ticks, `2.005` and `25` rejected with the typed text kept, scenario description, draft kept on return.
- Compare: three aligned results with completion bars and percentages, Investigate action above the chart (position assertion), selected-time state before and after the 02:05 order (0 → 8 CL, −$800.00 so far), terminal metrics unchanged by seeking, TradingView credit.
- Investigate: focused heading and active stage, largest contribution default, Golden A 10 → 8 → 2, −$4,000.00 and −$800.00 formulas, pre-decision book at 02:05 with $79.90, six components, positive incomplete hedge (seed 31), planned exposure (150,000 bbl / 100 CL), empty-book cause and no-evidence empty state (seed 28), unrelated event keeps the checkpoint.
- Replay: real fork, comparison and "Why the result changed" above the chart (DOM order), Golden A −$12,000 + $600 = −$11,400 and +6,000 bbl, pending choice labelling, a 409 response with retry, late checkpoint with prior fills, mixed-sign trade-off (seed 28), return to Investigate and back keeps the branch, contribution and checkpoint.
- Accessibility (`accessibility.spec.ts`): axe WCAG 2 A/AA, zero serious/critical issues on all four views including the pending state, at 1440 and 390 px; keyboard-only path with focus on each stage heading; no horizontal page overflow; page and console errors fail the main workflow test.
- Not covered by a real-run case: price-bound IOC expiry and an all-zero attribution; a search of 768 generated comparisons (2,304 policy runs) found neither.

Original v1.3 test plan (kept for traceability):

Extend existing workflow/persona/accessibility tests rather than weakening assertions. Test against the actual same-origin engine/API, not hardcoded responses. Preserve the existing Golden A and generated scenario coverage.

- Configure: example vs custom inputs, exact decimal-to-integer ticks (reject invalid precision/range rather than silently round), scenario description, planned coverage, loading/validation.
- Compare: all three aligned final results, exact completion percentage, selected policy, primary Investigate action before chart, distinct selected-time mark/P&L/filled quantities and pre/post book.
- Investigate: focus and active stage, default material contribution, Golden A 10 requested/8 filled/2 unfilled and −$4,000 / −$800, exact timestamps/book, no unrelated checkpoint on evidence selection; all six signed categories, positive and zero cases, no-fill/price-bound/skip evidence as supported by actual cases.
- Replay: real fork, original/alternate results and attribution delta explanation appear before chart (assert DOM/visual order); Golden A −$12,000 + $600 = −$11,400 and +6,000 residual barrels; alternative choice changed but not run, failed/retried branch, late checkpoint with prior fills, ties and mixed signs where real cases permit. Preserve policy, evidence, checkpoint and selected time on return. Do not invent alternate outcome fixtures to prove a favorable branch.
- Accessibility and layout: test each focused stage at 1440 and 390 px; keyboard navigation/focus, labels, non-color sign encoding, chart credit, no page overflow, real page errors/console; keep axe scoped scan plus manual checks.
- Compare scripted before/after cases against v1.2 commit d3f624d; capture new images in results/redesign-v1_3 and document actual findings and test commands. Run full native/sanitizer, Python/schema, frontend and Docker/CI gates. Human pilot remains separate.

## v1.4 visual refinement — regression run (19 December 2026)

Executed on the uncommitted v1.4 working tree over `53497e5` (Windows 11, Node 25.2.1, Python 3.13.7, MSVC 19.50, Docker Desktop 29.8.0, Playwright 1.61.1 Chromium).

| Gate | Command | Result |
| --- | --- | --- |
| Native | `cmake --build build/engine --config Release`; `ctest -C Release`; `tradestress_tests.exe` | 1/1; 10 cases, 2,821 assertions |
| Native sanitizers | Debian Docker command above, repeated 6× | 4/6 pass (10 cases, 2,821 assertions); 2/6 hang in ASan's startup `DEADLYSIGNAL` loop caused by `vm.mmap_rnd_bits=32` on the WSL2 kernel ([google/sanitizers#1614](https://github.com/google/sanitizers/issues/1614)); no project-code report |
| Schema / Python | `python export_schema.py --check`; `python -m pytest -p no:cacheprovider` | exit 0; 21 passed |
| Frontend | `npm run build`; `npm audit` | pass; 0 vulnerabilities |
| Browser | `npx playwright test` (one worker) | 26/26 |
| Release smoke | `docker build -t tradestress .`, then the revised CI health/same-origin commands three times | 3/3 pass (old flags: 3/3 fail with curl 52 on the baseline image) |
| Offline | `--network none` container running a local, untracked check script (`output/` is git-ignored) that POSTs Golden A and its TWAP fork | Golden A −480,000 cents (−400,000 incomplete, −80,000 execution); TWAP fork −1,140,000 = −1,200,000 + 60,000, +6,000 bbl; bundle contains Fit full timeline |

New coverage: `tests/visual-v1_4.spec.ts` (Golden A bars, percentages, equations and book position; all six component visuals; Replay tiles, completion bars, waterfall order, running totals and bar geometry at 1440 and 390 px; timeline range/logical-start checks across resize, zoom, seek, play, fit and a new branch; real no-fill, positive and under-hedge cases) and `tests/format.spec.ts` (waterfall helper with supplied values: zero rows, crossing zero, all-positive, tie, all-zero, reconciliation failure). `accessibility.spec.ts` now scans with definitions and the six-row disclosure open and adds a 320 px probe; the mobile Tab check opens the disclosure before tabbing to its table. `workflow.spec.ts` asserts the new two-line incomplete-hedge equation instead of the former one-line sentence.

CI smoke fix: `curl --retry 10 --retry-connrefused` does not retry a connection reset. Docker's port proxy accepts the connection before Uvicorn listens and then resets it (curl 52 on Docker Desktop, 56 in run 50487537811). The step now uses `--retry 30 --retry-delay 1 --retry-all-errors`, still fails on a final error, and prints container logs on exit. GitHub Actions has not run this change (needs a push).

## v1.4 visual refinement — planned regression additions

Use real native/API responses in the existing Playwright workflow and accessibility suites; no fixed mock market result in production. Keep existing assertions. Test pure visual helpers with explicit synthetic input only for edge cases unavailable from real simulation.

- Investigate: Golden A (10/8/2 CL, 80%, 2,000 × −$2 = −$4,000, book at 02:05, −$800 gap); full hedge vs child quantities, all six categories, actual positive/zero/no-fill/under-hedge and no-evidence states as available, matching checkpoint and expandable raw math.
- Replay: aligned original/alternative metrics (80%/20%, −$11,400, +6,000 bbl); signed waterfall starts at zero, uses running sums, −$12,000 then +$600, reconciles with server total. Test all-zero, positive, crossing zero, mixed/tied deltas and mismatch presentation using helper tests if necessary. All six rows accessible; pending alternate label, error/retry, late branch, return context unchanged.
- Definitions: keyboard/touch open-close, readable and accurate text, source URLs, model-specific basis/IOC/shortfall wording; no hidden required evidence.
- Charts: verify default full range and meaningful plot width against actual endpoints at 1440 and 390px; resize, 320px probe, new branch, zoom then seek/play, explicit Fit full timeline, sparse series and shared range/markers/credit. Log visible logical/time range and plot dimensions before/after; avoid brittle canvas pixel-only assertions and fake market points.
- Accessibility: preserve axe WCAG tests including pending branch; named focusable scroll regions, visible focus, sign not color-only, text equivalent to graphics, no clipped table/overflow, page errors. Use screenshot/manual visual review in addition to automated checks.
- Record baseline `639313be2982d583823996a545b02bb953cd2532` vs revised screenshots under `docs/results/redesign-v1_4/` and actual checks in usability.md. Verify skill-assisted walkthrough separately from human feedback.
- Rerun existing native/sanitizer, Python/schema, npm build/audit, Playwright and Docker smoke gates. Baseline Actions [50487537811](https://github.com/kang889/TradeStress/actions/runs/50487537811) passed 16 browser and 21 Python tests, then failed smoke (curl exit 56 connection reset). Inspect actual job logs/container status and readiness; reproduce and make a minimal independently evidenced fix if necessary; never weaken smoke assertions. Actual GitHub CI success must be confirmed after push.

## v1.5 focused regression

Local run on Windows, Node 25.2.1 and Playwright 1.61.1 Chromium. The browser used FastAPI and the existing Release C++ executable.

| Gate | Result |
| --- | --- |
| `npm run build` | TypeScript and Vite production build passed |
| `npx playwright test` with the focused `visual-v1_4`, `accessibility`, `workflow` and `format` cases selected by name | 18 distinct checks passed across the focused runs. The seed 42 test's exact label selector timed out on the initial run. Its accessible role selector and the strengthened record assertions passed on rerun. |
| Layout and accessibility | WCAG 2 A/AA axe with zero serious or critical violations in the four stages, including open execution records and pending replay. Keyboard operation and zero page overflow at 1440, 390 and 320 CSS px at normal zoom. |

Golden A and the seed 42 liquidity crisis both ran from 00:00 to 05:00, with the first decision at 02:05. Golden A Immediate filled 8 of 10 CL, sold at $79.9000/bbl against an $80.0000 arrival reference, and showed −$4,800 net versus −$20,000 physical-only P&L. The generated 150,000 bbl / 150 CL case used 8,000 initial ticks and zero fee and basis. Immediate, TWAP and Liquidity-aware filled 5, 91 and 150 CL. TWAP showed $79.8902 weighted arrival, $79.8575 weighted sale, +$4,570 timing, −$2,980 execution gap and +$2,770 net. Its physical-only reference was +$3,000 with the entire inventory exposed.

The focused checks covered recorded quantities and statuses, no-fill averages, nonzero fees and constant basis, mismatched unhedged inputs, preserved seek zoom, Reset zoom and verified forks including a later checkpoint and pending alternate choice. Full browser and release gates are deferred to CI after push.

The follow-up on Ubuntu 24.04 under WSL2 used Playwright 1.61.1 Chromium with the locked API runtime and existing Windows Release engine. Seven focused checks passed across the initial run and the affected rerun. These covered Golden A, the seed 42 crisis, zoom and seek, keyboard navigation, and axe and page overflow at 1440, 390 and 320 CSS px. The initial 320 px run measured a 355 px page after opening Recorded events. Allowing the market-replay button below the table to wrap restored 320 px reflow. The frontend production build and the Windows rerun of 320 px accessibility and selected-time navigation passed after the CSS fix.

## v1.5 CI confirmation

The v1.5 baseline commit `59f3b0cb28451063772836c01624b03514a2a66b` passed Native Release, Native sanitizers, Ledger/API/replay, React production build/browser tests and Container health/same-origin UI. [Actions 50815691599](https://github.com/kang889/TradeStress/actions/runs/50815691599)

## v1.6 focused verification

On 24 December 2026, Windows Chromium used the FastAPI/Uvicorn application and the existing Release C++ executable. Node 25.2.1, npm 11.6.2, Vite 6.4.6 and Playwright 1.61.1 ran the following commands from `frontend`.

```powershell
npm.cmd run build
npm.cmd test -- tests/workflow.spec.ts tests/format.spec.ts tests/accessibility.spec.ts tests/personas.spec.ts tests/visual-v1_4.spec.ts
```

| Gate | Observed result |
|---|---|
| Build and browser | TypeScript/Vite production build passed. 33 Playwright checks passed in the scoped suite. The two feature tests first failed on the baseline for the missing actions. |
| Source and inputs | Both source links, the two dated futures prices and synthetic context checked out. The request submitted `inventory_shock`, 7,567 ticks and a 475-tick upward shock while keeping the six other chosen inputs. Repeating the same request yielded an identical comparison, including the tape and reconciled ledgers. Editing any of the four mapped fields cleared the active origin. Manual and Golden A requests kept their own inputs. |
| Same-checkpoint integrity | Both requests at the later 02:40 Golden A TWAP-style decision independently preserved the original run, two already filled CL, tape, prefix, deadline and reconciliation. Both alternatives added zero fills and tied the original at −$16,200 and 8,000 bbl residual. The browser table matched both API results and the selected detail reused the pairwise waterfall. |
| Error and stale state | An injected 503 left the successful row visible and required retrying only the failed policy. A held real response released after checkpoint change populated neither the new table nor a second request for the old checkpoint. A new run cleared the old replay. The helper exercises mismatches in ancestry, run identity, tape, deadline and exact prior fills. |
| Outcome and UI regressions | Golden A exercised worse alternatives. The seed-28 single-contract liquidity case exercised real zero fills, a tied TWAP branch, and the Liquidity-aware fill with no later checkpoint after target completion. Existing single-branch, evidence, timeline and zoom/seek checks passed. At 1440, 390 and 320 CSS px, the workbench had no page-level overflow and no serious/critical axe WCAG 2 A/AA violations in the tested states. Keyboard checks activated the preset and selected an alternative row. |
| Public baseline | A fresh Chromium profile on 24 December loaded the documented Render URL, ran Golden A and completed its verified single fork (both API requests returned 200). The public build lacked both v1.6 controls. First-visit v1.6 workflow, idle/cold start and GitHub CI after publication are pending. |

Existing CI still covers native, sanitizer, backend, frontend and Docker gates. The local v1.6 checks reused the compiled engine and the frozen benchmark/experiment evidence. The pilot has an answer key from two actual synthetic runs, with participation and results pending. [Pilot protocol](human-pilot.md#v16-facilitator-answer-key)

## Three-preset refinement verification

The production build passed, and eight selected Playwright tests passed in 14.2 seconds on 24 December 2026. Windows Chromium used the existing loopback FastAPI application and Release engine. Commands from `frontend`.

```powershell
npm.cmd run build
npm.cmd test -- tests/workflow.spec.ts tests/accessibility.spec.ts tests/format.spec.ts -g 'historical presets|configure converts dollar shocks'
```

| Focused check | Observed result |
|---|---|
| Exact mapping and accounting | Real requests contained the existing `inventory_shock` config with 7,567/up/475 for OPEC+, 10,782/down/754 for SPR and 7,480/down/347 for banking turmoil. Inventory, target, duration, seed, fee and basis matched the draft. All three sets of ledgers reconciled, the repeated OPEC+ request reproduced the comparison, and the seeded terminal marks differed from the later observations in the tested cases. |
| Draft and source evidence | Custom was selected by default. All four choices, all three manual scenario families, the dated daily USD/bbl prices and links were available. Custom preserved mapped values and cleared the source label. All four mapped fields were checked for invalidation. Unrelated edits preserved the ID, manual matching values stayed Custom and Golden A returned its original −$4,800 Immediate result with no historical label. |
| Completed run | Each completed result showed its own sources. The banking run carried its disclosure into Investigate and Replay. An injected 503 and a held real response released after a newer run left the correct completed-run identity in place. The helper rejected a preset ID whose mapped values did not match. |
| Readability | At 1440, 390 and 320 CSS px, keyboard arrows selected a radio, visible focus stayed on the selection, and Tab reached both source links. Position checks placed the evidence on the right at desktop width and between the selector and Run on mobile. Page reflow and axe WCAG 2 A/AA checks passed with zero serious or critical issues in the tested Configure states. |

The baseline test first failed because the four-option radio group was missing. Only directly affected checks were run for this refinement. The unchanged engine, backend and fork suites and the normal release workflow remain covered by CI. CI and public deployment have yet to verify this working tree. [Implementation spec](../BUILD.md#991-historically-informed-scenario-preset--configure-innovation-impact)
