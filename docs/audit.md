# BUILD.md acceptance audit

Audit date: 19 December 2026. Scope: first prototype phases 0–6, with live participant testing excluded by the owner. **This is the historical prototype audit, not the acceptance audit for BUILD.md v1.2 or v1.3.** The workspace copy of BUILD.md begins with Section 1. Codex verified all ten relevant repository skills and the build followed the implementation contract in the available file.

| Contract requirement | Evidence |
| --- | --- |
| Config schema v1, bounded units, provenance | Strict independent Python and C++ validators, generated TypeScript interfaces, official CL contract units, and an isolated synthetic tape. No historical observations are imported. |
| Finite exchange and three policies | Release native run of 10 cases and 2,821 assertions. Covered price-time priority, sweep, partial priority, expiry, duplicate/invalid orders, cancellation, and 128 generated conservation trials. |
| Versioned deterministic external events and no look-ahead | Repeated runs and changed future-tape tests pass. A Linux container returned exactly the same comparison as the Windows executable for the checked liquidity crisis configuration. |
| Signed accounting and real evidence | 21 Python tests passed, including the C++ golden fixture at 8/10 filled and −$4,800 net, exact negative contributions, zero fills, a full ideal hedge, positive incompletion, fee/timing separation, evidence linking, and structured API failures. |
| Verified branch and no-intervention control | Verified parent and prefix digests, active queue state, cursor and scheduler, prior fills and deadlines. Native null intervention reproduces the original output. Alternate deltas reconcile and stale requests return 409. |
| React workflow and usability | Six Playwright Chromium tests passed using a fresh local Uvicorn server. Tested desktop and mobile flows, exact evidence, negative and positive outcomes, zero P&L, no bid, real rejected input and recovery, and changed-policy replay. Retained screenshots and improvements in [usability findings](results/usability.md). |
| Honest measured benchmark and financial experiments | Five Release throughput repetitions, 40,960 sampled native operations, and 144 policy outcomes over a frozen 48-case matrix. Documented hardware, instrumentation, clock resolution, aggregate timing, and raw evidence. [Results](results/README.md) |
| Reproducible setup, CI and image | Clean MSVC Release configure and build downloaded the pinned upstream sources. GCC 13.3 Debug passed ASan/UBSan under WSL2. Fresh `npm ci` and a production build passed. Multi-stage Docker built and served the UI and API, including a network-isolated demo. The GitHub Actions workflow is checked in and its remote execution awaits a push. |
| Ownership, presentation and impact evidence | MIT and third-party notices, actual demo script, synthetic disclosures and Devpost draft. A human pilot protocol and score sheet are prepared. No participant results, public deployment or submission are claimed. |

## Approved v1.3 UX revision — re-audit (19 December 2026)

Audited by Kiro against the v1.3 working tree on base `18da5ef` (frontend, tests and docs changed; uncommitted, pending owner review). Engine, Python ledger, API, schema and strategies are unchanged: `git diff 18da5ef -- engine backend` is empty and `export_schema.py --check` passes. Evidence is in [testing](testing.md) (v1.3 regression section) and [usability](results/usability.md) (v1.3 scripted walkthrough results).

| Requirement | Result | Evidence |
| --- | --- | --- |
| Four focused stages | Pass | Separate Configure/Compare/Investigate/Replay views from one App-owned state; `aria-current` asserted per stage; return keeps strategy, contribution, event, cursor, checkpoint and branch result (workflow and developer specs); screenshots at 1440 and 390 px |
| Configure and Compare | Pass | Exact USD→tick parsing that rejects extra precision and out-of-range values; scenario descriptions from the generator contract; example request body `{fixture: "golden_a"}` asserted; aligned completion bars; final-at-deadline vs selected-time panel, with pre- and post-order states asserted |
| Investigate | Pass, with a coverage gap | Six components on one absolute scale with Gain/Loss/No effect words; largest component default; cause → observed execution → impact; Golden A 10 → 8 → 2, −$4,000 and −$800; positive, planned-exposure, empty-book and no-evidence cases asserted. Price-bound and all-zero texts have no real-run case (none found in 768 generated comparisons) |
| Replay | Pass | Comparison and delta explanation before charts (DOM order asserted); Golden A −$12,000 + $600 = −$11,400 and +6,000 bbl; exact-sum check rendered from `attribution_deltas_cents`; pending/last-run labelling; 409 + retry; mixed-sign trade-off case; verification badge only when ancestry digests match the comparison |
| Regression and accessibility | Pass locally; CI pending | Native 10 cases / 2,821 assertions (MSVC Release and Linux ASan/UBSan), pytest 21/21, Playwright 16/16 with axe (0 serious/critical) and a keyboard path, offline Docker smoke. GitHub Actions has not run on this tree (needs a push) |
| Presentation and evidence | Pass for agent work; owner items pending | Baseline `d3f624d` vs v1.3 screenshots and measured layout table; README controls and demo script use actual labels and values; demo API latency measured (31 ms / 40 ms median). Presenter timing, video, human pilot and submission are owner-dependent |

