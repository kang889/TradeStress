# Data provenance

| Source | Scope used | Status |
| --- | --- | --- |
| [CME WTI specification](https://www.cmegroup.com/markets/energy/crude-oil/light-sweet-crude/specs) and [tick accounting](https://www.cmegroup.com/education/courses/introduction-to-futures/calculating-futures-contract-profit-or-loss) | CL instrument and contract units | Contract facts only |
| [EIA Weekly Petroleum Status Report schedule](https://www.eia.gov/petroleum/supply/weekly/schedule.php) | Standard Wednesday release at 10:30 a.m. Eastern, with published exceptions | Schedule context only |
| [EIA weekly stocks](https://www.eia.gov/dnav/pet/pet_stoc_wstk_dcu_NUS_W.htm) and [spot prices](https://www.eia.gov/petroleum/prices/) | Context links | No observations imported |
| [CME historical data access](https://www.cmegroup.com/market-data/real-time-and-historical-data.html) | Access and licensing context | No historical data used or redistributed |
| TradeStress generator v1 | Ticks, depth and background flow | Generated from the supplied seed and scenario |
| Golden fixture A | One controlled finite book and two accounting anchor marks | Hand-authored unit and integration test |

No EIA daily close is used as an intraday price. Shock direction and magnitude are scenario inputs.

## Approved v1.6 context source record — not yet used at runtime

Verified 24 December 2026 (SGT) during planning:

| Source | Observation | Units / origin |
|---|---|---|
| [OPEC 48th JMMC](https://www.opec.org/pr-detail/63-03-apr-2023.html), 3 Apr 2023 | Voluntary production adjustments announced 2 Apr 2023 | Official event statement |
| [EIA Cushing, OK Crude Oil Future Contract 1 daily series](https://www.eia.gov/dnav/pet/hist/rclc1d.htm) | 31 Mar 2023 = 75.67; 3 Apr 2023 = 80.42 | Historical daily front-month futures USD/bbl |

Derived shock parameter: +4.75 USD/bbl = 475 CL ticks, ~+6.28%; initialization 7,567 ticks; existing `inventory_shock`, up. This is a **historically informed synthetic scenario**, not an actual intraday replay, a causal estimate of announcement impact, historical liquidity or a forecast. No EIA daily path or order records enter the engine. Keep the original source URL, dates, values, units, retrieval date and generated-vs-observed distinction in static preset metadata; check data use/attribution, use only these two facts, not full series redistribution. Do not force simulated end mark to 80.42, infer depth or remove the standard synthetic disclaimer. Implementation and output verification pending per BUILD.md §9.9.1.
