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

## Approved v1.2 follow-up — UI clarity (pending, 19 December 2026)

Owner approved the research-backed redesign in BUILD.md §9: one professional Configure → Compare → Investigate → Replay workflow, outcome-first financial summaries, drill-down evidence, side-by-side replay results, contextual definitions and accurate time/units. No separate modes, new strategies or engine rewrite. Prior test and benchmark results above describe the first prototype (commit `719d485`); they are not evidence that the v1.2 redesign is complete. Reopen Phases 4–6 only for the changes below.

- [ ] Phase 4: implement §9.2–9.5 in the existing React components; preserve API and financial semantics.
- [ ] Phase 5: execute §9.6. Capture baseline/new screenshots, real Playwright walkthroughs, accessibility and full regression results. Preserve all test requirements and previous measurements. Human pilot uses revised protocol; no fabricated participant feedback.
- [ ] Phase 6: re-audit v1.2, update README controls and user-facing screenshots/demo after implementation, retain synthetic disclosures and actual evidence. Human testing and submission remain owner-dependent.

Next action: review current code and reuse the existing skill stack (§0). Record changed files, skill use, tests actually executed and remaining blockers here. No implementation or fresh test run is claimed by this documentation revision.
