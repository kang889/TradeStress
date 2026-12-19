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


## Approved v1.3 — focused judge-facing workflow (19 December 2026, pending)

Owner approved BUILD.md v1.3 §9. Scope is presentation clarity, not a beginner mode. Latest implementation baseline is [d3f624d](https://github.com/kang889/TradeStress/commit/d3f624d3f7091247148bb4f6886fa2924d18e246). The documentation review found that Compare and Investigate still share a long scroll page, Investigate defaults to incomplete hedge and exposes formulas/IDs ahead of evidence, replay tables sit below charts with no upfront signed attribution delta explanation, changing alternative can leave an old result visible without a pending-state label, and returning remounts the original investigation. These findings came from source and committed screenshots, not a new application run. Preserve prior measurements and the three strategies, engine, API, ledger and original public schema.

- [ ] Phase 4: implement focused Configure / Compare / Investigate / Replay views, correct state/navigation, readable scenario/units and primary actions (§9.1–9.3).
- [ ] Phase 4: implement evidence-linked cause → observed execution → financial impact (§9.4), most material default, accurate event/book/checkpoint selection, expanded technical records on demand.
- [ ] Phase 4: implement original/alternate terminal comparison + reconciled signed change explanation ahead of charts (§9.5), stale/pending identity and return context.
- [ ] Phase 5: run and record all §9.6 gates and docs/testing.md, before/after screenshots vs d3f624d, baseline/new scripted tasks, accessibility, full regression; human pilot separate and owner-dependent.
- [ ] Phase 6: fresh audit, README controls, demo capture and disclosures, CI and release checks. Record exact tested commit and actual skill use; no unverified completion or win claims.

Next agent: start at Phase 4 v1.3; read BUILD.md §0 and §9–14 and relevant docs. Use existing ten repo skills; Graphify local CLI when supported (no MCP server requirement); Playwright real-browser workflow plus checked-in E2E suite. Do not restart Phases 0–3 or add dependencies/features. This commit changes Markdown only; no new code, test runs, or human results are claimed.
