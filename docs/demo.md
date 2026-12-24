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

**TradeStress** is a WTI hedge execution diagnosis and replay workbench for finance students, trainee commodity traders and trading developers. A correctly sized hedge can still leave inventory exposed when orders fill only partially. TradeStress ties each P&L contribution to recorded order and fill evidence, then lets users compare both other policies from the same verified decision. A source-linked OPEC+ preset takes its stress magnitude from two front-month WTI futures observations. The market and execution are synthetic.

The frozen experiment retained all 144 policy outcomes from 48 synthetic cases. Immediate filled the target in 12/48 cases, TWAP-style in 28/48, and Liquidity-aware in 48/48. Liquidity-aware still had lower marked P&L than TWAP-style in 25/48 cases and lower than Immediate in 22/48. The tests verify replay and accounting, and human pilot results are pending. [Experimental results and benchmark environment](results/README.md) · [v1.6 verification](testing.md#v16-focused-verification)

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

## v1.6 judge demo and submission

Use Golden A for the failure and replay. The figures below came from the local API and existing C++ engine. Mention the OPEC+ preset as a separate historically informed synthetic scenario. Timing is a rehearsal target. [Approved scope](../BUILD.md#99-approved-v16--competition-readiness-and-decision-comparison-p0) · [Devpost demo guidance](https://info.devpost.com/blog/how-to-present-a-successful-hackathon-demo)

| Approx. time | What to show |
|---|---|
| 0–10 s | Hook: a correctly sized commodity hedge can still fail to execute under thin liquidity. One sentence on the target users. |
| 10–25 s | Briefly show the OPEC+ preset ($75.67 and $80.42/bbl daily futures observations, +$4.75/bbl synthetic shock). Click **Run example** and point to Golden A's original 8/10 CL, −$4,800 net and 2,000 residual bbl. |
| 25–45 s | **Investigate Immediate**. The 02:05 book shows 8 CL at $79.90, so the 10-CL IOC had 2 CL expire. Show 2,000 bbl × −$2/bbl = −$4,000 from the incomplete hedge. |
| 45–65 s | Rewind to 02:05 and click **Compare all alternatives**. Point to verified common history and compare the original with TWAP-style (−$16,200, 2/10 CL, 8,000 bbl) and Liquidity-aware (−$18,100, 1/10 CL, 9,000 bbl). Inspect TWAP-style and show −$12,000 incomplete-hedge change + $600 execution-gap change = −$11,400 net change. |
| 65–85 s | Report the frozen 48-case completion counts (12/48 Immediate, 28/48 TWAP-style, 48/48 Liquidity-aware) and Liquidity-aware's lower marked P&L in 25/48 vs TWAP-style and 22/48 vs Immediate. Say the experiment used a synthetic market and the human pilot is pending unless actual results are available at recording. |
| 85–90 s | Explain value: diagnose execution failures and compare decisions on the same simulated tape. Explicit experimental/educational limitation. |

Submission checklist (owner, not achieved):
- [ ] Rehearse and record 60–90s with actual application outputs; capture useful screenshots (not a separate feature tour or analytics page).
- [ ] Use the Devpost draft, repo, verified v1.6 screenshots and frozen results. Include the public demo URL after v1.6 deploys and passes the first-visit check. [Public demo](https://tradestress.onrender.com/) · [Frozen results](results/README.md)
- [ ] From a different device/session, verify live first-time load, real compare and branch, idle/cold launch. If Render Free, spin-up after 15 min idle may take ~1 min ([Render docs](https://render.com/docs/free)). Record actual behavior; if verification is blocked, provide screenshots/video/repo as fallback; no claim of public availability not observed.
- [ ] Disclose significant pre-existing work using the commit history and identify the competition contributions, including the v1.6 preset and checkpoint comparison. Disclose Codex/Kiro assistance, data sources and third-party libraries. [Official rules](https://global-fintech-2026.devpost.com/rules) · [Third-party notices](../THIRD_PARTY_NOTICES.md)
- [ ] Submit before 26 Dec 2026 23:45 PST / 27 Dec 2026 15:45 SGT. The official schedule was rechecked on 24 Dec. [Official schedule](https://global-fintech-2026.devpost.com/details/dates)

The public site served the original Golden A and single-alternative replay in a fresh Chromium profile on 24 December. The v1.6 controls are in the verified local build. Public v1.6 verification and presenter rehearsal and recording are pending. [Verification](testing.md#v16-focused-verification)

Local v1.6 screenshots for the submission and as a fallback while hosting is pending. [OPEC+ source context](results/v1_6-opec-preset.png) · [Golden A, all three policies](results/v1_6-all-policy-replay.png)

## Approved three-preset refinement (pending)

Once implemented and verified, replace the single OPEC+ mention in the 10–25 s cue with a brief view of the compact Custom + three historical options. Show one selected event's earlier/later daily prices and source links, not all three in a feature tour. Use the existing Golden A failure and independent alternatives for the rest of the demo; do not imply the Golden A fixture used a historical preset. Keep the 90-second target; replace the OPEC+ screenshot only if a new verified screenshot is useful. Until verified, the documented initial v1.6 OPEC+ cue remains accurate. [Specification](../BUILD.md#991-historically-informed-scenario-preset--configure-innovation-impact) · [Provenance](../data/provenance/README.md)
