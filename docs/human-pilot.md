# Human pilot protocol

Status: pending owner recruitment and consent. Human feedback and task measurements have not been collected.

## Participants and setup

Recruit 8–12 consenting participants across junior trading, trading software, and finance learning. Use IDs such as P01. Store the score sheet separate from contact details. Do not ask for accounts, employer records, or personal financial data. Tell participants the market is synthetic and participation can stop at any time. Ask separately before making any recording.

Run two distinct 5-minute synthetic cases locally. Case A uses inventory shock, seed 42, 150,000 barrels and a 100-contract target. Case B uses liquidity crisis, seed 28, 3,000 barrels and a 1-contract target. A facilitator can pre-generate the runs, record the actual result and relevant IDs on the private score sheet, and verify the scenarios open successfully before each session. Cases have different mechanisms and signs. Counterbalance both case assignment and presentation order so each scenario appears in each interface condition across participants.

For the v1.3 clarity evaluation, the primary baseline is the latest runnable v1.2 UI (commit d3f624d3f7091247148bb4f6886fa2924d18e246), and the comparison condition is the revised task-focused UI. Preserve the first prototype 719d4850c906c1e11bb251c58c5213e6a548fae3 and its captures as historical context, not the primary baseline. Both use the identical engine, ledger and scenario configuration; pre-generate the expected answers privately. Preserve the original prototype screenshots and use a runnable baseline where feasible. If not feasible, report a single-condition exploratory pilot, not an invented before/after comparison. A separate study against raw summary/order records can be run later to isolate evidence/replay functionality; do not pool the conditions. Use identical non-leading task prompts, comparable distinct cases and time limits. Do not reveal expected mechanisms or sign.

## Participant task card

1. In your own words, what is the simulated objective? State the intended hedge and how much actually executed, with units and residual barrels.
2. Explain the main reason for the selected outcome, distinguishing physical inventory P&L from execution contributions where relevant.
3. Find a recorded event/book value supporting the explanation, and note when it occurred.
4. Try a different strategy at a decision point. Explain what stayed fixed, what changed, the trade-off between signed net P&L and remaining exposure, and why the outcome changed using actual signed contribution differences or relevant supporting records.

After the scored tasks, ask which wording or interaction was confusing and confidence from 1 to 5.

Ask participants to think aloud. Start the timer after reading each prompt and stop it when they state an answer, request to move on, or reach two minutes. Record help separately. Keep task order the same within each condition. Facilitator records independent completion separately from assisted or incomplete attempts. Use the same prompts without telling participants which buttons to click. Do not coach participants toward a favorable branch.

## Scoring and feedback sheet

| Field | Record |
| --- | --- |
| Participant ID, learner/developer/trader experience | |
| Case, interface condition and presentation order | |
| Task 1 correct objective, target/fills/exposure and units; seconds; help | |
| Task 2 supported cause and correct P&L interpretation; seconds; help | |
| Task 3 valid event/book evidence and timestamp; seconds; help | |
| Task 4 correct preserved history, policy change, signed P&L/exposure interpretation and supported explanation of the difference; seconds; help | |
| Confidence 1–5, confusing wording and observed navigation errors | |
| Whether the participant completed both conditions | |

Award one point per task when all its criteria are met. A correct mechanism may be incomplete hedge, execution gap, timing, intended residual exposure, or another component supported by the run. Score evidence against actual recorded IDs and quantities. For Task 4, predefine accepted material delta components for each real branch response, require correct sign and mechanism or an accurate observed difference where no causal inference is supported; do not require a specific policy or improvement. Accept valid explanations when net P&L is higher and remaining exposure is also higher. Exploratory target: at least 80% independently correct scored task completions in the redesigned condition; report each task's numerator/denominator and whether it was assisted. For example, 10 participants yield 40 task attempts if all complete all 4; missing attempts and withdrawals must be recorded rather than discarded silently. No claim of statistical significance or achieved improvement without measurements. Report baseline and new accuracy, medians, errors/help, qualitative confusion and limitations separately. Scripted Playwright evaluations are not human responses. [GOV.UK usability benchmarking](https://www.gov.uk/service-manual/measuring-success/usability-benchmarking-a-website-or-whole-service) · [NN/g usability measurement context](https://www.nngroup.com/articles/usability-101-introduction-to-usability/)


## v1.3 presentation check (separate, unscored)

After the timed tasks, ask participants what distinguishes the tool from an ordinary result-only backtester. Record their responses and navigation friction (including whether they found the evidence and replay actions without prompts); do not pool this with the four scored tasks. The 80% independent success target is predeclared, not an achieved result. If the target is missed, prioritize observed causes and rerun with transparently reported conditions. Recruit actual likely users and optionally a judge-like developer/finance reviewer; do not present them as official judges.

## v1.4 comparison condition and optional learning check

