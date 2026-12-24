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

## v1.6 OPEC+ production-cuts preset

Source observations verified on 24 December 2026 (SGT).

| Source | Observation | Units / origin |
|---|---|---|
| [OPEC 48th JMMC](https://www.opec.org/pr-detail/63-03-apr-2023.html), 3 Apr 2023 | Voluntary production adjustments announced 2 Apr 2023 | Official event statement |
| [EIA Cushing, OK Crude Oil Future Contract 1 daily series](https://www.eia.gov/dnav/pet/hist/rclc1d.htm) | 31 Mar 2023 = 75.67; 3 Apr 2023 = 80.42 | Historical daily front-month futures USD/bbl |

The preset starts at 7,567 ticks and applies an upward 475-tick shock (+$4.75/bbl, about +6.28%) at the existing `inventory_shock` midpoint. Both observations are daily front-month futures prices. Their difference supplies a controlled scenario input. The simulated trading path, depth, fills and final mark come from the seeded engine. The daily observations cannot isolate the announcement's effect.

The frontend carries only two attributed numeric observations and the paraphrased announcement fact. EIA's reuse guidance calls for attribution and distinguishes EIA publications from third-party protected material. The preset links the original sources and uses static display metadata. [EIA copyrights and reuse](https://www.eia.gov/about/copyrights_reuse.php) · [Local verification](../../docs/testing.md#v16-focused-verification)
