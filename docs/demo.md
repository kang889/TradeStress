# 75-second judge demo

1. **0–10 s.** Describe a producer holding 10,000 barrels. An intended short futures hedge can fail when the book has insufficient bids.
2. **10–20 s.** Choose **Run golden fixture**. Point to the synthetic notice and all three policies using the same tape. Identify Golden A as a known-answer test.
3. **20–35 s.** Select Immediate and inspect **Incomplete hedge**. The engine fills eight contracts, expires two, and leaves 2,000 barrels exposed. Net marked P&L is −$4,800, including −$4,000 incomplete and −$800 execution price gap.
4. **35–50 s.** Open **decision-0** and show the pre-decision book. The only bid is eight contracts at $79.90 when the reference mark is $80.00. The order is a ten-contract IOC.
5. **50–67 s.** Rewind and select TWAP-style. Both paths preserve the same prior history and market tape. The golden alternative completes two contracts and marks at −$16,200, $11,400 below Immediate. Show the additional 6,000 residual barrels.
6. **67–75 s.** Show the measured benchmarks and generated experiments. Disclose that the demo fixture is a controlled test and that the human pilot has not run.

## Devpost draft

**TradeStress** is a WTI hedge failure workbench. A hedge sized correctly on paper can produce a different result after liquidity, child-order timing and actual prices are considered. TradeStress replays three execution policies on a common synthetic order tape, ties exact integer-cent hedge attribution to recorded engine events and lets a learner replace a policy from an earlier decision against the same market.

The judging evidence includes a reproducible local or Docker demo, real workflow screenshots, deterministic replay and accounting tests, and a frozen 48-case simulation matrix with 144 retained policy outcomes. Liquidity-aware completed every hedge in that matrix while showing lower marked P&L than Immediate in 22 cases and lower P&L than TWAP-style in 25 cases. These results describe the chosen synthetic model. [Experimental results](results/README.md)

Significant pre-existing work was the owner-authored BUILD.md specification. OpenAI Codex assisted implementation, validation and documentation. Third-party libraries retain their upstream terms. No real trades or historical depth records are used. [Third-party notices](../THIRD_PARTY_NOTICES.md)

The official schedule lists submissions closing on 26 December 2026 at 11:45 p.m. PST, or 27 December at 3:45 p.m. Singapore time. Owner submission and public repository or demo link decisions are pending. [Devpost schedule](https://global-fintech-2026.devpost.com/details/dates) · [Official rules](https://global-fintech-2026.devpost.com/rules)

## Portfolio descriptions

- C++ trading software. Built a C++20 price-time exchange with IOC sweeps, indexed cancels, deterministic event replay, and pre-decision policy forks. The matching workload measured 11.11 million operations per second at the median across five Release repetitions.
- Energy trading software. Implemented a WTI hedge ledger in signed integer cents, reconciled physical and short futures P&L to six evidence-linked components, and ran 144 policy outcomes against 48 paired synthetic markets.
