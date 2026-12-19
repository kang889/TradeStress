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
