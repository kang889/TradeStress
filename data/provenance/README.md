# Data provenance

| Source | Scope used | Status |
| --- | --- | --- |
| [CME WTI specification](https://www.cmegroup.com/markets/energy/crude-oil/light-sweet-crude/specs) and [tick accounting](https://www.cmegroup.com/education/courses/introduction-to-futures/calculating-futures-contract-profit-or-loss) | CL instrument and contract units | Contract facts only |
| [EIA Weekly Petroleum Status Report schedule](https://www.eia.gov/petroleum/supply/weekly/schedule.php) | Standard Wednesday release at 10:30 a.m. Eastern, with published exceptions | Schedule context only |
| [EIA weekly stocks](https://www.eia.gov/dnav/pet/pet_stoc_wstk_dcu_NUS_W.htm) and [spot prices](https://www.eia.gov/petroleum/prices/) | Context links | No observations imported |
| [CME historical data access](https://www.cmegroup.com/market-data/real-time-and-historical-data.html) | Access and licensing context | No historical data used or redistributed |
| TradeStress generator v1 | Ticks, depth and background flow | Generated from the supplied seed and scenario |
| Golden fixture A | One controlled finite book and two accounting anchor marks | Hand-authored unit and integration test |

## v1.6 historical presets

Observations verified 24 December 2026 (SGT), from the same [EIA daily Cushing, OK crude oil futures contract 1 series](https://www.eia.gov/dnav/pet/hist/RCLC1D.htm). Prices are USD per barrel, daily front-month futures, on consecutive available trading sessions. These manually attributed observations anchor hypothetical shock inputs; no full series is redistributed.

| Historical context | Event evidence | Earlier daily price | Later daily price | Difference | Simulation inputs (initial ticks / direction / shock ticks) |
|---|---|---|---|---|---|
| OPEC+ production cuts, 2 Apr 2023 | [OPEC committee statement, 3 Apr 2023](https://www.opec.org/pr-detail/63-03-apr-2023.html) | 31 Mar 2023: $75.67 | 3 Apr 2023: $80.42 | +$4.75 (+6.28%) | 7567 / up / 475 |
| US oil reserve release, 31 Mar 2022 | [US DOE emergency SPR release statement](https://www.energy.gov/articles/statement-us-secretary-energy-jennifer-m-granholm-president-bidens-historic-response), one million barrels per day for six months | 30 Mar 2022: $107.82 | 31 Mar 2022: $100.28 | −$7.54 (−6.99%) | 10782 / down / 754 |
| Banking sector turmoil, 14 Mar 2023 | [IEA April 2023 Oil Market Report](https://www.iea.org/reports/oil-market-report-april-2023) ([report p.40](https://iea.blob.core.windows.net/assets/9a81c1c8-e64f-478f-bda3-5da3e42ccc07/-14APR2023_OilMarketReport.pdf#page=40)); [March 14 market session report, published March 15 Singapore time](https://www.businesstimes.com.sg/international/oil-falls-three-month-low-inflation-worries-us-bank-shutdowns) | 13 Mar 2023: $74.80 | 14 Mar 2023: $71.33 | −$3.47 (−4.64%) | 7480 / down / 347 |

All use `inventory_shock`. The earlier observation sets the starting reference, the absolute difference sets the midpoint shock size, and the direction supplies its sign. The seeded engine generates the price path, order flow, depth, fills and final mark. Daily observations can reflect several market factors. EIA's reuse guidance calls for attribution and distinguishes EIA publications from materials protected by third parties. The frontend carries the six attributed observations and links their sources. [EIA copyrights and reuse](https://www.eia.gov/about/copyrights_reuse.php) · [Approved specification](../../BUILD.md#991-historically-informed-scenario-preset--configure-innovation-impact)