Security (scoped, manual): the OpenAI security-best-practices skill is not installed, so its intent was applied as a checklist, not invoked. The frontend change adds no network endpoint, HTML injection (`dangerouslySetInnerHTML` is unused), storage or secret. All money and quantities still come from the server, which keeps validating every input; the client-side shock parser only blocks malformed text from being submitted. The one new dependency, `@axe-core/playwright` 4.14.1 (MPL-2.0), is test-only, listed in third-party notices and absent from the image; `npm audit` reports 0 vulnerabilities. Python dependencies did not change and pip-audit was not rerun.

## Additional checks and decisions

- At the maximum target of 1,000 contracts and one million physical barrels, all four duration presets ran and forked through the stateless API logic. The 5-minute liquidity crisis with seed 42 produced 5 Immediate fills, 95 TWAP-style fills and 229 liquidity-aware fills. Incompletion remains possible for every policy.
- The checked dependency sets returned zero known advisories from npm audit and pip-audit after patching. The API uses bounded request and result sizes, a fixed executable without shell interpretation, a process deadline, and a two-process concurrency cap. The image runs as an unprivileged user.
- CMake tracks the checked-in golden fixture as a configuration dependency so a fixture edit refreshes the embedded tape during a normal build.
- Windows verification used CMake 4.3.2, MSVC 19.50.35721, Python 3.13.7, Node.js 25.2.1 and npm 11.6.2. Docker compiled with GCC 12.2 and built the frontend with Node.js 22.16.0. UI automation used Playwright 1.61.1 with Chromium 149.
- Financial timing is tied to the model's recorded event path. Reported nanosecond timings characterize this machine and workload. See [model limitations](data-assumptions.md) and [benchmark limitations](results/README.md).
- The current Starlette test adapter emits one HTTPX deprecation warning. Tests pass on the pinned stack. The runtime image excludes HTTPX and pytest.

## Approved v1.4 visual refinement — pending acceptance

Baseline `639313be2982d583823996a545b02bb953cd2532`; no v1.4 implementation audited yet. Use BUILD.md §9.7 as the latest contract, retain §9.6 functional requirements and all earlier engine invariants.

| Gate | Evidence required | Status |
| --- | --- | --- |
| Investigate visual evidence | Real-case screenshots/assertions: target vs child, completion, exact units, pre-decision book, signed math, all categories and empty/positive cases | Pending |
| Replay outcome and waterfall | Exact six signed deltas, cumulative range including zero and total, accessible full table, comparisons, pending/verified identity and trade-offs | Pending |
| Contextual definitions | Accurate model semantics, CME/TT references, accessible disclosure, no new mode | Pending |
| Timeline layout | Actual diagnosis, start/deadline visible, fit/zoom/seek/resize and branch range checks with captures | Pending |
| Regression, accessibility and release | Existing tests plus new real-engine checks, focus/axe at 1440/390/320px, Docker and CI | Pending |
| Walkthrough and demo | Before/after screenshots and observed task friction; actual timed rehearsal and human pilot separately disclosed | Pending |

Baseline CI [50487537811](https://github.com/kang889/TradeStress/actions/runs/50487537811): Python 21 and browser 16 passed, container health/same-origin UI failed with curl exit 56. This is an unresolved release gate, not a verified cause or v1.4 result. Do not modify engine behavior to mask a UI issue.
