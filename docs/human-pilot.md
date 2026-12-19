# Human pilot protocol

Status: pending owner recruitment and consent. Human feedback and task measurements have not been collected.

## Participants and setup

Recruit 8–12 consenting participants across junior trading, trading software, and finance learning. Use IDs such as P01. Store the score sheet separate from contact details. Do not ask for accounts, employer records, or personal financial data. Tell participants the market is synthetic and participation can stop at any time. Ask separately before making any recording.

Run two distinct 5-minute synthetic cases locally. Case A uses inventory shock, seed 42, 150,000 barrels and a 100-contract target. Case B uses liquidity crisis, seed 28, 3,000 barrels and a 1-contract target. A facilitator can pre-generate the runs, record the actual result and relevant IDs on the private score sheet, and verify the scenarios open successfully before each session. Cases have different mechanisms and signs. Counterbalance both case assignment and presentation order so each scenario appears in each interface condition across participants.

Baseline materials are the same run's policy summary, orders, fills and expiries without the attribution or in-app fork. Give the baseline participant the same original and alternative output and the fork time on an unlabeled record sheet for the interpretation question. The interactive condition uses the full product. Do not tell participants which mechanism or sign to expect. Use the same prompts and time limits in both conditions.

## Participant task card

1. Identify the intended and filled contracts and calculate or locate the residual barrels.
2. Explain one reason for the observed result. Find a matching order, book value, or execution record and note its time.
3. At the selected decision, determine what was already filled and what the alternative changed. Explain the trade-off between net marked P&L and remaining barrels.
4. Describe one label or interaction that slowed you down. Rate confidence in your interpretation from 1 to 5.

Ask participants to think aloud. Start the timer after reading each prompt and stop it when they state an answer, request to move on, or reach two minutes. Record help separately. Keep task order the same within each condition. Do not coach participants toward a favorable branch.

## Scoring and feedback sheet

| Field | Record |
| --- | --- |
| Participant ID, learner/developer/trader experience | |
| Case, interface condition and presentation order | |
| Task 1 correct quantities and units, seconds, help | |
| Task 2 correct cause and valid order or book evidence, seconds, help | |
| Task 3 correct shared prefix and signed P&L/exposure interpretation, seconds, help | |
| Confidence 1–5, confusing wording and observed navigation errors | |
| Whether the participant completed both conditions | |

Award one point per task when all its criteria are met. A correct mechanism may be incomplete hedge, execution gap, timing, intended residual exposure, or another component supported by the run. Score evidence against actual recorded IDs and quantities. Accept valid explanations when net P&L is higher and remaining exposure is also higher. In a 10-participant pilot, the exploratory goal is at least 8 correctly identifying a supported mechanism in the interactive condition. Report raw denominators, baseline accuracy, median times and errors by condition. [NN/g usability measurement context](https://www.nngroup.com/articles/usability-101-introduction-to-usability/)
