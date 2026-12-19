# Frozen experiment plan

Synthetic market — hypothetical execution.

The matrix is fixed before recording results.

- Four conditions: normal, liquidity crisis, downward inventory shock, upward inventory shock.
- Seeds: 7, 42, 91, 2026. Target sizes: 10, 60 and 150 contracts.
- Physical inventory equals intended contracts × 1,000 barrels. Duration is 60 minutes. Initial reference is 8,000 ticks, shocks are 200 ticks, and fee and basis are zero.
- Run all three policies in each of the 48 cases from the same tape and deadline. Keep all 144 policy outcomes. Capture the tape and result digests, fill rate, remaining barrels, marked net cents, signed shortfall cents and drawdown cents.
- Record elapsed HTTP time from immediately before the POST through receipt of response bytes. The server uses the production frontend build and Release native binary. The browser is outside this timing. Warm once with the default configuration. Report the distribution of this workload separately from native matching.
- Golden A is a known-answer test and excluded from the experiment. The model uses controlled artificial drops or gains and finite depth; an outcome is evidence only within this simulation.
