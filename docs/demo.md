# 75-second judge demo — v1.2 plan

Status: planned narrative for the approved UI clarity redesign. The controlled fixture results below are verified by the first prototype, but the updated screens and video still require implementation and retesting. Use actual UI labels after the redesign; never fake the results.

1. **0–10 s — Problem.** “A commodity producer holds 10,000 barrels. Oil prices fall. A hedge sized correctly on paper can still fail to execute.” Introduce TradeStress as an execution diagnosis and replay laboratory for finance students and trainee commodity traders.
2. **10–18 s — Configure.** Show the objective, 10,000 barrels and target of 10 CL contracts. Click the existing controlled Golden A example (proposed label “Try example”); explicitly label it synthetic, known-answer input, not historical trading.
3. **18–30 s — Compare.** Show the outcome summary before charts: Immediate filled 8/10 contracts, leaves 2,000 barrels exposed, and loses $4,800. Show all three policies sharing the same market. Physical valuation lost $20,000; short futures gained $15,200. Use actual server values.
4. **30–45 s — Investigate.** Open the incomplete hedge contribution (−$4,000) and execution price gap (−$800). Click evidence and inspect the exact 02:05 pre-decision book: the 10-contract IOC finds eight bids at $79.90 against an $80 reference; two expire. Do not confuse order expiry with the futures contract's expiry. This demonstrates why a sum alone is insufficient.
5. **45–65 s — Replay.** Rewind to the same recorded decision, select TWAP-style and execute the actual branch API. Show side-by-side original/alternative results and residual exposure BEFORE charts. In Golden A, TWAP-style completes two contracts and marks at −$16,200, $11,400 below Immediate with 6,000 additional residual barrels. Highlight genuinely verified unchanged prior history and external tape. An alternative being worse is meaningful; never force an apparent improvement.
6. **65–75 s — Evidence.** Briefly show genuine C++ tests/benchmarks and recorded simulation matrix plus verified usability results if collected. Disclose synthetic market limitations and whether human testing remains pending.

After implementation, rehearse and measure actual elapsed time, capture screenshots of the running app, verify all values/labels and refresh the submission link. No inferred winning probability, synthetic user feedback or hardcoded demonstration.

## Devpost draft

**TradeStress** is a professional WTI hedge execution diagnosis and counterfactual replay laboratory for finance students, trainee commodity traders and trading developers. A hedge sized correctly on paper can produce a different result after liquidity, child-order timing and actual prices are considered. TradeStress replays three execution policies on a common synthetic order tape, ties exact integer-cent hedge attribution to recorded engine events and lets a learner replace a policy from an earlier decision against the same market.

The judging evidence includes a reproducible local or Docker demo, real workflow screenshots, deterministic replay and accounting tests, and a frozen 48-case simulation matrix with 144 retained policy outcomes. Liquidity-aware completed every hedge in that matrix while showing lower marked P&L than Immediate in 22 cases and lower P&L than TWAP-style in 25 cases. These results describe the chosen synthetic model. [Experimental results](results/README.md)

Significant pre-existing work was the owner-authored BUILD.md specification. OpenAI Codex assisted implementation, validation and documentation. Third-party libraries retain their upstream terms. No real trades or historical depth records are used. [Third-party notices](../THIRD_PARTY_NOTICES.md)

The official schedule lists submissions closing on 26 December 2026 at 11:45 p.m. PST, or 27 December at 3:45 p.m. Singapore time. Owner submission and public repository or demo link decisions are pending. [Devpost schedule](https://global-fintech-2026.devpost.com/details/dates) · [Official rules](https://global-fintech-2026.devpost.com/rules)

## Portfolio descriptions

- C++ trading software. Built a C++20 price-time exchange with IOC sweeps, indexed cancels, deterministic event replay, and pre-decision policy forks. The matching workload measured 11.11 million operations per second at the median across five Release repetitions.
- Energy trading software. Implemented a WTI hedge ledger in signed integer cents, reconciled physical and short futures P&L to six evidence-linked components, and ran 144 policy outcomes against 48 paired synthetic markets.