For the current refinement, compare the v1.3 baseline `639313be2982d583823996a545b02bb953cd2532` with the implemented v1.4 interface (uncommitted working tree on 19 December 2026; use the commit the owner creates after review), using the same four scored tasks, equivalent counterbalanced distinct cases and actual matching engine/ledger results. Do not pool earlier v1.2/v1.3 comparisons with this condition. No human data has been collected. After the timed tasks, optionally ask participants to explain IOC remainder versus hedge incompletion, how to read the signed delta waterfall, and how basis risk differs from the model's constant-basis assumption. Record whether they independently find contextual explanations and whether they transfer the concept to a different case; keep these separate from the predefined four-task score. Do not teach the answers before the scored tasks.

## v1.6 practical-impact pilot — approved 24 December, recruitment/results pending

The current priority is an exploratory 8–12 participant study (finance students, trainee traders or developers; try to include at least one market-familiar participant). Seek a short separate domain review from a finance educator/trading practitioner if feasible, record actual consent and comments, not endorsements. Recruit immediately; no fabricated users or AI walkthroughs counted as humans.

**Primary comparison:** conventional result-only summary with the same underlying raw records provided separately vs. evidence-linked TradeStress. Use the actual result table/export and recorded orders/ledger inputs as baseline materials (no new web mode). Both conditions must have access to the necessary underlying information and comparable instructions; disclose that the branch workflow versus raw records is a workflow comparison. Pre-generate two equivalent but distinct actual synthetic cases and answer rubrics with matched task complexity, counterbalance case/interface order and avoid answer leakage. Keep baseline and v1.6 data separate from prior UI-revision study conditions. If a valid comparison cannot be set up, report a single-condition pilot only. Do not infer comprehension improvement from satisfaction alone.

Use the four tasks and score sheet above: interpret the hedge/outcome with units, identify the supported cause and financial contribution, locate exact evidence, explain the counterfactual trade-off/what stayed constant. Baseline task 4 may use the same actual alternative outcomes and raw records provided for interpretation; in TradeStress the participant accesses them via replay. If any task does not have an equivalent baseline, report it separately (do not count missing functionality as a participant error or fabricate a comparative score). Score from real predeclared answers; one point per task if correct without help; capture time, help/errors, comments and prior experience. Predeclared exploratory goal ≥80% independent accuracy on v1.6 tasks, not a result. Report per-condition and per-task n/N, completion-time medians, missing/assisted attempts and actual participant count/limits. Fix only observed high-severity comprehension or navigation friction; don't delay a working release for a large redesign.

References: [GOV.UK task/benchmarking method](https://www.gov.uk/service-manual/measuring-success/usability-benchmarking-a-website-or-whole-service), [moderated testing](https://www.gov.uk/service-manual/user-research/using-moderated-usability-testing), [NN/g methods and sample-size limitations](https://www.nngroup.com/articles/usability-101-introduction-to-usability/). Small samples identify issues and provide exploratory observations, not precise population estimates/statistical significance or proof of trading-performance gains. Report no pilot if recruitment fails.

### v1.6 facilitator answer key

Use the two generated cases below for the v1.6 conditions. Both are 5-minute liquidity crises with 150,000 bbl inventory, a 150 CL target, 8,000 initial ticks, zero basis and fees, and Immediate selected. Change only the seed. The original 02:05 decision and 05:00 deadline apply to both. The table records outputs from the local API and Release engine on 24 December 2026. Share the task card only, and keep this answer key out of the participant materials.

| Score against | Case A, seed 42 | Case B, seed 28 |
| --- | --- | --- |
| 1. Intended / executed / residual | 150 / 5 CL, 145,000 bbl | 150 / 0 CL, 150,000 bbl |
| 2. Main contribution and why | +$2,900 incomplete hedge. 145 unfilled CL left exposure to the $79.84 → $79.86/bbl reference rise. −$400 execution gap gives +$2,500 net. | +$31,500 incomplete hedge. The unfilled 150 CL left the full inventory exposed to the $80.04 → $80.25/bbl reference rise, giving +$31,500 net. |
| 3. Supporting record | `decision-0` at 02:05 shows 5 CL visible, with 2 CL at the best bid of $79.78/bbl. `expiry-1000000` accounts for the 145 CL remainder. | `decision-0` at 02:05 shows an empty bid side. `expiry-1000000` accounts for the 150 CL remainder. |
| 4. Same-checkpoint result | TWAP-style +$2,770, 91 CL, 59,000 bbl (+$270 and −86,000 bbl vs Immediate). Liquidity-aware +$3,130, 150 CL, 0 bbl (+$630 and −145,000 bbl). Both forks improve net P&L and reduce exposure in this case. | TWAP-style +$22,050, 92 CL, 58,000 bbl (−$9,450 and −92,000 bbl). Liquidity-aware +$21,160, 150 CL, 0 bbl (−$10,340 and −150,000 bbl). Both forks give up some P&L while reducing exposure. |

For task 4, accept either supported alternative. Require the correct directions for net P&L and exposure, identification of the changed execution policy, and the shared checkpoint, prior fills (zero here), external tape and deadline. For the baseline, give the same comparison metrics and saved JSON responses from `/api/v1/runs` and both `/api/v1/branches` requests for that case. Keep the trace, pre-decision book and signed attribution available in both conditions. Rotate through A baseline → B workbench, B baseline → A workbench, A workbench → B baseline, and B workbench → A baseline.
