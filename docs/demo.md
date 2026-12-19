# 75-second judge demo — v1.3 baseline and approved v1.4 update

Status: the v1.3 views are implemented at `639313be2982d583823996a545b02bb953cd2532`. The following is the previously observed v1.3 demo; the v1.4 visual updates below remain pending. Every value and label below was observed in the running application and asserted by `frontend/tests/workflow.spec.ts`. The presenter's spoken timing has **not** been rehearsed or measured; that is owner-dependent. Measured application latency on the local Windows server (5 repetitions, median): example comparison 31 ms, TWAP-style fork 40 ms, so the app adds well under a second to the script.

1. **0–10 s — Problem.** “A commodity producer holds 10,000 barrels. Oil prices fall. A hedge sized correctly on paper can still fail to execute.” Introduce TradeStress as an execution diagnosis and replay laboratory for finance students and trainee commodity traders.
2. **10–18 s — Configure.** Show the one-sentence objective and the CL unit note (1 CL = 1,000 barrels). Click **Run example**; its description states it is the controlled synthetic Golden A test with fixed inputs (10,000 barrels, 10 CL, 5-minute window), not historical trading.
3. **18–30 s — Compare.** Above the charts: Immediate final results at deadline 05:00, net −$4,800.00, 8 / 10 CL · 80%, 2,000 bbl residual. The reconciliation line reads “Physical inventory −$20,000.00 + short futures +$15,200.00 = net −$4,800.00.” The table shows all three strategies on the same tape. Click **Investigate Immediate**, which sits before the chart.
4. **30–45 s — Investigate.** Incomplete hedge is selected as the largest component. Cause: 2 contracts of IOC remainder expired after the visible bids were exhausted. Observed execution: target 10 CL → executed 8 CL → unfilled 2 CL; the 02:05 child order requested 10 CL with 8 CL bid visible. The pre-decision book beside it shows 8 CL at $79.90. Impact: 2,000 unhedged target barrels × −$2.00/bbl = −$4,000.00. Click **Execution price gap**: 8 CL × 1,000 bbl × −$0.10/bbl = −$800.00. Raw event IDs and formulas stay in the details. “IOC remainder” is the cancelled order quantity, not futures contract expiry.
5. **45–65 s — Replay.** Click **Rewind & test another strategy**, choose TWAP-style, **Run alternative**. Before any chart: “TWAP-style produced $11,400.00 lower net marked P&L and 6,000 more residual barrels than the original Immediate run”; −$16,200.00 and 2 / 10 CL against −$4,800.00 and 8 / 10 CL. **Why the result changed**: incomplete hedge −$12,000.00 (larger loss) and execution price gap +$600.00 (smaller loss) sum to −$11,400.00, with the exact-sum check. The badge confirms the same tape and history to 02:05 were verified by the server; the post-fork order book can differ. A worse alternative is a valid result.
6. **65–75 s — Evidence.** Briefly show genuine C++ tests/benchmarks and recorded simulation matrix plus verified usability results if collected. Disclose synthetic market limitations and that human testing remains pending.

Before recording, rehearse with a timer and adjust within 60–90 s, then refresh the submission link. No inferred winning probability, synthetic user feedback or hardcoded demonstration. Current screenshots: [docs/results/redesign-v1_3/v1_3](results/redesign-v1_3/v1_3).

## Devpost draft

**TradeStress** is a professional WTI hedge execution diagnosis and counterfactual replay laboratory for finance students, trainee commodity traders and trading developers. A hedge sized correctly on paper can produce a different result after liquidity, child-order timing and actual prices are considered. TradeStress replays three execution policies on a common synthetic order tape, ties exact integer-cent hedge attribution to recorded engine events and lets a learner replace a policy from an earlier decision against the same market.

The judging evidence includes a reproducible local or Docker demo, real workflow screenshots, deterministic replay and accounting tests, and a frozen 48-case simulation matrix with 144 retained policy outcomes. Liquidity-aware completed every hedge in that matrix while showing lower marked P&L than Immediate in 22 cases and lower P&L than TWAP-style in 25 cases. These results describe the chosen synthetic model. [Experimental results](results/README.md)

Disclose significant pre-existing work accurately: the owner-authored specification and already implemented C++/Python/React prototype, tests and v1.2 frontend existed before the competition start. Identify only the meaningful contributions actually made for the competition in the submission (track dates/commits). OpenAI Codex and Kiro AI-assisted development/verification must be disclosed as applicable to actual work; the v1.3 frontend revision was implemented with Kiro. Third-party libraries retain their upstream terms. No real trades or historical depth records are used. [Third-party notices](../THIRD_PARTY_NOTICES.md)

The official schedule lists submissions closing on 26 December 2026 at 11:45 p.m. PST, or 27 December at 3:45 p.m. Singapore time. Owner submission and public repository or demo link decisions are pending. [Devpost schedule](https://global-fintech-2026.devpost.com/details/dates) · [Official rules](https://global-fintech-2026.devpost.com/rules)

## Portfolio descriptions

- C++ trading software. Built a C++20 price-time exchange with IOC sweeps, indexed cancels, deterministic event replay, and pre-decision policy forks. The matching workload measured 11.11 million operations per second at the median across five Release repetitions.
- Energy trading software. Implemented a WTI hedge ledger in signed integer cents, reconciled physical and short futures P&L to six evidence-linked components, and ran 144 policy outcomes against 48 paired synthetic markets.

## v1.4 planned demo cues — use only after verification

Keep the same Golden A case and 75-second approximate script; do not add a feature tour.

- **Investigate (30–45 s):** point to 10 target → 8 filled → 2 unfilled (80% bar); show the book at 02:05 (8 CL at $79.90) and the adjacent 2,000 bbl × −$2/bbl = −$4,000 worked impact. Show the optional IOC definition only if needed; raw records remain inspectable.
- **Replay (45–65 s):** show 80% original vs 20% alternative, −$11,400 net delta and +6,000 bbl residual. Point to the signed waterfall (−$12,000 then +$600 = −$11,400), then the verified shared history and fitted timeline if useful. Explain why the alternative was worse in this particular run, not that one policy always wins.
- **Evidence:** replace prior screenshot/demo references with verified v1.4 captures after implementation. Do not claim CI passed until the actual smoke gate succeeds; do not present scripted evaluations as human feedback. Rehearse and time after actual implementation.
