# Third-party notices

TradeStress original source is MIT licensed. The build fetches pinned upstream libraries and retains their upstream terms. Project skills under `.agents/skills` are development guidance and are excluded from the application image.

| Component | Version or pin location | License |
| --- | --- | --- |
| [JSON for Modern C++](https://github.com/nlohmann/json/tree/v3.11.3) | 3.11.3 | MIT |
| [Catch2](https://github.com/catchorg/Catch2/tree/v3.8.1) | 3.8.1, tests | Boost Software License 1.0 |
| [Google Benchmark](https://github.com/google/benchmark/tree/v1.9.2) | 1.9.2, benchmarks | Apache-2.0 |
| [FastAPI](https://github.com/fastapi/fastapi), [Starlette](https://github.com/Kludex/starlette), [Pydantic](https://github.com/pydantic/pydantic), [Uvicorn](https://github.com/encode/uvicorn) | Python lockfile | MIT, BSD-3-Clause, MIT, BSD-3-Clause |
| [pytest](https://github.com/pytest-dev/pytest), [HTTPX](https://github.com/encode/httpx) | Python lockfile, tests | MIT, BSD-3-Clause |
| [React](https://github.com/facebook/react), [Vite](https://github.com/vitejs/vite) | npm lockfile | MIT |
| [TypeScript](https://github.com/microsoft/TypeScript), [Playwright](https://github.com/microsoft/playwright) | npm lockfile | Apache-2.0 |
| [axe-core](https://github.com/dequelabs/axe-core), [@axe-core/playwright](https://github.com/dequelabs/axe-core-npm) | npm lockfile, accessibility tests only (not in the application image) | MPL-2.0 |
| [TradingView Lightweight Charts](https://github.com/tradingview/lightweight-charts/tree/v5.0.8) | 5.0.8 | Apache-2.0 |

The TradingView attribution link and logo appear beside each replay chart. Its notice is included with the static assets and its license ships with the application image. Other bundled packages retain their supplied license notices in their distribution. Build-time packages are installed from package locks. The MIT notice covers original TradeStress code only.

ABIDES, Liquibook, HftBacktest, and other BUILD.md references informed the design. Their source code and data are outside the application distribution. No underlying CME or EIA market data is bundled.

OpenAI Codex assisted implementation, testing, and documentation. The repository began with an owner-authored implementation contract. Performance outputs and screenshots come from actual executions.
