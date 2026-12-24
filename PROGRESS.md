# TradeStress progress

Human user testing is pending owner involvement and was excluded from implementation. The owner selected MIT for the original project code. The local BUILD.md begins at Section 1. The installed skill inventory was used for preparation.

## Phase 0

- Initial repository contained BUILD.md only. Its architecture, event ordering and signed financial formulas are the contract.
- Config and public trace/accounting schemas use Pydantic models with generated, checked-in TypeScript interfaces. Native CLI validation is separate.
- Golden A is a controlled engine input with independently specified ledger expectations. Public CME and EIA sources provide instrument units and release context. No historical observations were imported.
- Implementation conventions: v1 policy IDs are `immediate`, `twap`, `liquidity_aware`. For the crisis window use an inclusive end of `t0 + round((T-t0)/3)`, with halves rounded up. Reference floor is `max(1, 1-basis_ticks)`. Generated quotes below one tick are omitted.
- Schema and fixture gate: 12 pytest cases passed on Python 3.13.7. The generated TypeScript schema matched the Pydantic models.

## Project skills

Codex listed all ten skills under the repository scope. The copies in `.agents/skills/` retain upstream license files. Marketplace install paths that would add user-wide plugins were replaced with Codex's standalone repository skill discovery.

| Upstream | Version or source revision | Installed skills |
| --- | --- | --- |
| [UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Published CLI 2.15.0, bundled Codex templates | UI/UX Pro Max |
| [Ponytail](https://github.com/DietrichGebert/ponytail/tree/c01848810e995f356b91dfcf5d1d24fa8c5dda67) | c018488 | Ponytail |
| [Graphify](https://github.com/Graphify-Labs/graphify/tree/05849b4d4fca94a4cba8b70501346720246106ed) | 05849b4 | Graphify Codex skill and references |
| [Trail of Bits](https://github.com/trailofbits/skills/tree/c8b882174a4a67ef0ff56ea9eb1f02fd62e764e5) | c8b8821 | Modern C++, Property-Based Testing |
| [Superpowers](https://github.com/obra/superpowers/tree/522986dabe61efd8bee711a6ffe30df679cf6195) | 522986d | Test-Driven Development, Systematic Debugging, Verification Before Completion |
| [OpenAI Skills](https://github.com/openai/skills/tree/49f948faa9258a0c61caceaf225e179651397431) | 49f948f | Playwright |
| [Vercel Agent Skills](https://github.com/vercel-labs/agent-skills/tree/18e8440f8e9eebe072fe1617bf19af957e942a97) | 18e8440 | Vercel React Best Practices |

The UI/UX Pro Max catalog search returned local results. The Graphify installer required an unsandboxed retry for a Windows temporary directory error. Its staged hook and the optional plugin hooks were left inactive. The installed Graphify CLI is 0.9.97. Codex ignored optional out-of-scope icon metadata but discovered all skills. Use BUILD.md to resolve scope and toolchain conflicts.

## Phase 1

- MSVC 19.50.35721 Release build and CTest passed. Tests cover price/FIFO priority, partial fills, price-bounded and empty IOC, invalid/duplicate orders, cancellation, 128 seeded conservation trials, deterministic tape, scheduler rules and no look-ahead.
- Ran the native golden fixture. Immediate filled 8, expired 2, and recorded the resting price at 7,990 ticks. TWAP filled 2 and liquidity-aware filled 1 on the same fixture.
- Fixed a compilation failure caused by sorting through the JSON wrapper's bidirectional iterator. Sorting now uses the underlying array range.

## Phase 2

- Python subprocess boundary, typed comparison API, integer-cent valuation and exact evidence are implemented. Schema check and 14 pytest cases passed. The integrated fixture reconciled to −$4,800 with −$4,000 from incompletion and −$800 from the execution price gap.
- API and native process budgets are bounded. Configuration comes from the authoritative v1 schema and the controlled golden inputs come from one checked-in file.

## Phase 3

- Stateless fork verifies Python SHA-256 identities, loads the checked tape into the second native process and re-executes the original to the exact queue, cursor and pending scheduler state. The changed policy retains prior fills and original financial anchors.
- The full probe passed 16 Python cases at this gate. A later TWAP fork preserved prior fills, a null intervention reproduced the complete native output, and incorrect digests and checkpoint IDs returned HTTP 409.

## Phase 4

- Built same-origin setup, market replay with Lightweight Charts, signed diagnosis with clickable evidence, and a synchronized one-branch workspace.
- TypeScript and Vite production build passed. Playwright confirmed the actual golden workflow through a worse counterfactual and a generated mobile case. Playwright 1.52 hung in test discovery on the installed Node version. The pinned 1.61.1 release listed and executed the tests.

## Phase 5

- Ran Google Benchmark Release measurements, 40,960 per-operation samples, and all 48 frozen configurations over loopback HTTP. Retained all 144 policy outcomes and raw timing files in `docs/results`.
- Three Playwright persona walkthroughs exposed book context, chart marker and mobile comparison issues. The interface now shows the selected pre-decision evidence inline, independent fill and expiry markers, and stacked mobile policy metrics. Before and after screenshots and severity/reproduction details are recorded.
- Human pilot protocol, tasks and score sheet are in `docs/human-pilot.md`. There are no participant results.

## Phase 6

- Added the multi-stage Docker build, GitHub Actions workflow, reproducible setup and test instructions, demo script and third-party notices. The Devpost schedule and disclosure rules were rechecked against the official pages.
- Patched Vite, FastAPI/Starlette and pytest after dependency advisory checks. Fresh npm audit and pip-audit returned no known vulnerabilities in the checked dependency sets.
- Reviewed architecture dependencies with a local Graphify AST pass over 26 production code files. It reported 310 nodes and 838 edges. No semantic upload was used.
- Final gates passed: 10 native cases with 2,821 assertions, Linux ASan/UBSan CTest, generated schema sync, 21 Python cases, and six Playwright Chromium cases from a clean npm install. The latest frontend screenshots show the fixed cursor and depth evidence.
- Docker built and passed health, static assets, the TradingView notice, an exact Windows/Linux comparison, a real counterfactual fork, and a golden run with external networking disabled.
- Reviewed the [contract audit](docs/audit.md), including maximum-target smoke runs for all durations. Owner-dependent work is human recruitment and testing, public publishing choices, GitHub Actions execution after push, and Devpost submission.

## Historical v1.2 follow-up — UI clarity (19 December 2026; superseded by v1.3 below)

The following entries are preserved as the implementing agent's historical claims and local test reports for `d3f624d`. They are not v1.3 acceptance evidence.

Owner approved the research-backed redesign in BUILD.md §9: one professional Configure → Compare → Investigate → Replay workflow, outcome-first financial summaries, drill-down evidence, side-by-side replay results, contextual definitions and accurate time/units. No separate modes, new strategies or engine rewrite. Prior test and benchmark results above describe the first prototype (commit `719d485`); they are not evidence that the v1.2 redesign is complete. Reopen Phases 4–6 only for the changes below.

- [x] Phase 4: implement §9.2–9.5 in the existing React components; preserve API and financial semantics. (Done — see "v1.2 redesign implementation" below.)
- [ ] Phase 5: execute §9.6. Capture baseline/new screenshots, real Playwright walkthroughs, accessibility and full regression results. Preserve all test requirements and previous measurements. Human pilot uses revised protocol; no fabricated participant feedback.
- [ ] Phase 6: re-audit v1.2, update README controls and user-facing screenshots/demo after implementation, retain synthetic disclosures and actual evidence. Human testing and submission remain owner-dependent.

Next action: review current code and reuse the existing skill stack (§0). Record changed files, skill use, tests actually executed and remaining blockers here. No implementation or fresh test run is claimed by this documentation revision.

### v1.2 redesign implementation (December 2026)

Phase 4 §9 implemented in the existing React components; API, schema, Python ledger and C++ engine unchanged. The prior session had already converted the Configure shock input to USD/barrel (§9.2) and added `policyDescription`/`dollars`/`percent` helpers (uncommitted); this session completed §9.1 and §9.3–9.5.

Changed files (frontend only): `main.tsx` (four-stage Configure → Compare → Investigate → Replay breadcrumb), `Workspace.tsx` (renamed to "Compare execution strategies"; outcome summary sentence with physical/short-futures breakdown; "Hedge completed" metric now shows percent of intended hedge; comparison table "Final results at deadline" with one-line policy descriptions moved ahead of the timeline; added the "chart shows replay state, not final results" note), `Diagnosis.tsx` ("Investigate the result" heading, id retained for breadcrumb scroll), `Charts.tsx` (`role="img"` → `role="group"` to resolve a nested-interactive a11y violation from the TradingView attribution link), `format.ts`, `style.css` (`.outcome-line`, `.policy-note`). Tests: `workflow.spec.ts` and `personas.spec.ts` updated for the new labels and an added percent assertion; new `accessibility.spec.ts` (axe-core) and `redesign-capture.spec.ts`; `playwright.config.ts` pinned to one worker.

Verification actually executed this session:
- Frontend: `npm run build` (tsc + Vite) passes. `@playwright/test` 9/9 passing single-worker (6 functional + 1 axe + 2 capture).
- Accessibility: scoped axe-core WCAG 2.0 A/AA scan over all four stages — zero serious/critical violations after the chart role fix.
- Backend: `pytest` 21/21. Engine: `ctest -C Release` 1/1. Schema sync: `export_schema.py --check` exit 0 (TS matches Pydantic; no API change).
- Screenshots: baseline prototype (from the running Docker image, commit `719d485`) and redesign captured at 1440 px and 390 px; in `docs/results/redesign-v1_2/` and documented in `docs/results/usability.md` (labeled v1.2 section). Golden A numbers match BUILD.md §9.4/§9.5 exactly in the live UI.
- Graphify 0.9.97 `update .` rebuilt the graph (590 nodes, 1225 edges); `explain "Workspace"` confirms the redesigned view reaches only `format.ts` helpers and child UI components, with no edge to the Python ledger or C++ engine — the UI edits stayed in the presentation layer.

Skills applied (from `.agents/skills/`): UI/UX Pro Max (hierarchy, accessibility, chart role, mobile reflow checks), Vercel React Best Practices (reused existing component state and derived values; no new renders or effects), Ponytail (smallest in-place change; no new framework or scope), Superpowers Verification-before-completion (every claim above was run and read), Playwright (real-browser capture and axe scan), Graphify (change-impact). Modern C++ and Property-Based Testing not triggered (no C++ or matching/accounting change). The §0.2 OpenAI security-best-practices skill remains not installed (Phase 6-scoped).

Phase 4 §9.6 gate status:
- [x] Single workflow, four clear stage labels and action hierarchy; no duplicated mode or tutorial.
- [x] Configure shows purpose, CL units, target coverage, USD/tick shock and real validation; example and custom simulation both reachable.
- [x] Compare shows actual outcomes, residual exposure and completion percent ahead of the charts; terminal vs time-selected values distinguished.
- [x] Investigate links the six signed components to actual events and the pre-decision book; formulas, selection and navigation work.
- [x] Replay presents the verified comparison, contextual signed deltas, shared prefix/market and correct changed-selection identity; worse alternatives shown honestly.
- [x] Real API/engine across golden, generated positive/negative/zero/no-fill/under-hedge and alternate outcomes; reconciliation and branch/engine gates unchanged; 390 px and 1440 px, keyboard/focus, contrast and axe checks pass; no console errors.
- [x] Baseline-vs-redesign scripted Playwright walkthroughs with before/after screenshots and findings recorded in the labeled redesign section of `docs/results/usability.md` (not human feedback).
- [ ] Phase 6 re-audit of v1.2 gates, README controls and refreshed demo/screenshots — pending.

Pending (owner-dependent, not agent-executable): human pilot recruitment and participation (protocol ready in `docs/human-pilot.md`), public publishing choices, GitHub Actions execution after push, Phase 6 re-audit/demo refresh, and Devpost submission.

### Tool verification and baseline walkthrough (19 December 2026)

Skill availability (all ten §0.2 skills load from `.agents/skills/`). The §0.2 final-release OpenAI security-best-practices skill is not installed and not available in this environment; it is Phase 6-scoped.

Graphify: operational, CLI `graphify 0.9.97` at `~/.local/bin` (uv tool interpreter at `uv/tools/graphifyy`). Built the architecture graph from AST over 49 code files (semantic doc/image extraction skipped to avoid token cost; not needed for change-impact). Result: 474 nodes, 1026 edges, 23 communities in `graphify-out/`. God nodes match the contract: `ScenarioConfig`/`Model` (Pydantic), C++ `Config`/`OrderBook`/`Order`/`replay()`, React `Workspace()`, `make_branch()`. Change-impact for the §9 UI redesign: `graphify explain "Workspace()"`/`"Setup()"` show both are called only by `App()` (main.tsx) and depend only on presentation helpers (`format.ts`) and child UI components — no edge reaches the Python ledger or C++ engine, confirming §9 UI edits stay in the presentation layer.

Playwright: automated `@playwright/test` 1.61.1 suite still green (6/6). The browser skill CLI `@playwright/cli@1.61.1` does not exist on npm; latest `@playwright/cli` is `0.1.27`, run via `npx --package @playwright/cli@0.1.27 playwright-cli`. The bundled Chromium channel is not selectable by the CLI, so the walkthrough used `--browser msedge` (Edge installed on this Windows host). The skill's wrapper is a bash `.sh`, not usable directly on PowerShell.

Baseline browser walkthrough of the current prototype (commit `719d485`, unchanged) against the same-origin server at `http://127.0.0.1:8000`, screenshots in `output/playwright/01-configure..04-replay-branch.png`:
- Configure → golden fixture → Compare shows Net marked P&L −$4,800.00, Hedge completed 8 / 10 CL, residual 2,000 bbl.
- Investigate: Incomplete hedge −$4,000.00 with deterministic explanation and formula; contribution preselected.
- Replay: TWAP-style counterfactual reports "$11,400.00 lower" and "6,000 barrels higher" with "Shared prefix verified" — a correctly stated worse outcome (§9.5).
- Only console message is a `favicon.ico` 404 (no JS error); the automated `pageerror` check still passes.

Confirmed §9 gaps still open in the prototype (verified live, not just in source):
1. §9.2 — shock is shown/edited in ticks ("Shock size (ticks)" = 200), not USD/barrel with tick conversion.
2. §9.3 — Compare summary shows "8 / 10 CL" without the required percent of intended hedge.

No v1.2 React implementation was performed in this step; the working tree is unchanged except for the Graphify output and Playwright artifacts. Phase 4 §9 checkboxes remain unchecked.


## Approved v1.3 — focused judge-facing workflow (19 December 2026)

Owner approved BUILD.md v1.3 §9. Scope is presentation clarity, not a beginner mode. Baseline [d3f624d](https://github.com/kang889/TradeStress/commit/d3f624d3f7091247148bb4f6886fa2924d18e246). The owner's source/screenshot review found that Compare and Investigate shared one long page, Investigate defaulted to incomplete hedge and put formulas/IDs ahead of evidence, the replay table sat below the charts with no delta explanation, a changed alternative left the old result unlabelled, and returning remounted the investigation. All five were reproduced in the running v1.2 build before any change (`docs/results/redesign-v1_3/baseline-v1_2/`).

Implementation by Kiro on the working tree over `18da5ef`. **Not committed**: the owner asked to review before any commit or push.

- [x] Phase 4 (§9.1–9.3): four focused views selected from App-owned state; per-strategy focus (contribution, event, decision, checkpoint, cursor) and the replay (point, pending alternative, last result) survive navigation. Stage bar with `aria-current`, prominent next action per view. Configure: exact USD/bbl → tick parser that keeps typed text and rejects extra precision or range, scenario descriptions restating the generator contract, unit and window notes, **Run example** with its fixed Golden A inputs. Compare: final-at-deadline summary and physical/futures reconciliation, three-strategy table with completion bars, **Investigate {strategy}** before a secondary "Market replay at selected time" section whose state panel and book are pinned before or after the order decision.
- [x] Phase 4 (§9.4): six signed components on one absolute scale with Gain/Loss/No effect words; the largest selected by default; a deterministic cause → observed execution → monetary impact finding built from the ledger's formula inputs and trace (`format.ts finding()`), beside the exact pre-decision book; honest empty states; event selection never moves the fork to an unrelated checkpoint; events and calculations in two details elements.
- [x] Phase 4 (§9.5): aligned original/alternative/change table (net P&L, contracts, residual barrels, fill events), a sign-aware summary that names trade-offs, "Why the result changed" from `attribution_deltas_cents` with an exact-sum check, then the six-row delta table, then synchronized charts. Pending choice labelled "(last run)" with stale panels; error with retry; verified badge only when ancestry digests match.
- [x] Phase 5: §9.6 gates run. Baseline vs v1.3 scripted walkthroughs (judge, commodity trader, trading developer, finance learner), measured layout positions, findings/fixes/reruns in `docs/results/usability.md`; screenshots in `docs/results/redesign-v1_3/`. Human pilot not run.
- [x] Phase 6 (agent part): audit, README controls, demo script with actual labels/values and measured app latency, third-party notice for the test-only axe dependency. GitHub Actions, presenter timing/video, publishing and Devpost submission are owner-dependent.

Changed files: `frontend/src/{main,Setup,Workspace,Diagnosis,Branch,Charts,OrderBook}.tsx`, `format.ts`, `style.css`; `frontend/tests/{workflow,personas,accessibility,redesign-capture}.spec.ts`; `README.md`, `THIRD_PARTY_NOTICES.md`, `docs/{audit,demo,testing}.md`, `docs/results/usability.md`, this file. No engine, backend, schema, strategy or dependency change (`git diff 18da5ef -- engine backend` is empty).

Verification actually executed on this tree:

| Gate | Command | Result |
| --- | --- | --- |
| Native (Windows) | `cmake --build build/engine --config Release`, `ctest -C Release`, `tradestress_tests.exe` | 1/1; 10 cases, 2,821 assertions |
| Native sanitizers | Debug ASan/UBSan build in `debian:bookworm-slim` (command in docs/testing.md) | 10 cases, 2,821 assertions |
| Schema | `python export_schema.py --check` | exit 0 |
| Python | `python -m pytest -p no:cacheprovider` | 21 passed |
| Frontend build | `npm run build` (tsc + Vite) | pass |
| Browser | `npx playwright test` (one worker) | 16/16 in 19.9 s |
| Accessibility | axe WCAG 2 A/AA on all four views incl. pending state, 1440 and 390 px; keyboard-only path | 0 serious/critical |
| Dependencies | `npm audit` | 0 vulnerabilities |
| Release | `docker build -t tradestress .`, offline `--network none` smoke | v1.3 bundle served; Golden A −480,000 cents; fork deltas −1,200,000 + 60,000 = −1,140,000 |
| Architecture | `graphify update .` then `graphify explain` on `App()`, `Diagnosis()`, `Branch()`, `finding()` | 627 nodes, 1,317 edges; new edges stay within frontend components, `format.ts` helpers and the existing API client |

Usability problems found and fixed during the walkthroughs (details in usability.md): diagnosis below the chart with no action (High); no delta explanation before charts (High); stale branch result unlabelled (High); a false "bids exhausted" cause when the book was empty (High, found in the first v1.3 draft); post-fill empty book shown at the decision second (Medium); stale-panel opacity failing contrast and a non-focusable scrolling table on mobile (axe); finding below the list on mobile and sticky touch hover (Medium); misaligned Investigate panels; "Expiry" marker ambiguity (Low).

Skills used (from `.agents/skills/`, versions as recorded above): **UI/UX Pro Max** — hierarchy, colour-not-only (sign words), focus, touch hover, mobile reflow and table checks; **Vercel React Best Practices** — shared state lifted to the parent, derived values in render, no new effects beyond playback; **Ponytail** — in-place refactor of existing components, no new framework or chart library; **Playwright** — real-browser captures, layout measurements and the checked-in suite (the skill's bash wrapper is not usable on PowerShell, so `@playwright/test` was driven directly); **Superpowers verification-before-completion and systematic-debugging** — every claim above was rerun and read, failures traced to cause (e.g. the empty-book misattribution, axe failures); **Graphify** local CLI — impact check. **Modern C++** and **Property-Based Testing** were not triggered (no native, matching or accounting change); the native and sanitizer gates were rerun unchanged. The §0.2 OpenAI security-best-practices skill is not installed; its checklist was applied manually (see docs/audit.md).

Known limits: no real-run case for a price-bound IOC expiry or an all-zero attribution (none in 768 generated comparisons); those finding texts are reviewed but untested in the browser. The local Playwright suite needs one worker. Presenter timing was not measured.

Pending (owner): review and commit; GitHub Actions run after push; human pilot with real consenting participants (`docs/human-pilot.md`); demo rehearsal, recording and submission.

## Pending replay table accessibility

- The [GitHub Actions run 50479358952](https://github.com/kang889/TradeStress/actions/runs/50479358952) reported 15/16 passing with axe `scrollable-region-focusable` on the mobile deadline comparison. Local Linux Chromium fit the table at 390 px. At 320 px the deadline table measured 308 px inside a 265 px scroll region, and axe flagged both replay table wrappers.
- Gave the deadline and P&L contribution wrappers distinct accessible names, a keyboard tab stop, and the existing visible focus outline. Added mobile Tab assertions to the existing test while retaining the axe scan and page-width assertion.
- Verified on Ubuntu 24.04 Playwright Chromium 149. The production build passed, all 3 accessibility tests passed in 8.1 s, and the full suite passed 16/16 in 19.1 s. A separate 320 px probe found zero scroll-region violations, verified Arrow Right scrolled the focused deadline table, and verified forward and reverse Tab navigation with no page-level horizontal overflow.
- Trading engine and API source were outside this change. GitHub Actions execution of the fix awaits a push.

## Approved v1.4 — visual diagnosis/replay and contextual learning (19 December 2026)

Current implementation baseline: `639313be2982d583823996a545b02bb953cd2532`. Owner approved BUILD.md §9.7, a focused refinement of the existing v1.3 workbench, not a new build. **All v1.4 implementation and verification tasks are pending.** Latest baseline [GitHub Actions run 50487537811](https://github.com/kang889/TradeStress/actions/runs/50487537811) passed 16/16 Playwright (20.4 s) and 21 Python tests but failed the Container health and same-origin UI step (curl exit 56 / connection reset). The image built; root cause of the smoke failure is not confirmed. Keep this separate from the earlier mobile axe failure; do not report green CI. Diagnose with readiness/logs and retain the real smoke gate.

- [ ] Phase 4: relevant skill preflight (§0); inspect actual baseline and screenshot/chart range. Improve Investigate's quantity visualization and worked monetary impact; retain evidence, exact inputs and all six components.
- [ ] Phase 4: aligned replay headline, completion bars and exact signed contribution waterfall; full comparison details, pending/verified branch identity and state. Add optional contextual finance definitions; no new UX mode.
- [ ] Phase 4: troubleshoot chart layout and add Fit full timeline without resetting deliberate zoom on seek.
- [ ] Phase 5: preserve existing tests; extend for numerical/visual correctness, edge cases, chart bounds, accessibility at 1440/390/320px, real-engine walkthroughs and screenshot evidence. Run native/Python/frontend/Playwright, Docker smoke and actual CI; resolve or report existing smoke failure.
- [ ] Phase 6: update acceptance audit, user docs, demo and recorded results; document actual skill usage, commit and limits. Human pilot and judge rehearsal still pending owner participation.

No engine, accounting, strategy, data/schema or architectural expansion is authorized. Preserve historical results above. Do not mark tasks complete until corresponding evidence is recorded.

### v1.4 implementation and verification (19 December 2026, Kiro)

Implemented on the working tree over `53497e5` (UI base `639313b`). **Not committed or pushed**, pending owner review. `git diff -- engine backend data` is empty; no dependency added or upgraded.

- [x] Phase 4 §9.7.1 Investigate: caption-first proportional bars for the full hedge and, separately, the selected child order (filled vs IOC remainder); inventory-vs-target bar for planned exposure; per-fill price rows (decision/arrival mark, arrival mark/fill price, $/bbl change) for timing and execution gap; worked equations for every component (`finding().impact` is now a list of equation lines). Book stays beside the finding; rewind below; raw events and inputs unchanged.
- [x] Phase 4 §9.7.2 Replay: net-P&L and exposure delta tiles; teal/purple completion bars with exact X / N CL and percent; "worse/better in this run … not a general ranking" sentence; HTML/CSS signed waterfall from `attribution_deltas_cents` (`waterfall()` in format.ts) with running totals, zero line, $0 summary, explicit reconciliation failure; six-row table moved into a disclosure.
- [x] Phase 4 §9.7.3: seven `details` definitions (`glossary` in format.ts, `Terms.tsx`) on Compare, Investigate and Replay, each linked to CME, IBKR, TT or CFA sources.
- [x] Phase 4 §9.7.4: diagnosed (first render fits; any width change after `fitContent()` leaves −25.54 blank bars at 1600 px or crops to 03:55–05:00 at 320 px). Fix: `lockVisibleTimeRangeOnResize: true` (5.0.8 API) and a **Fit full timeline** button; visible range shown as text; logical range exposed as `data-logical-*` for tests.
- [x] Phase 5: CI smoke reproduced locally (curl 52 on 3/3 starts; CI saw 56): Docker's port proxy resets connections until Uvicorn listens and `--retry-connrefused` does not retry resets. `ci.yml` now uses `--retry 30 --retry-delay 1 --retry-all-errors` and prints container logs on exit; 3/3 pass locally. Remote run pending a push.
- [x] Phase 5 tests: new `visual-v1_4.spec.ts` (5) and `format.spec.ts` (4 helper tests with supplied values); axe now also runs at 320 px and with definitions/disclosure open. Two assertions changed with the UI, neither weakened: the one-line incomplete-hedge sentence became the two-line equation, and the mobile Tab check opens the six-row disclosure first. Red/green confirmed for the timeline lock and the 390 px table wrap.
- [x] Phase 6 (agent part): audit, README, demo cues, testing, usability, human-pilot condition note and BUILD.md §9.7 status line updated.

| Gate | Command | Result |
| --- | --- | --- |
| Native | `cmake --build build/engine --config Release`; `ctest -C Release`; `tradestress_tests.exe` | 1/1; 10 cases, 2,821 assertions |
| Native sanitizers | Debian ASan/UBSan (docs/testing.md), GCC 12.2, repeated 6× | 4/6 runs: 10 cases, 2,821 assertions, empty stderr. 2/6 runs hung at start in ASan's repeated `DEADLYSIGNAL` loop (timeout 124) before any test output. The WSL2 kernel 6.6.87 here has `vm.mmap_rnd_bits=32`, a known ASan incompatibility ([google/sanitizers#1614](https://github.com/google/sanitizers/issues/1614)); the fix is a host `sysctl vm.mmap_rnd_bits=28`, not applied. No sanitizer report from project code in any run; engine source unchanged. The baseline CI run passed its sanitizer step. |
| Schema / Python | `export_schema.py --check`; `pytest -p no:cacheprovider` | exit 0; 21 passed |
| Frontend | `npm run build`; `npm audit` | pass; 0 vulnerabilities |
| Browser | `npx playwright test` | 26/26 (35.1 s) |
| Release | `docker build`; revised smoke ×3; `--network none` Golden A + TWAP fork | 3/3; −480,000 cents; −1,200,000 + 60,000 = −1,140,000, +6,000 bbl |
| Architecture | `graphify update .`; `graphify explain` on `Terms`, `Branch.tsx::Waterfall()` | 661 nodes, 1,330 edges; new nodes link only to Branch/Diagnosis/Workspace and format.ts helpers |

Skills actually used (from `.agents/skills/`): **UI/UX Pro Max** — quick-reference checks for colour-not-only (sign words, hatched unfilled segment), chart legends/direct labels, data-table alternatives, focus and 320/390 px reflow; the CLI search was not run. **Vercel React Best Practices** — derived values in render, no new effects beyond the chart's own subscriptions, no inline component definitions, no new state in App. **Ponytail** — in-place edits, one new 19-line file to avoid an import cycle, no library added. **Graphify** 0.9.97 CLI — `explain` for blast radius; it lacks the `callers`/`importers` commands the skill documents, so `explain` was used instead. **Playwright** — `@playwright/test` driven directly; the skill's bash wrapper and `playwright-cli` were not used on PowerShell. **Superpowers systematic-debugging / verification-before-completion** — chart and CI failures reproduced and root-caused before fixing, red/green checks, every gate above rerun fresh. Modern C++ and Property-Based Testing not triggered (no native or accounting change).

Remaining: GitHub Actions confirmation of the smoke fix; local Docker sanitizer runs are intermittent on this host (above) until `vm.mmap_rnd_bits` is lowered; owner review/commit; human pilot (`docs/human-pilot.md`) and timed demo rehearsal; Lightweight Charts clips the first/last time-axis labels at the fitted edges (cosmetic, not fixed).

## Approved v1.5 — focused relationship/readability improvements (21 December 2026)

All five §9.8 changes are in the review working tree. Compare and Replay show start, first decision, deadline and the trading period. Compare adds the per-strategy trace timeline with keyboard-accessible exact records, plus the verified physical-only outcome. Investigate links four prices to signed timing, execution and reconciled P&L. Compare and Replay expose Reset zoom and elapsed chart ranges. Replay labels the evaluated lines and shows numerical values at the selected time.

The TypeScript/Vite build and 18 selected Playwright checks passed across the focused Windows runs. Golden A and the 150,000 bbl / 150 CL seed 42 crisis matched the financial oracles. The Linux Chromium follow-up passed seven focused checks across the initial run and rerun. It exposed a 320 px overflow in Investigate that the replay button now avoids by wrapping. Keyboard, axe and page reflow were verified at 1440, 390 and 320 CSS px on both platforms. [Commands and results](docs/testing.md#v15-focused-regression)

Used the repo-installed skills listed above. Ponytail guided in-place reuse, UI/UX Pro Max guided labels and reflow, and Vercel React Best Practices guided deriving values from the existing response and keeping chart zoom state on seek. Playwright used the repository runner. Superpowers guided the failing baseline assertion, diagnosis of failed checks and final verification. Source and caller inspection covered this frontend-only change, so the local Graphify index was not rebuilt.

Owner review, v1.5 CI, human pilot and judge rehearsal are pending. The last recorded CI pass is for the [v1.4 baseline](https://github.com/kang889/TradeStress/actions/runs/50500927396).

## Approved v1.6 — competition readiness (24 December 2026, SGT)

Pulled `origin/main` with a fast-forward-only pull. It was already at `fb78534`, the approval commit above the green v1.5 baseline `59f3b0c`. The v1.6 work is in the local working tree. [v1.5 CI](https://github.com/kang889/TradeStress/actions/runs/50815691599)

- **Phase 4, §9.9.1.** Configure maps the OPEC+ option into the existing shock inputs and stores source context with the draft and completed request separately. The exact preset label clears when a mapped input is edited. Two attributed daily futures observations are shown independently of synthetic execution and the Golden A fixture. [Data provenance](data/provenance/README.md)
- **Phase 4, §9.9.2.** Replay keeps verified responses by original result digest, tape, checkpoint ID/time, prefix digest and alternative policy. One workflow handles both single and sequential all-policy requests. The UI accepts a response only after matching the selected lineage and actual prior fills. Checkpoint changes invalidate the comparison and leaving Replay aborts in-flight requests. Verified partial results remain available with a targeted retry, and row selection reuses the existing pairwise waterfall and chart.
- **Phase 5.** TypeScript/Vite production build and 33 focused Playwright checks passed on the final working tree. Windows Chromium verified behavior and keyboard/reflow at 1440, 390 and 320 CSS px, with zero serious/critical axe WCAG 2 A/AA violations in the tested states. Both alternatives at Golden A's 02:40 checkpoint preserved two filled contracts and reconciled exactly. The existing Release engine served the tests. Full CI stays in place after publication. [Commands and outcomes](docs/testing.md#v16-focused-verification)
- **Phase 6.** Prepared a two-case facilitator answer key from actual API runs, a timed demo outline, a Devpost draft using the frozen 48-case results, and two locally captured workflow images. The Devpost schedule confirms 27 December 2026 at 15:45 SGT. [Pilot protocol](docs/human-pilot.md#v16-facilitator-answer-key) · [Demo and evidence](docs/demo.md#v16-judge-demo-and-submission) · [Official schedule](https://global-fintech-2026.devpost.com/details/dates)

| Skill | Availability and applied workflow |
| --- | --- |
| Ponytail (`c018488`), React Best Practices (`18e8440`) | Repo-installed. Phase 4 reused state in App, the existing typed client, financial presentation and pairwise detail. The feature diff stays in the frontend. |
| Graphify (skill `05849b4`, CLI 0.9.97) | Repo-installed plus local CLI. Mapped Setup/Branch and verified callers in source. Phase 5 refreshed the local AST graph with `graphify update . --no-cluster` (709 nodes, 1,526 edges). |
| UI/UX Pro Max (2.15.0) and Playwright (`49f948f`) | Repo-installed. Phases 4–5 reused the workbench hierarchy and built-in table semantics and verified the expanded source disclosure and comparison rows with the pinned Playwright 1.61.1 runner. Phase 6 used Playwright for two captures and a fresh-profile deployment probe. |
| Superpowers (`522986d`) | Repo-installed. Phase 4 saw both feature baseline tests fail at the missing controls and then pass. Systematic debugging traced sandbox build startup to the esbuild child process and verified by rerunning the same command with process access. Verification-before-completion used the final build and focused test rerun. |
| Trail of Bits Property-Based Testing (`c8b8821`) | Repo-installed. Phase 5 exercised lineage-field mutations in a pure helper and asserted same-prefix and reconciliation invariants across both genuine branches, without a new testing dependency. Modern C++ was available at the same revision. This frontend change required no C++ edits or new native build. |
| OpenAI Security Best Practices (published upstream, installed version unavailable) | Phase 6 used its published React/TypeScript and FastAPI references for a scoped review of rendering, fixed sources, request validation, process/output limits and concurrency. Recorded as a manual review using upstream guidance. |

**Owner-dependent.** The Render baseline passed Golden A and a single verified fork from a fresh browser. Release v1.6 and verify its first visit and cold start after CI, recruit and run the exploratory pilot, rehearse and record the demo, confirm contribution disclosures and submit. Human results and public v1.6 verification remain pending.

## Approved refinement — three historical presets (24 December 2026, SGT)

Fast-forwarded clean `main` from `9dfb771` to `b0453a2`. Implemented and locally verified the three-preset refinement in that approval commit.

- Configure uses native radios for Custom (default), OPEC+ (+$4.75/bbl), US oil reserve release (−$7.54/bbl) and banking sector turmoil (−$3.47/bbl). The shared registry supplies the exact request fields and sourced price evidence. Evidence sits to the right on desktop and follows the selector on mobile. The DOE URL in the approval returned HTTP 404. The same official 31 March 2022 statement was verified at its current URL (HTTP 200) and the references now point there. [Source record](data/provenance/README.md#v16-historical-presets)
- App captures the preset ID at submission, checks the returned config and associates it with the successful run. Choosing Custom, changing a mapped field, running Golden A, and failed or superseded requests were checked through the UI. The existing checkpoint comparison still supplies Replay's original context.
- The production build and eight focused checks passed (14.2 seconds for the checks) using the existing FastAPI application and Release engine. Only the preset, input, lineage and 1440/390/320 px accessibility checks ran locally. CI and public deployment verification remain pending for this refinement. [Exact commands and results](docs/testing.md#three-preset-refinement-verification)

Applied the repo-installed §0 skills at the versions recorded above. Phase 4 used Ponytail and React Best Practices for shared metadata and request-bound state, UI/UX Pro Max for the native controls and evidence order, and Superpowers test-driven development for the failing baseline selector assertion. Phase 5 used the Playwright 1.61.1 runner and Superpowers verification for the focused checks. Graphify 0.9.97 mapped the existing callers and refreshed the local AST graph (722 nodes, 1,557 edges).
