# 75-second judge demo — v1.3 baseline and v1.4 update

Status: the v1.3 views are implemented at `639313be2982d583823996a545b02bb953cd2532`; the v1.4 visual update is implemented in the uncommitted working tree (cues at the end). The following is the previously observed v1.3 demo. Every value and label below was observed in the running application and asserted by `frontend/tests/workflow.spec.ts`. The presenter's spoken timing has **not** been rehearsed or measured; that is owner-dependent. Measured application latency on the local Windows server (5 repetitions, median): example comparison 31 ms, TWAP-style fork 40 ms, so the app adds well under a second to the script.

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

## v1.4 demo cues — observed in the running v1.4 build (not yet rehearsed)

Keep the same Golden A case and 75-second approximate script; do not add a feature tour. Every value below is asserted by `frontend/tests/visual-v1_4.spec.ts` against the real engine. Spoken timing has not been rehearsed or measured.

- **Investigate (30–45 s):** Incomplete hedge, −$4,000.00. Point to the full-hedge bar (80% filled; "Full hedge: target 10 CL → executed 8 CL → unfilled 2 CL") and the separate child-order bar (02:05, requested 10 CL with 8 CL bid visible, 2 CL IOC remainder). The book beside it shows 8 CL at $79.90 at 02:05. Read the equation: 2 unfilled CL × 1,000 bbl/CL = 2,000 unhedged target barrels; 2,000 bbl × −$2.00/bbl ($78.00 deadline − $80.00 decision) = −$4,000.00. Click **Execution price gap**: one fill row 02:05, 8 CL, $80.00 → $79.90, −$0.10; 8 CL × 1,000 bbl × −$0.10/bbl = −$800.00. Open "What is IOC (immediate-or-cancel)?" only if asked.
- **Replay (45–65 s):** tiles read −$11,400.00 (lower for the alternative) and +6,000 bbl (more barrels exposed); completion 8 / 10 CL · 80% vs 2 / 10 CL · 20%. The waterfall runs incomplete hedge −$12,000.00 (larger loss), execution price gap +$600.00 (smaller loss), net change −$11,400.00, with "No change ($0.00): planned exposure, timing, fees, basis." The summary says the alternative is worse in this run and that one scenario is not a general ranking. Point to the verified same-tape badge; **Fit full timeline** is available if the window was resized.
- **Evidence:** v1.4 captures are in [docs/results/redesign-v1_4/v1_4](results/redesign-v1_4/v1_4). Do not claim CI passed until the smoke step succeeds on GitHub Actions; do not present scripted evaluations as human feedback. Rehearse and time before recording.

## v1.5 clarity cues

Keep the 60–90 s Golden A story. In Compare, show 00:00 start, 02:05 first decision and 05:00 deadline. Point to Immediate's partial fill in the execution timeline and the −$20,000 physical-only reference. In Investigate, connect the $80.0000 weighted arrival reference, $79.9000 actual sale and $78.00 deadline reference to the −$800 execution gap and +$15,200 short futures P&L. In Replay, keep the verified same-tape fork and waterfall as the focus. Use **Reset zoom** to show the full simulation. [Local verification](testing.md#v15-focused-regression)

## v1.6 competition submission plan — approved, pending implementation/recording

Use the existing Golden A known-answer demonstration or a real generated case showing the problem clearly; show the April 2023 OPEC+ historically informed preset briefly as context only if implemented, sourced and verified. Do not label Golden A as historical; the two daily futures observations are not actual intraday prices/depth. Test each screenshot and rehearse the final timing. No values for v1.6 branches may be assumed in advance. [Approved scope](../BUILD.md#99-approved-v16--competition-readiness-and-decision-comparison-p0) · [Devpost demo guidance](https://info.devpost.com/blog/how-to-present-a-successful-hackathon-demo).

| Approx. time | What to show |
|---|---|
| 0–10 s | Hook: a correctly sized commodity hedge can still fail to execute under thin liquidity. One sentence on the target users. |
| 10–25 s | Show the actual partial hedge, e.g. Golden A (8/10 CL, −$4,800 net, 2,000 residual bbl) from a real run; briefly point to the sourced historical-context option if ready. |
| 25–45 s | Investigate the material attribution, exact supporting order book/fill and worked dollars. |
| 45–65 s | Rewind to that decision, compare original and both alternatives (if verified); show preserved history/tape, signed P&L, completed CL, residual bbl. Select one branch to show the reconciled waterfall and actual trade-off; worse is valid. |
| 65–85 s | Frozen 48 cases / 144 outcomes: fully completed 12/48 Immediate, 28/48 TWAP-style, 48/48 Liquidity-aware; Liquidity-aware had lower marked P&L than TWAP-style in 25/48. These are synthetic experiments, not evidence of live performance. State actual pilot counts, outcomes and limits or clearly say pilot pending, and optionally cite real domain feedback only with consent. |
| 85–90 s | Explain value: diagnose execution failures and compare decisions on the same simulated tape. Explicit experimental/educational limitation. |

Submission checklist (owner, not achieved):
- [ ] Rehearse and record 60–90s with actual application outputs; capture useful screenshots (not a separate feature tour or analytics page).
- [ ] Concise Devpost problem → solution → differentiation → measured evidence → limitation. Link repo, [live demo](https://tradestress.onrender.com/), frozen [results](results/README.md), code/verification and actual user evidence when obtained.
- [ ] From a different device/session, verify live first-time load, real compare and branch, idle/cold launch. If Render Free, spin-up after 15 min idle may take ~1 min ([Render docs](https://render.com/docs/free)). Record actual behavior; if verification is blocked, provide screenshots/video/repo as fallback; no claim of public availability not observed.
- [ ] Disclose significant pre-existing v1.5 implementation, actual contest-specific contributions (match commit dates), Codex/Kiro AI assistance, datasets and third-party libraries/notices; no first-ever, real-world P&L or win claims. [Official rules](https://global-fintech-2026.devpost.com/rules).
- [ ] Verify submissions close 26 Dec 2026 23:45 PST / 27 Dec 2026 15:45 SGT and submit early. [Official schedule](https://global-fintech-2026.devpost.com/details/dates).

The latest verified v1.5 [CI run 50815691599](https://github.com/kang889/TradeStress/actions/runs/50815691599) passed all gates; prove v1.6 separately after implementation. Previous scripts above remain historical known-answer references, not completed v1.6 evidence.
