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

## Approved v1.3 UX revision — pending re-audit

The owner approved the focused task workflow in [BUILD.md §9](../BUILD.md#9-website-ux-specification--approved-task-focused-presentation-revision-v13). Preserve the earlier audit and v1.2 reports in PROGRESS.md and results/usability.md as historical. The following checks are **pending** and require measured fresh evidence for the implemented v1.3 commit.

| New or reopened requirement | Required evidence |
| --- | --- |
| Four focused stages | Actual navigation, primary action, preserved policy/evidence/cursor/checkpoint on return; desktop and mobile screenshots |
| Configure and Compare | Real example/custom runs, exact dollar/tick input, scenario context, aligned metrics and completion bars, terminal vs selected-time state |
| Investigate | Signed all-six attribution reconciliation, material default, deterministic cause/observed event/impact, exact matched book and event (including Golden A), neutral/positive/no-evidence cases |
| Replay | Original vs alternate before charts, six signed deltas reconcile to net change; Golden A −12,000 + 600 = −11,400; preserved prefix, distinct pending/evaluated identity, correct return and retry |
| Regression and accessibility | Native, sanitizers, Python/schema, browser/E2E/axe, same-origin Docker/CI results and actual tested commit; no weaker assertions |
| Presentation and evidence | Baseline d3f624d vs revised screenshots/scripted tasks, measured timed demo, README, honest pre-existing work and AI disclosures; human pilot separate/pending until real consent/results |

Do not mark passed merely because the v1.2 agent reported green tests. Record actual commands, outputs, failures, limitations and fixes. No new tests or results are claimed in this documentation-only revision.

## Additional checks and decisions

- At the maximum target of 1,000 contracts and one million physical barrels, all four duration presets ran and forked through the stateless API logic. The 5-minute liquidity crisis with seed 42 produced 5 Immediate fills, 95 TWAP-style fills and 229 liquidity-aware fills. Incompletion remains possible for every policy.
- The checked dependency sets returned zero known advisories from npm audit and pip-audit after patching. The API uses bounded request and result sizes, a fixed executable without shell interpretation, a process deadline, and a two-process concurrency cap. The image runs as an unprivileged user.
- CMake tracks the checked-in golden fixture as a configuration dependency so a fixture edit refreshes the embedded tape during a normal build.
- Windows verification used CMake 4.3.2, MSVC 19.50.35721, Python 3.13.7, Node.js 25.2.1 and npm 11.6.2. Docker compiled with GCC 12.2 and built the frontend with Node.js 22.16.0. UI automation used Playwright 1.61.1 with Chromium 149.
- Financial timing is tied to the model's recorded event path. Reported nanosecond timings characterize this machine and workload. See [model limitations](data-assumptions.md) and [benchmark limitations](results/README.md).
- The current Starlette test adapter emits one HTTPX deprecation warning. Tests pass on the pinned stack. The runtime image excludes HTTPX and pytest.
