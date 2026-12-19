# Human pilot protocol

Status: pending owner recruitment and consent. Human feedback and task measurements have not been collected.

## Participants and setup

Recruit 8–12 consenting participants across junior trading, trading software, and finance learning. Use IDs such as P01. Store the score sheet separate from contact details. Do not ask for accounts, employer records, or personal financial data. Tell participants the market is synthetic and participation can stop at any time. Ask separately before making any recording.

Run two distinct 5-minute synthetic cases locally. Case A uses inventory shock, seed 42, 150,000 barrels and a 100-contract target. Case B uses liquidity crisis, seed 28, 3,000 barrels and a 1-contract target. A facilitator can pre-generate the runs, record the actual result and relevant IDs on the private score sheet, and verify the scenarios open successfully before each session. Cases have different mechanisms and signs. Counterbalance both case assignment and presentation order so each scenario appears in each interface condition across participants.

For the v1.2 clarity evaluation, the baseline is the first prototype UI (commit 719d4850c906c1e11bb251c58c5213e6a548fae3), and the comparison condition is the redesigned UI. Both use the identical engine, ledger and scenario configuration; pre-generate the expected answers privately. Preserve the original prototype screenshots and use a runnable baseline where feasible. If not feasible, report a single-condition exploratory pilot, not an invented before/after comparison. A separate study against raw summary/order records can be run later to isolate evidence/replay functionality; do not pool the conditions. Use identical non-leading task prompts, comparable distinct cases and time limits. Do not reveal expected mechanisms or sign.

## Participant task card

1. In your own words, what is the simulated objective? State the intended hedge and how much actually executed, with units and residual barrels.
2. Explain the main reason for the selected outcome, distinguishing physical inventory P&L from execution contributions where relevant.
3. Find a recorded event/book value supporting the explanation, and note when it occurred.
4. Try a different strategy at a decision point. Explain what stayed fixed, what changed, and the trade-off between signed net P&L and remaining exposure.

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
| Task 4 correct preserved history, policy change and signed P&L/exposure interpretation; seconds; help | |
| Confidence 1–5, confusing wording and observed navigation errors | |
| Whether the participant completed both conditions | |

Award one point per task when all its criteria are met. A correct mechanism may be incomplete hedge, execution gap, timing, intended residual exposure, or another component supported by the run. Score evidence against actual recorded IDs and quantities. Accept valid explanations when net P&L is higher and remaining exposure is also higher. Exploratory target: at least 80% independently correct scored task completions in the redesigned condition; report each task's numerator/denominator and whether it was assisted. For example, 10 participants yield 40 task attempts if all complete all 4; missing attempts and withdrawals must be recorded rather than discarded silently. No claim of statistical significance or achieved improvement without measurements. Report baseline and new accuracy, medians, errors/help, qualitative confusion and limitations separately. Scripted Playwright evaluations are not human responses. [GOV.UK usability benchmarking](https://www.gov.uk/service-manual/measuring-success/usability-benchmarking-a-website-or-whole-service) · [NN/g usability measurement context](https://www.nngroup.com/articles/usability-101-introduction-to-usability/)
