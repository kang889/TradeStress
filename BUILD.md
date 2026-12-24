# TradeStress — BUILD.md

**Version:** 1.6, locked product scope + agent skills + competition-readiness refinement (§9.9) • **Product scope approved:** 18 December 2026 (SGT) • **v1.5 UI clarity revision:** 21 December 2026 (SGT) • **v1.6 approved:** 24 December 2026 (SGT)

**Competition:** [Global FinTech Innovation Challenge 2026](https://global-fintech-2026.devpost.com/)  
**Target roles:** Grasshopper C++ Software Engineering Intern; ExxonMobil Trading Developer Intern

This document is the implementation contract for all agents. Read it completely before coding. Do not silently change financial formulas, event ordering, strategy definitions, public schema, or the approved scope. Do not fabricate data, benchmark results, evidence, user feedback, or winning probabilities. Synthetic model parameters below are deliberate engineering controls, not empirically calibrated claims about the real oil market.

## 0. Mandatory agent skills and automatic use

**Every agent must apply the relevant skills below automatically when working on TradeStress.** Do not wait for the owner to name them again. This applies to initial implementation, subsequent fixes, code reviews, QA, documentation and delegated work. Skills support the implementation contract; they do not replace it or expand P0.

### 0.1 Skill preflight (before editing)

1. Read this BUILD.md in full, inspect the current repository and PROGRESS.md (if present), and determine the active phase/tasks. Preserve ongoing work; do not restart completed phases or repeat approved product planning.
2. Discover the skills actually available in the current agent environment, including installed skills, project-scoped `.agents/skills/` folders and supported registered plugins. Read each relevant skill's `SKILL.md` and only the references/resources needed for the task. Use the entire skill folder when it depends on bundled resources; do not assume a copied SKILL.md is sufficient.
3. If a required skill is missing, use its official source below and the current agent's documented install/discovery mechanism. Prefer a project-scoped installation when supported. Verify source, version or commit, license, dependencies, and scripts/hooks before installation or execution. Use the least-privilege workflow; never enable broad permissions, run unreviewed third-party code, overwrite unrelated configuration, send repository contents to external services, or incur costs without approval.
4. For each relevant skill, record its name, source, verified version/commit or installed version if known, availability, phase and intended usage in PROGRESS.md. Record a missing skill or failed setup explicitly. If a skill cannot be safely installed or invoked, use its reviewed applicable guidance or the equivalent documented workflow below, distinguish that fallback from an actual skill invocation, and proceed where correctness can still be verified. Ask the owner only for genuine blockers requiring approval; no silent omission or false installation claims.
5. Recheck skill availability and selection at each phase transition, and give delegated agents the relevant skill names, this section and the applicable BUILD.md sections. Do not assume a parent agent's skills or tools are present in a child session.

### 0.2 Approved skill stack (use by task)

| Skill / official source | Trigger and responsibility | Mandatory application to TradeStress |
|---|---|---|
| [Ponytail](https://github.com/DietrichGebert/ponytail) | All implementation and reviews | Prefer simple, readable code and existing abstractions. Use core skill and required resources; full plugin/hooks not required. Do not simplify away matching, trace evidence, replay, validation, benchmarks or any P0 requirements. |
| [Graphify](https://github.com/Graphify-Labs/graphify) | Architecture discovery, cross-layer changes, code reviews, regression investigation | Map C++/Python/React interfaces and dependencies, inspect blast radius and related tests. Build or refresh a local graph once enough code exists and after relevant changes, if supported. Verify graph findings against source; do not treat graph output as authoritative. Do not send code to external indexing services without owner permission. If no graph is available, inspect imports, callers and tests directly. |
| [Modern C++ — Trail of Bits](https://github.com/trailofbits/skills/tree/main/plugins/modern-cpp) (`modern-cpp`) | Phases 0–3, 5, C++ changes and review | Apply C++20-compatible RAII, explicit ownership, iterator/lifetime safety, bounded integer arithmetic, compiler diagnostics and sanitizers. No C++23/26-only APIs or language-standard upgrade. Preserve original deterministic data structure/event contracts. Measure rather than assume performance. |
| [Property-Based Testing — Trail of Bits](https://github.com/trailofbits/skills/tree/main/plugins/property-based-testing) (`property-based-testing`) | Phases 1–3, 5 and any matching, tape, accounting or branch change | Generate bounded reproducible valid/invalid cases and assert meaningful invariants. Test price-time ordering, partial fill bounds, depth/index consistency, deterministic tape, signed-cent reconciliation, identical fork prefix and no-op replay. Keep Catch2/pytest gates; add Hypothesis or RapidCheck only if compatible and justified. Preserve failing seeds/minimized counterexamples. |
| [Superpowers](https://github.com/obra/superpowers) (selected skills: `test-driven-development`, `systematic-debugging`, `verification-before-completion`) | All implementation, defect fixes and phase gates | For new behaviour or regressions, write meaningful failing tests, implement, run and verify. Diagnose root causes with reproducible evidence, then run fresh relevant tests before stating completion. Use only the applicable workflows, not a redundant brainstorming/planning loop. Do not delete existing working code simply to retrofit a test-first history or force parallel agents/worktrees. |
| [UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) (`ui-ux-pro-max`) | Phase 4 and any UI/design changes | Create an original coherent trading workbench design system; prioritize hierarchy, precise monetary units, evidence readability, accessibility and responsive behavior according to §9. Never change financial values, invent market data or clone proprietary screens. |
| [React Best Practices — Vercel](https://github.com/vercel-labs/agent-skills/tree/main/skills/react-best-practices) (`vercel-react-best-practices`) | Phase 4 and React/TypeScript changes | Use applicable React/Vite guidance for stable component state, avoiding unnecessary renders, chart updates, data fetching and error/loading behavior. Do not migrate to Next.js or add a framework merely because the skill covers it. |
| [Playwright — OpenAI](https://github.com/openai/skills/tree/main/skills/.curated/playwright) (`playwright`) | Phases 4–6 and UI regression fixes | Exercise the running app through a real browser; inspect snapshots/screenshots and interaction, loading, error, narrow viewport, no-fill and branch states. The browser skill supplements, not replaces, checked-in Playwright end-to-end tests required by §10. |

**Final release security review:** Use [OpenAI Security Best Practices](https://github.com/openai/skills/tree/main/skills/.curated/security-best-practices) for an explicitly scoped Python/FastAPI and React/TypeScript security review in Phase 6 when available. Review native input validation and memory safety via Modern C++, plus process execution, restricted paths, timeout/output bounds, dependencies and secret handling against §8. Security review does not grant permission to change scope or perform external scans.

### 0.3 Phase application and evidence

| Phase | Minimum relevant skill workflows |
|---|---|
| 0 — contracts | Ponytail; Modern C++; Superpowers verification; Graphify when code exists |
| 1 — C++ engine | Modern C++; Property-Based Testing; Superpowers; Ponytail; Graphify |
| 2 — ledger/API | Property-Based Testing; Superpowers; Ponytail; Graphify |
| 3 — replay | Modern C++; Property-Based Testing; Superpowers; Graphify; Ponytail |
| 4 — integrated frontend | UI/UX Pro Max; React Best Practices; Playwright; Superpowers; Ponytail; Graphify |
| 5 — benchmark/validation | Modern C++; Property-Based Testing; Superpowers verification; Playwright where applicable |
| 6 — release | Superpowers verification; Playwright; applicable security review; Graphify for final impact review |

Record actual applied workflows and test commands/results at each gate in PROGRESS.md, including relevant evidence paths, real benchmark run metadata, unresolved defects and the next phase. Skills are not evidence of correctness by themselves: claim success only after compilation, execution and tests. Human pilot recruitment and participation remain owner tasks; prepare materials and explicitly mark the pilot pending until real results exist.

**Precedence:** Owner-approved BUILD.md scope, units, language standard, interfaces, financial formulas, deterministic behavior and validation gates take precedence over generic skill recommendations. Never introduce new product features, paid tools, unauthorized hooks, architecture changes, dependency changes without justification, weaker tests, fabricated evidence, or performance claims to satisfy a skill. If a skill conflicts with the project contract, use only its compatible guidance and record the conflict. No required correctness gate may be waived because a skill is unavailable.

## 1. Mission, users and competition strategy

**TradeStress is a commodity hedge failure diagnosis and counterfactual replay system powered by a C++ exchange simulator.**

Users simulate a commodity hedge, investigate exactly where and why its financial outcome differed from a paper benchmark, click underlying event evidence, then rewind to a pre-decision point and change the remaining execution strategy against the same external market events. Think of an interactive financial debugger, not a trading game or predictor.

**Problem:** A correct intended hedge can still be incomplete or incur adverse execution prices. A final P&L chart alone does not explain orders, fills, liquidity, or remaining exposure. CME's oil-producer hedge example [R6] and CFA's implementation shortfall framework [R8] support the problem.

**Primary users:** junior commodity traders, trading developers and finance learners. The prototype is a controlled educational/experimental tool, not enterprise trading infrastructure or real investment advice.

### Core end-to-end workflow — ALL required (P0)

1. Configure existing physical crude oil inventory, target futures hedge quantity and synthetic market scenario.
2. Run all three policies independently with identical external event tape and initial state.
3. Compare financial results, fill rate, and remaining exposure; select a run for investigation.
4. Diagnose the result using exact signed loss attribution.
5. Click a contribution to inspect supporting order/fill/expiry/skip IDs, timestamps, book state and calculation.
6. Select an eligible **pre-decision checkpoint**, replace the remaining execution policy and replay the suffix.
7. Compare both branches and explain their actual differences, including whether the alternative was worse.

### Why this design, from award-winning projects

| Award-winning project | Documented strength / design lesson | Our implementation |
|---|---|---|
| HyperFlash (6th, Seoul HLH 2025) | throughput/latency | original C++ engine and reproducible benchmark |
| EdgeScan (2nd, HLH) | clarity of exposure | readable loss attribution and linked market chart |
| AlgoGene (10th, HLH) | accessible algorithm testing | controlled comparison of three policies |
| CrossFin Bridge (champion, Taiwan TBB 2025) | concrete financial risk workflow | hedge-failure diagnosis, not generic charts |
| Strawberry Soufflé (HOYA BIT track winner, Taiwan 2026) | evidence challenge/verification | every claim resolves to recorded events and exact math |
| RealtySense (champion, Hong Kong 2026) | applied liquidity/price discovery | visible order depth affects execution outcome |

Published organizer accounts [R3a–d] are inspiration, not full judging scorecards. Do not copy their code or interfaces.

**Competitive validation:** CME Trading Simulator and HedgeTutor already offer trading/hedging simulations. Execution Microstructure Lab offers synthetic comparisons and cost attribution; Adaptive Execution Engine and Commodity Microstructure Lab overlap with core engine features; Tradefloor and ABIDES support counterfactuals [R4a–e]. Do NOT claim any of these individual features is unprecedented.

The differentiator is the **specific integrated product experience: hedge accounting → evidence-linked investigation → a counterfactual fork at the identified decision**. The product must demonstrate whether users can understand execution failures better.

| Official rubric [R1, R2] | Evidence to produce |
|---|---|
| Creativity & Innovation | an accessible evidence-linked diagnostic and genuine same-checkpoint comparison of both alternative execution policies (§9.9) |
| Execution & Functionality | passing automated tests, actual matching, accounting and independently verified replay branches |
| Practical Impact & Relevance | three sourced historical context presets (one implemented; two additional approved), measured synthetic experiments, honest exploratory human pilot and useful financial interpretation |
| Presentation & Clarity | short working demo with clear numbers, units, sources, explicit synthetic limitations and actual validation evidence |

Target Best Overall Project and applicable innovation/practical-impact awards; none is guaranteed. No official numerical rubric weighting is published. Independent planning assessment at approval: 81.25/100 (8.5 innovation, 9 execution, 7.5 impact, 7.5 clarity, equal weights assumed). A stretch goal of 95/100 means aiming at 9.5/10 for each criterion with credible implementation, human evidence and presentation; roughly 90 is a more realistic aspiration, not a prediction, official score, achieved result or winning probability. The actual competing submissions and judging scores are unknown. Do not add complexity just to impress judges.

## 2. Locked scope

**P0:**
- Single simulated WTI Crude Oil Futures contract (CL), existing long physical exposure, sell futures to establish a short hedge. Initial futures position zero. No physical purchase/sale.
- Duration presets 5, 30, 60, 120 minutes; 60 is demo default (not an industry standard or physical holding period).
- Three scenario families: normal, inventory shock, liquidity crisis. v1.6 maps three historically informed presets (one implemented; two approved) to the existing inventory-shock parameters; they are not new engine scenarios or a historical order-book replay (§9.9.1).
- Exactly three policies: immediate, TWAP-style, liquidity-aware.
- Original simplified price-time C++20 exchange, finite depth, partial fills, cancellations, deterministic event tape, trace and benchmark.
- Python financial accounting and FastAPI; React/TypeScript UI; exact clickable diagnosis and independently verified single-branch API calls. v1.6 permits comparing both alternative policies from one original checkpoint in the existing Replay view (§9.9.2); no nested branch tree or new endpoint.
- Reproducible local build, tests, documentation, honest demo.

**Excluded:** live/purchased market data, actual broker/exchange access, real-money trading, prediction/alpha, VWAP/POV, other instruments, multi-month simulation, margin/contract rollover/delivery/logistics, production CME/FIX protocol replication, accounts/authentication, database, leaderboard. Optional AI text only after all P0; it must never generate or modify ledger values. No additional product features without owner approval.

Research establishes concepts and sources; exact synthetic defaults and implementation choices in this file are project decisions. The user has approved the workflow/feature scope, not factual claims that these defaults model real markets.

## 3. Architecture and agent responsibilities

~~~mermaid
flowchart TD
    UI[React + TypeScript website]
    API[FastAPI / typed request validation]
    ENG[C++20 CLI / native matching engine]
    TAPE[Immutable seeded external event tape]
    RAW[Orders / fills / book snapshots / checkpoint records]
    FIN[Python financial ledger and diagnosis]
    UI --> API
    API --> ENG
    TAPE --> ENG
    ENG --> RAW
    RAW --> FIN
    FIN --> API
    API --> UI
~~~

- C++ exclusively determines fills, book state and policy decisions. Python exclusively computes authoritative financial accounting/diagnosis. UI renders server data and does not manufacture P&L or simulate fills independently.
- Python calls native CLI with JSON stdin/stdout, stderr diagnostics, a fixed executable path, shell=False, timeout and input/output limits. Use nlohmann/json [R17] and FastAPI/Pydantic [R18, R19]. Benchmark native matching separately from API/serialization/UI.
- Batch compute, then interactive visual playback independent of the real wall clock. No WebSocket or distributed infrastructure required. No account/DB.
- Reproduce branch by deterministic prefix re-execution instead of copying stale iterators or adding a complicated snapshot-storage system.

### Proposed repository

~~~text
tradestress/
  BUILD.md
  README.md
  LICENSE
  THIRD_PARTY_NOTICES.md
  .github/workflows/ci.yml
  engine/
    CMakeLists.txt
    include/tradestress/
      types.hpp order_book.hpp event.hpp simulator.hpp scenario.hpp
      strategy.hpp trace.hpp
    src/
      order_book.cpp simulator.cpp scenario.cpp strategy.cpp trace.cpp main.cpp
    tests/
      test_matching.cpp test_tape.cpp test_strategies.cpp test_branch.cpp
    benchmarks/
      bench_matching.cpp bench_replay.cpp
  backend/
    pyproject.toml
    app/
      main.py models.py engine_client.py ledger.py diagnosis.py run_manifest.py
    tests/
      test_ledger.py test_attribution.py test_api.py test_integration.py
  frontend/
    package.json package-lock.json
    src/
      api/ components/ features/setup/ features/workspace/
      features/diagnosis/ features/branch/
    tests/
  data/
    README.md presets/ fixtures/ provenance/
  docs/
    architecture.md data-assumptions.md testing.md demo.md results/
  Dockerfile
~~~

CMake targets: tradestress_core, tradestress_cli, tradestress_tests, tradestress_benchmarks. Adapt names if a repo already exists; don't change responsibilities silently. Pin compatible library/toolchain versions once verified against official docs; commit lockfiles, record compiler/Node/Python versions. Avoid guessing future versions.

| Agent function | Responsibility |
|---|---|
| Engine | C++ matching, tape, policies, branch, traces, correctness and benchmark |
| API/finance | Pydantic schemas, Python ledger, exact evidence links and API |
| Frontend | original accessible UI, timeline, compare, diagnosis and fork |
| QA/release | golden fixtures, integration, user pilot, measured evidence, CI, demo |

Align schemas before parallel work; respect existing commits and unrelated modifications. Agents must not independently invent data/financial definitions. Resolve ambiguities at interfaces before implementing.

## 4. Market specification and authoritative units

Use official CME CL contract specifications and accounting [R5, R7].

| Metric | Value |
|---|---|
| Instrument | CL, simulated single WTI futures contract, no actual expiry |
| Quotation | USD per barrel |
| Contract size M | 1,000 barrels |
| Tick | $0.01/barrel |
| Tick value | $10.00/contract |
| Physical inventory | integer barrels, long |
| Futures position | integer short contracts from executed sells |

Prices = signed integer ticks (one cent per barrel); money = signed integer cents; trade quantities = integer contracts. No floating point on matching or cash calculation paths. Integer weighted averages may be fractional ticks for display only. Bound input and all arithmetic. No negative-price scenarios in P0; use signed representation anyway. Document constant basis assumption and no fees by default; no claims of real-world hedge accuracy.

### 4.1 Config schema v1

Pydantic AND C++ validate. UI may hide advanced controls.

| Field | Valid values | Default |
|---|---|---|
| schema_version | exactly 1 | 1 |
| scenario | normal, inventory_shock, liquidity_crisis | inventory_shock |
| duration_minutes | 5,30,60,120 | 60 |
| seed | unsigned 32-bit integer | 42 |
| initial_price_ticks | 100..100000 | 8000 ($80, hypothetical) |
| inventory_barrels | 1000..1000000 | 10000 |
| hedge_contracts | 1..min(1000,floor(inventory_barrels/1000)) | 10 |
| shock_direction | down/up; relevant only to inventory_shock | down |
| shock_size_ticks | 1..2000, validated to positive mark | 200 ($2, hypothetical) |
| basis_ticks | -1000..1000; spot must stay positive | 0, fixed |
| fee_per_contract_cents | 0..100000 hypothetical | 0 |

Decision start t0 = floor(5*duration_seconds/12), shock timestamp floor(duration_seconds/2), deadline T=duration_seconds at end. For 60 min: decision minute 25, shock minute 30, terminal minute 60. Pre-decision chart for context; financial P&L baseline is the common decision mark, not an earlier arbitrary time. Same t0, N and deadline for every policy. No new order at/after T. Config limits and example values are engineering controls, not real market statistics.

### 4.2 Data provenance

EIA's normal US weekly petroleum release is Wednesday 10:30 AM Eastern with exceptions [R9a]; use linked public context. EIA weekly stocks and daily spot price histories [R9b/c] can display verified contextual observations with source URL, dates, units, retrieval date, and actual/reconstructed status in data/provenance. Do NOT imply those daily closes supply actual intraday prices or full order-book ticks. If no verified observation is available, display source link and documented schedule, not invented numbers. Shock size/direction is hypothetical except that each approved v1.6 preset explicitly uses the difference of two verified daily futures observations as a controlled shock input (§9.9.1). This does not imply a causal estimate, time-calibrated intraday trajectory, forecast, historical liquidity or executable quote.

Detailed historical CME market depth/MBO requires verifying appropriate licenses [R9d]; initial market is synthetic. No paid data, secrets, or licensed redistribution assumed. Every relevant screen/export: **Synthetic market — hypothetical execution**, not live or real historical trades. Future licensed replay is out of scope. 

### 4.3 Deterministic synthetic external tape

Based on the controlled event-driven approach of ABIDES [R10] and informed by HftBacktest fill limitations [R11]. P0 is a finite-liquidity experiment, not a calibrated exchange model.

Generate immutable external events once before testing any policy. Then run each independently with a new book. Use std::mt19937_64 with explicit deterministic bounded sampling (not implementation-dependent distributions) and stable external IDs; tape digest in manifests. Do not consume RNG differently based on a policy. Use relative integer nanoseconds for ordering and per-second quote updates. Tie order: mark update → cancel old background quotes → add quotes → external noise IOC → strategy decision and synchronous fills/expiry → snapshot. At T process terminal market mark then portfolio valuation, no new policy order.

Versioned synthetic defaults:
- Start reference at configured price; each elapsed second randomly move −1, 0 or +1 tick. For inventory shock, add signed shock_size_ticks exactly once at shock timestamp; bound reference so both synthetic spot and futures remain positive and log clipping.
- Replenishment each second: cancel previous background quote IDs (if already filled, logged no-op); add five levels per side around independent reference, half-spread 1 tick normal, successive levels 1 tick apart, 3–10 contracts each sampled independently.
- Liquidity crisis window = t0 through first third of remaining time (rounded seconds); half-spread 6 ticks, 0–2 contracts per level, omit zero levels. Normal quote depth returns after window. This can create an empty side; never invent liquidity.
- Background noise IOC after quotes with seeded side and quantity 0–3 contracts (zero = no order). Actual fills depend on each run's state, but external instructions and order IDs remain the same.
- No future prices, mark or external events available to automated policy decision logic beyond current time; no policy-specific tape.
- Orders consume displayed liquidity and can change subsequent book states. Reference mark itself is exogenous: no calibrated endogenous price impact, nonlinear adaptation or actual queue/participant behavior is claimed. Empty book is valid; valuation uses reference mark.

Save config, generator version, seed, event count, real digest of immutable external records. Synthetic presets are controlled test inputs, not claims of real oil probabilities. Allow upward and downward shocks and report unfavorable adaptive outcomes. A strategy must never be forced to finish or win.

## 5. C++ engine contract

Reference Liquibook [R12], ABIDES [R10], CME matching-rule documentation [R13]. Implement simplified independent price-time-priority venue, not full production exchange.

### 5.1 Data structures and matching

- C++20 typed prices, qty, order IDs, sides, timestamps and event kinds. std::map price levels sorted bids descending/asks ascending; FIFO std::list at each level; std::unordered_map order-ID index with side, level and stable iterator. Maintain aggregate depth and index atomically within single-threaded engine; don't copy dangling iterators.
- Match incoming buy/sell against best compatible opposite price then oldest resting order. Fill at resting order price. Incoming limit never crosses its limit; resting remainder queues at back.
- Aggressive market IOC sweeps existing eligible opposing levels, possibly partial or zero fills; expire/cancel any excess immediately. Price-bounded IOC does not execute beyond its limit. No fictitious fills or forced terminal liquidation.
- Partial fill decrements both quantities and emits actual fills; retain surviving resting order priority, remove empty levels/index. Cancel exact remaining qty; unknown previously filled background cancel is a documented no-op; duplicate IDs and malformed inputs rejected.
- Validate best bid < best ask when both present after matching, no negative quantities, filled total ≤ requested, aggregate depth = sum of live orders.
- Priority queue or ordered event merge: (time_ns, event_priority, sequence). Deterministic traversal, no unordered iteration to define results. Native core independent of UI, Python, filesystem, wall clock. Benchmark before optimization; P0 single thread, no simulated network latency claim.

### 5.2 Policies (exact definitions)

All short futures orders are IOC. Parent N at t0, common deadline T, remaining R decreases ONLY from fills. No active user resting orders in P0. Background can rest limits.

**Immediate:** one aggressive sell IOC for N at t0. Expire remainder; no retry. This is baseline, not advice.

**TWAP-style:** k=min(5,N) child attempts, times t0+floor(i*(T−t0)/k) for i=0..k−1. Integer quantity floor(N/k), plus one for earliest N mod k slices. Submit each planned quantity capped at R; IOC, no automatic catch-up for expired slices. End reports unfilled qty. Simplified equal-time scheduling informed by IBKR TWAP [R14], not an institutional algorithm.

**Liquidity-aware:** transparent experimental heuristic (adaptive execution/liquidity research [R15]), NOT proven optimal. At t0 and cadence c=min(60,max(1,floor((T−t0)/10))) seconds, less than T; include final T−1 assessment if not already scheduled. If R=0 stop. If no current bid, log skip.
- K = number of remaining decision opportunities including now; pace = ceil(R/K).
- Progress p=(now−t0)/(T−t0), integer-ratio computation. Adverse-price bound w=2+floor(8*p) ticks below current best bid, 10 ticks on final decision. D=total visible bids within bound.
- Cap = ceil(D/2) until 75% of window, D thereafter. On final opportunity pace=R, cap=D. If D=0 skip. Child qty=min(R, pace, cap); submit marketable sell IOC with limit best_bid−w (clamp to positive supported price). Record actual fills/expired qty.
- Inputs: observable book, time remaining, fills, parent target. Log observed depth, limit, planned size, reason and any skip. No future data. May be worse or incomplete; no tuning that rigs winner.

These specific cadence/depth settings are engineering defaults; disclose them. No fourth policy.

### 5.3 Trace contract

Stable relative time_ns integer, sequence, event_id, kind and source external/strategy/system. Typed records:
- reference_update: prior/new mark and configured reason.
- background_add/cancel: ID, side, limit_ticks, qty, no-op/cancel reason.
- child_decision: decision_id, policy, remaining R, exact observed bid/ask and depth, reference mark, chosen pace/limit/quantity/reason. Store **pre-decision** book state and stable branch ID.
- submit: child order ID, parent order ID, decision_id, requested qty, side, IOC/limit, child arrival reference.
- fill: fill_id, original and resting-order IDs, decision_id, fill_price_ticks, fill_qty, child arrival mark, depth before/after.
- ioc_expire: child_order_id, unfilled quantity and reason.
- snapshot: mark, best bid/ask nullable, top-five levels, cumulative fills, remaining.
- terminal: actual final mark, fill total/unfilled/clock.

Include all strategy events and exact evidence book snapshots. Ordinary UI snapshots each 5 simulated seconds, plus exact decision/fill/expiry/shock snapshots. UI cursor uses closest previous snapshot; evidence uses exact recorded pre-decision state. Full background tape can stay internal or downloadable; bound payloads, never downsample away fills/evidence. Keep trace serialization outside matching microbenchmark. No synthetic evidence displayed as historical reality.

## 6. Python financial accounting — exact mathematical contract

CME official futures tick math [R7], oil hedge and basis concepts [R6/R6b], implementation shortfall [R8]. Python handles financial ledger from actual fill records only. Calculate in signed **integer cents**. The frontend never computes its own financial results.

Definitions:
- B = existing physical barrels. M=1000 barrels/contract. N=intended short futures contracts.
- F0, FT = reference futures price in ticks at decision t0 and terminal T. S0, ST = physical spot reference in ticks (= futures + constant basis in P0).
- For each actual short fill i: q_i contracts, P_i execution ticks, A_i reference ticks at that child order's arrival.
- Q=sum(q_i) completed contracts; U=N−Q incomplete contracts. C=Q×fee_per_contract_cents.
- Tick = one cent per barrel. One price tick × barrels gives cents. All math uses these units.

~~~text
physical_pnl_cents = B * (ST - S0)
short_futures_pnl_cents = M * sum(q_i * (P_i - FT))
net_pnl_cents = physical_pnl_cents + short_futures_pnl_cents - C
remaining_exposure_barrels = B - M * Q
fill_rate = Q / N
~~~

Snapshot P&L uses only fills executed by that time and the snapshot mark. Compute max drawdown as greatest drop from prior peak of the decision-anchored net P&L path, displayed in dollars. Average price is volume-weighted and null for zero fills. Show marked-to-model P&L, not realized settlement or cash flow. No margin, financing, storage, actual fee estimate, roll, expiry or delivery. Constant basis is an explicit simplification despite actual basis risk.

### 6.1 Signed hedge attribution

Benchmark: ideal intended N contracts short at common F0, no fees, a hypothetical paper benchmark not an achievable quote promise. Implement and test these exact signed components:

~~~text
planned_exposure_pnl = (B - N*M) * (FT - F0)
basis_pnl = B * ((ST - FT) - (S0 - F0))
incomplete_hedge_pnl = U * M * (FT - F0)
timing_pnl = M * sum(q_i * (A_i - F0))
execution_price_pnl = M * sum(q_i * (P_i - A_i))
fee_pnl = -C

assert net_pnl_cents ==
    planned_exposure_pnl + basis_pnl + incomplete_hedge_pnl
    + timing_pnl + execution_price_pnl + fee_pnl

implementation_shortfall_cents =
    -(incomplete_hedge_pnl + timing_pnl + execution_price_pnl + fee_pnl)
~~~

Negative contribution = loss; positive = gain. Incomplete futures hedge may produce a positive contribution if oil rises. Still report the exposure; do not automatically describe incomplete hedge as loss. Separate deliberately unhedged inventory from failed execution of intended N. Timing and price gap must NOT be double counted. Shortfall is signed relative to paper benchmark; can be negative. Basis component zero in P0; explain constant-basis assumption. These are simplified hedge-oriented adaptations of established cost attribution. Reference mark is not guaranteed executable mid/price. Do not label all execution difference as permanent market impact.

### 6.2 Diagnostic evidence

Return every contribution as typed record: category ID, signed cents, human label, formula inputs, relevant recorded event IDs, eligible pre-decision checkpoint IDs, deterministic explanation.

| Component | Evidence |
|---|---|
| Planned exposure | configured inventory B, intended N; decision and terminal marks |
| Incomplete hedge | intended N, actual fills Q, expired/skipped decisions, remaining U, terminal price; evidence of no depth, bound, or policy timing as recorded |
| Timing | F0, child arrival A_i, time, qty and decision/fill IDs |
| Execution price | A_i, actual fill P_i, resting depth and fill qty |
| Fees | configured fee and actual filled qty |
| Basis | documented starting/ending basis; constant in P0 |

Evidence linked to actual simulated records only. Distinguish incomplete due to thin depth from limit cap/strategy never submitting; do not invent explanations. Every link must resolve to real evidence. Template-based explanation and exact math are sufficient. No AI required or allowed to hallucinate explanations. Positive or zero outcome is valid; don't create fake failure.

### 6.3 Golden fixture A (must test through actual matching and ledger)

- Physical 10,000 barrels; target 10 futures; t0 $80 (8000 ticks), terminal $78 (7800 ticks); basis=fee=0.
- At parent decision, only executable bid is 8 contracts at $79.90 (7990 ticks); Immediate IOC requests 10, matches 8, expires 2. A_i=8000 ticks. Record underlying fixture orders and fills.
- Expected physical −$20,000; futures +$15,200; net **−$4,800**, integer cents −480000.
- Expected planned exposure 0; incomplete −$4,000; timing 0; execution price −$800; basis and fees 0; exact reconciliation.
- A hypothetical full 10 fills at average $79.79 would yield −$2,100. DO NOT present this as computed counterfactual unless a real configured tape and branch generate those fills. Use actual results, including worse outcomes.
- Known-answer fixture is optional user-facing demonstration only if clearly labelled synthetic test fixture and run by actual engine. The default generated scenario may give different results.

## 7. Interactive counterfactual replay (P0 signature feature)

Not just starting a different run from time zero. Implement a distinct checkpoint workflow informed by ABIDES controlled comparisons [R10a] and Tradefloor branch/replay [R16].

### 7.1 Correct semantics

- Eligible branch from chosen original run = recorded **pre-decision** boundary immediately before a strategy decision/child order/skip. Not after a fill; preserve original prior actions.
- Rewind to the same timestamp, initial/current book with priority/quantities, actual previous user fills, remaining parent quantity, original inventory, reference mark and original deadline. User strategy uses IOC, so no resting user orders to migrate.
- Keep exact original prefix and entire original EXTERNAL tape (including future events). Only replace the future user policy. Future book state, prices paid, fills and residual exposure may differ. Never regenerate tape/seed or reset prior fills.
- Replan changed strategy using remaining R, branch time as the new policy start and original deadline T. Original parent N and common original t0 still drive financial comparison. Remove only obsolete future original policy events; do not remove external events. If no remaining hedge, show branch unavailable rather than over-hedging.
- No-intervention control must continue original policy/scheduler without resetting it and reproduce original result exactly. Same policy re-init from fork can change schedule, so do not treat that as no-op.
- Hindsight is explicit: a user selects branch after inspecting original outcome; this is a postmortem hypothetical experiment. Automated decisions cannot use future input. No guarantee real market would behave similarly. The previously implemented v1.5 view supports one alternative branch at a time. Approved v1.6 (§9.9.2) permits two independent alternative branches from the same selected original checkpoint using the same single-alternative endpoint; neither branch is a descendant of the other. No arbitrary or nested tree.

### 7.2 Deterministic prefix implementation

1. Load canonical same config and immutable external event tape; verify digest.
2. Re-execute original policy/events from start to exact requested pre-decision key. Stop before selected decision. The boundary is after its same-time background events and before any strategy action.
3. Verify parent result digest and canonical prefix digest, including sequence, prior fills, queue ordering/quantities, book state, reference mark, pending scheduler/cursor and remaining parent qty. Preserve state; don't copy raw iterators. Invalid or stale checkpoints rejected.
4. Continue with chosen alternative for remaining quantity, replan its child decisions, retain original external cursor and tape. Produce full outcome and fresh IDs (keep prior event IDs stable).
5. Return provenance (original config/market tape/result digests, checkpoint ID/time, prefix digest, prior filled qty, alternative policy). Python re-accounts both from common t0, including prefix fills. Check signed contribution deltas sum exactly to net difference. Do not present a full restart with altered previous fills as a fork.

### 7.3 User-facing comparison

From diagnosis, offer “Rewind & test another strategy” at relevant evidence. Show preserved time, market, seed, already-filled and remaining contracts/deadline. Choose either of the other two policies. On run, show original and alternative synchronized with common origin and branch timestamp; prior lines overlap exactly. Compare both outcomes and explain differences in actual fills and financial components. No predetermined better strategy. A branch that improves P&L but leaves more exposure is a trade-off, not an automatic recommendation. In v1.6, allow a user to request both alternatives from this exact boundary, inspect their aligned financial outcomes beside the unchanged original, and select just one alternative for the existing detailed evidence/waterfall and charts (§9.9.2).

## 8. Data interchange, API and safeguards

C++ CLI takes one versioned JSON request (mode=compare, branch, or named fixture) on stdin; emits one structured JSON response on stdout; diagnostics to stderr. Parse bounds, reject malformed input, use consistent nonzero exit on structured failure. Proposed response contract (define checked-in exact Pydantic and TypeScript schemas in phase 0):

~~~json
{
  "schema_version": 1,
  "model_version": "1",
  "scenario_config": {},
  "market_tape": {
    "seed": 42,
    "generator_version": "1",
    "tape_digest": "computed",
    "event_count": 0
  },
  "runs": [
    {
      "run_id": "immediate",
      "policy": "immediate",
      "decision_time_ns": 0,
      "deadline_ns": 0,
      "initial_mark_ticks": 8000,
      "terminal_mark_ticks": 7800,
      "decisions": [],
      "fills": [],
      "events": [],
      "snapshots": [],
      "eligible_checkpoints": [],
      "filled_contracts": 0,
      "unfilled_contracts": 0
    }
  ]
}
~~~

Shape only; placeholder counts/timestamps are not actual results. Add branch metadata as specified §7; C++ raw trace has no invented financial values. Include (or internally retain) stable canonical tape/prefix material for computing SHA-256 digests, not just counts.

Python enriched per-run accounting contract:
~~~text
physical_pnl_cents, short_futures_pnl_cents, net_pnl_cents,
intended_contracts, filled_contracts, unfilled_contracts,
remaining_exposure_barrels, fill_rate, average_sell_price_ticks (nullable),
implementation_shortfall_cents, max_drawdown_cents,
pnl_path[{time_ns,net_pnl_cents,remaining_exposure_barrels}],
attribution[{id,label,signed_cents,formula_inputs,event_ids,
             checkpoint_ids,explanation}],
reconciliation_ok
~~~

| HTTP endpoint | Request | Response |
|---|---|---|
| GET /health | none | service/model/schema status |
| GET /api/v1/presets | none | config defaults, contracts, units, synthetic notice, source links |
| POST /api/v1/runs | ScenarioConfig or explicit supported golden fixture identifier | 3 policy outcomes, enriched ledger/evidence, digests, checkpoint manifest |
| POST /api/v1/branches | same validated config/fixture, original policy/result digest, checkpoint ID, alternate policy | verified actual original/alternative results, branch ancestry, summarized signed deltas |

Stateless branch: reconstruct original server-side, validate against digest, refuse mismatch. Canonical JSON hashing: stable key ordering, stable array order, compact UTF-8, integer model values, exclude wall-clock/benchmark fields; Python hashlib SHA-256. Ensure hashes cover actual queue state, order stream, cursor and fills. Export matching models/interfaces from one schema source or test their synchronization. Use relative ns within duration presets (safe integer in JS); avoid unsafe epoch ns conversions. Native inputs validated separately. 
- Input validation errors 422; stale/provenance mismatch 409; unavailable engine 503; timeout 504. JSON error type/code/message; no secret or stack traces surfaced to user.
- Execute via subprocess with list args, shell=False, fixed controlled executable, startup/operation timeout, bounded input/events/output/concurrency. Run blocking work outside async event loop. No user-supplied paths/commands. Serve locally with verified same-origin configuration; cloud hosting only after platform availability and cost/credential approval. No keys or actual trade access.

## 9. Website UX specification — approved task-focused presentation revision (v1.3)

**Product positioning:** a professional commodity hedging learning and experimentation workbench for finance/financial engineering students, trainee commodity traders and trading developers. Not a general financial-literacy game, live trading tool or institutional production system. One workflow only; no separate beginner/pro modes, onboarding wizard, generic trading course, or duplicated dashboard. Preserve industry terminology, with brief contextual definitions and readable units.

The approved v1.3 revision builds on the partial v1.2 implementation at commit `d3f624d3f7091247148bb4f6886fa2924d18e246`. It prioritizes hackathon **Presentation & Clarity** while making the signature evidence-linked diagnosis and same-market replay more discoverable for Creativity & Innovation, Execution & Functionality and Practical Impact & Relevance [R1, R2]. Follow Rotman decision cases [R29], TT fill-level diagnostics [R30], overview-first visualization [R31], progressive disclosure [R21, R32], semantic accessible controls [R33], and the existing chart/waterfall references [R20, R22]. Apply dashboard reading-order research [R36], adjacent comparable data and row actions [R37], shared React state [R38], and Devpost's working-demo guidance [R39]. Essential results, causal interpretation, selected evidence and the next action must be visible without expanding details; advanced calculations and raw IDs may be disclosed on demand [R32]. These sources inform the interaction patterns; do not copy proprietary interfaces or claim validated user benefits before testing.

### 9.1 One coherent workflow and visual hierarchy (P0)

The user's questions define the stages: **Configure → Compare → Investigate → Replay**. Implement four focused, directly navigable views within one existing React workbench. Configure remains the setup; Compare and Investigate must no longer be one long scroll page with diagnosis below the chart. Replay remains its own view. Each stage has an active accessible navigation state, a prominent next action and direct return/navigation to previously available stages. Do not introduce a second mode, compulsory tutorial, new routing framework or parallel application. Use shared state in the existing parent/component tree [R38]. Preserve config, selected strategy, evidence selection, checkpoint and original run when moving between relevant stages. Existing setup/market replay/diagnosis/branch components can be refactored in place; do not rebuild the engine, API or ledger. The UI must always use actual server results.

- A consistent workbench header with WTI/CL and visible “Synthetic market — hypothetical execution” notice; clear current stage and return/back controls. One prominent next action at a time; no duplicate headings, decorative numbering or unnecessary explanatory paragraphs.
- Prioritize outcome, cause and next action; show compact cards/tables and readable, aligned currency values. Retain the existing restrained navy/teal/neutral visual identity unless a measured usability issue justifies changing it. Signed values, words and labels communicate gains/losses; never rely on color alone. Use meaningful contrast, keyboard/focus support, responsive layouts and semantic tables/buttons [R33].
- Short explanations adjacent to unfamiliar terms (hedge, CL, P&L, remaining exposure, IOC, shortfall, TWAP), not a glossary wall. Keep the original professional terms. Raw formulas, event IDs, replay hashes and rarely used settings can be expanded; the important evidence, selected contribution and replay action must not be hidden behind nested controls. Avoid more than two levels of disclosure [R21, R32].
- Use existing React/TypeScript/CSS and pinned Lightweight Charts; implement small contribution/coverage bars or signed waterfall with accessible HTML/CSS/table alternatives. Plotly waterfall [R22] is a visual reference; do not install Plotly solely for simple bars. UI/UX Pro Max, Vercel React Best Practices and Playwright skills (§0) apply. Add axe-core Playwright checks only after confirming compatibility; no new major UI framework or unnecessary dependency.
- All monetary summaries and conclusions are derived from server accounting/trace data, not hardcoded demo strings. Document signed values in USD and distinguish a gain from a reduction in remaining exposure; neither alone proves a strategy is preferable.

### 9.2 Configure — “What am I trying to achieve?”

- Start with the one-sentence objective: analyze how selling futures against existing physical oil inventory performs under a simulated market shock. Clarify that a short futures position can offset a declining oil valuation; the user is not buying physical oil or placing real trades.
- Show user inputs in two compact groups: physical inventory (barrels), target short futures (CL contracts), equivalent target barrels/coverage; scenario and replay duration, shock direction/size as applicable. Explain that 1 CL contract represents 1,000 barrels, target coverage is a planned quantity not an executed hedge, and replay duration is an execution window rather than a physical holding period.
- Display/edit price shock in USD/barrel (200 ticks = $2.00); preserve exact validated integer tick/cents API units internally. Accept exact decimal cents/ticks using string parsing or an equivalent checked decimal conversion; reject invalid precision and out-of-range values instead of silently rounding. Preserve editable input text while typing; show tick increments and validation errors. Keep seed, initial price, basis and fees in an expandable Advanced inputs section; preserve all existing options and constraints.
- Provide one brief factual scenario-specific description beside the selector, derived from the actual generator: normal, inventory shock, and liquidity crisis. No long tutorial or unverified market claim. Include the example's distinct fixed configuration (5 minutes, 10,000 barrels, 10 CL) without silently changing custom defaults; selecting the example runs the actual fixture, not the currently edited fields. Keep the EIA source/schedule as distinct optional context, never present as an actual historical order tape. Primary “Run comparison” calls real API; clearly identified secondary “Run example” (accessible description: controlled synthetic Golden A, 5-minute execution window) runs the existing Golden A fixture (known-answer synthetic controlled test), not another mode or a hardcoded presentation. Show loading/errors and allow correction.

### 9.3 Compare — “What happened?”

- ABOVE charts: selected policy name; outcome summary with final net marked P&L, completed X/N contracts and percent of intended hedge; remaining physical exposure in barrels; signed execution shortfall and concise interpretation. Show physical inventory P&L and short futures P&L/fees from authoritative ledger where useful to explain net outcome. Do not call target completion percent physical inventory coverage when the hedge target is partial.
- Present the same three strategies on a common comparison table (or compact cards on narrow screens) before timeline: short one-line policy descriptions (Immediate: one attempt; TWAP-style: scheduled equal-size slices; liquidity-aware: adjusts child orders to visible depth and time), actual filled/target, residual barrels, net P&L, signed shortfall and drawdown. Use compact aligned completion bars and exact X/N and percentage, existing HTML/CSS and accessible numeric labels; optionally place secondary shortfall/drawdown in an expandable table-area detail if it stays discoverable. Keep all metrics available. No “best strategy” badge based solely on P&L. Allow selecting any of the three and investigating it.
- Move the chart/order book into an explicitly titled secondary market-replay section on Compare, accessible without competing with the summary and primary investigation action. A clearly labeled compact disclosure or direct jump is acceptable; no chart-only requirement to reach Investigate. Distinguish clearly labeled **final results at deadline** from **replay state at selected time**; do not show terminal quantities or P&L as if they apply at the current scrubber timestamp. Keep selected-time book, executed quantity, exposure and P&L synchronized using authoritative snapshots (pre-decision state or explicit post-event state). Label timestamps and before/after states; a book emptied by an order is not evidence that no bid existed before the order.
- Keep chart panes separate for USD/barrel, USD P&L and contract counts where relevant; visible labels, exact event markers, cursor and timeline controls. Retain play/pause, 1x/10x/30x, seek, decision steps, skip to deadline, accurate event navigation, empty states, and required TradingView credit. Mark unfilled IOC quantity as an expired/cancelled order remainder, not futures contract expiry.
- Prominent “Investigate selected strategy” opens and focuses the dedicated Investigate view directly after the comparison table and before the timeline. Selecting a policy updates all summary and investigation context; show selected policy, scenario/seed and final deadline consistently. Do not make a user scroll through a chart to start diagnosis. Timing/selection changes must never mutate the completed simulation.

### 9.4 Investigate — “Why did this happen?” (signature feature)

- Lead with selected policy and deadline, reconciled net P&L, and a concise, sign-aware, deterministic explanation of the most material relevant contribution(s). Show cause → observed execution → monetary impact together, not just adjacent unrelated panels. By default highlight the largest absolute nonzero contribution (stable tie order; if all zero, explicit neutral state). A user-selected contribution remains selected when returning to the original run. No AI-generated or guessed cause. Display a signed waterfall or clearly labeled proportional contribution bars with correct total, accessible numeric values and the six categories: planned exposure, incomplete hedge, timing, execution price gap, fees, basis. Nonzero values prominent; retain all six including zero/positive values. Show all six labeled accessible amounts (zero rows may be compact). Use a common absolute scale and sign/direction labels; do not treat signed contributions as percentage shares of net when gains and losses offset. A positive incomplete-hedge contribution must still disclose the unfilled target and exposure.
- Golden A known-answer example only: net −$4,800, incomplete hedge −$4,000, execution price gap −$800. A sell order requested 10 contracts at decision 02:05, eight were available at $79.90 and two IOC remainder contracts expired. Show requested 10 CL → executed 8 CL → unfilled 2 CL; 2,000 unhedged target barrels × −$2/barrel = −$4,000, and 8 × 1,000 × ($79.90−$80.00) = −$800. Label quantities as selected child order or full hedge, as appropriate; no mixing them. For other cases, generate concise contribution-specific cause/observation/impact from existing authoritative signed attribution, exact formula inputs and linked trace; never attribute all incompletion to liquidity unless evidence supports it (e.g., price bounds, skip, scheduling; planned exposure is a distinct attribution category). Positive incompletion still carries risk. Show these only when actual selected API results match; do not embed as runtime defaults. Physical P&L −$20,000 plus futures P&L +$15,200 reconciles to net −$4,800; contribution decomposition is a different view of the same total, not additional losses.
- On selecting a contribution, show its amount, human-readable reason and inline order/fill/expiry/skip evidence with exact timestamp, requested/executed/expired quantity, reference/execution price and before/after book where applicable. Use descriptive event labels (order decision, fill, IOC remainder, reference-price change) with raw IDs available. Place the selected pre-decision book and verified timestamps beside the explanatory finding, not hidden behind a formula or event ID. If the active contribution has no associated eligible checkpoint or evidence, clear unrelated selected decision/book and show an honest empty state; clicking a different event must not silently change the selected fork to an unrelated checkpoint. Clickable links seek to matching timeline and pre-decision book. Preserve underlying traces, exact formula inputs and per-fill math in expandable details; no invented explanation for a zero or absent event.
- Clearly show eligible pre-decision checkpoint(s). Primary “Rewind & test another strategy” leads to the branch, with selected decision and preserved fills/history. If no eligible checkpoint/remaining target, explain why rather than forcing a branch. Preserve evidence selection when returning.

### 9.5 Replay — “Would a different decision perform better?”

- Keep professional heading “Counterfactual replay” plus brief plain-language question. The completed analysis is a focused view; top-level comparison and delta explanation must precede any charts. Use aligned rows for metrics with original and evaluated alternative columns and signed change, not separate unaligned cards. Show which decision is replaced, original policy, original deadline, already-filled and remaining contracts, same external tape/seed, alternate policy selection, and primary “Run alternative”. On changing the selection, clearly distinguish the pending choice from the last evaluated outcome; never mislabel stale branch results.
- Lead completed result with side-by-side original and alternative net P&L, actual hedge completion, residual exposure and signed deltas; concise evidence-derived interpretation of improvements, worse results, ties and mixed trade-offs. Distinguish number of fill events from number of executed contracts. No prescriptive winner or automatic recommendation.
- Golden A example only: original Immediate −$4,800, 8/10 contracts filled, 2,000 residual barrels; actual TWAP-style fork −$16,200, 2/10 filled, 8,000 residual barrels. Delta −$11,400 net and +6,000 residual barrels. Explain why from the actual branch attribution deltas: incomplete-hedge contribution −$12,000; execution-price contribution +$600 (smaller execution price loss); other four $0; signed total −$11,400. Do not hardcode the example in runtime. For arbitrary branches, show material signed delta components derived from `attribution_deltas_cents`, reconcile sum exactly to `net_pnl_delta_cents`, distinguish exposures from monetary deltas, and retain all six in the full table. Link explanation to actual changed decision/fills when supported. When the evidence is insufficient for a causal statement, describe observed differences only. Show only results returned by real API. An alternative performing worse is valid.
- Synchronized charts after the summary AND signed change explanation, with shared prefix and fork marker; selected time clearly oriented relative to final outcomes. Keep complete signed delta table, exact evidence and replay identity hashes available. State same-market/prefix verification only if verified by branch response. Return to original Investigate preserving selected policy, contribution, evidence event, cursor/phase and eligible checkpoint; rerun/replace alternative, handle loading/error/stale response. Distinguish pending alternate selection from last evaluated policy; label old result explicitly until new result is returned or hide it. Shared external tape and prior history do not mean identical post-fork order book states. Count fill events separately from filled contracts. No nested branches or simulated improvement.

### 9.6 Implementation map and redesign acceptance gate (P0)

Refactor current `frontend/src/Setup.tsx`, `Workspace.tsx`, `Diagnosis.tsx`, `Branch.tsx`, `Charts.tsx`, `OrderBook.tsx`, `format.ts`, `main.tsx`, `style.css` as applicable; reuse API schema/client and same native/Python implementation. Existing test files `frontend/tests/workflow.spec.ts` and `personas.spec.ts` must still cover their original semantics after label changes; extend instead of weakening assertions. Verify current source paths before editing. `main.tsx` owns the stage and context that must survive view transitions; keep ephemeral state local if safe. `Workspace.tsx` handles Compare; reuse `Diagnosis.tsx` for dedicated Investigate; `Branch.tsx` moves terminal comparison and delta interpretation above `Charts`. `format.ts` can contain pure deterministic presentation helpers, no accounting changes. Existing React 19.1.0, Lightweight Charts 5.0.8, CSS, Playwright and axe-core suffice. Do not install a new component/chart library or new framework. Use existing skill stack and preserve raw evidence.

- [ ] Four focused navigable stages, one workflow, accurate active stage and prominent next action; Compare and Investigate are distinct views (not a long page); direct navigation and return preserve run, selection, cursor, event and checkpoint; no duplicated mode or compulsory tutorial.
- [ ] Configure shows purpose, CL units, target coverage, dollar shock/tick conversion and real validation; existing default example and custom simulation both remain accessible.
- [ ] Compare shows actual policy outcomes, residual exposure and completion ahead of charts; price/P&L/units clear; terminal vs time-selected values never confused.
- [ ] Investigate shows six signed components, most material default, cause → observed execution → monetary impact, matching event and pre-decision book above advanced details; verifies Golden A 10 → 8 → 2 and −$4,000/−$800. Test zero, positive, timing, planned exposure, price limits/no bids and unrelated/no checkpoint cases; no false causal attribution. Expandable formulas, selection and navigation work.
- [ ] Replay presents original/alternative outcome and reconciled signed component differences BEFORE charts, Golden A −$12,000 + $600 = −$11,400; actual completed contracts and residual barrels; shared prefix/market, before/after and pending vs evaluated selection identity correct; stale/error and return context tested; no misleading “improvement” when alternative worsens or when effects conflict.
- [ ] Run real API/engine with golden, generated positive/negative/zero/no-fill/under-hedge and alternate outcomes; financial reconciliation and original branch/engine gates unchanged. Test resize/mobile (390px), normal desktop (1440px), keyboard/focus, contrast, loading/error/retry and no console errors; retain actual screenshots and add scoped axe tests if supported [R34].
- [ ] Compare the latest runnable v1.2 baseline `d3f624d` with v1.3 through scripted Playwright persona walkthroughs (retain older `719d485` captures separately), record before/after screenshots, observed friction/severity/reproduction, fixes and reruns in a clearly labeled redesign section of docs/results/usability.md. These are not human feedback. Prepare/run human protocol as specified in §10 only with real consenting participants.
- [ ] Re-audit actual BUILD.md v1.3 gates, documentation and demo after implementation. Do not claim completion solely from this specification or previously passed tests.

### 9.7 Approved v1.4 — visual diagnosis, replay and contextual learning (P0)

**Implementation status:** v1.4 implemented and pushed, including mobile reflow fix at `a53ba71706faa50fb668e97736623e3b8c8d19b9`; see PROGRESS.md and docs/audit.md for evidence and remaining items. Base: `639313be2982d583823996a545b02bb953cd2532` (v1.3 with the replay-table focus fix). This section records the v1.4 UI contract (refined by §9.8); it refines §§9.4–9.6 without replacing their functional requirements. Preserve all four stages, professional workbench positioning and genuine evidence-linked branch workflow. No alternate beginner mode, separate course, AI tutor, new strategy, new data feed, engine/accounting/API/schema change, or dependency upgrade. No simulated historical event evidence: the market/order records are synthetic; external CME/EIA sources explain the domain, not the simulated outcome. Optimize for a judge seeing the key finding in seconds and a learner being able to inspect actual calculations at their own pace. The design is a research-informed hypothesis, not a measured improvement or predicted win probability.

#### 9.7.1 Investigate — show the failure, its evidence, and its dollars

- Preserve the signed six-component list and selected contribution. The primary finding panel should have a visually dominant contribution name and signed USD impact, a concise deterministic reason, then compact visual evidence and the calculation. Keep the relevant pre-decision book and timestamp immediately beside that evidence on desktop; stack together on narrow screens. Avoid repetitive headings and duplicate long textual summaries. The rewind action is prominent, below the evidence, not buried beneath raw records. Use salience, grouping and comparable quantities [R36], details on demand [R31/R32], and fill-level diagnosis [R30].
- For incomplete hedge, show clearly labeled target/requested, executed and unfilled quantities (CL), and a proportional completion bar: filled / target, with exact quantities and percentage. If child-order data is shown, label it separately from full hedge totals; expired IOC remainder is not the same as full-hedge unfilled quantity in a multi-order run. Keep quantity units adjacent. Golden A: full hedge 10 target / 8 filled / 2 unfilled (80%); selected child at 02:05 requested 10 CL, 8 available and filled at $79.90, 2 expired. Pre-decision book shows 8 CL bid at $79.90. Put the worked monetary equation directly beside the selected visual: 2 unfilled CL × 1,000 bbl/CL = 2,000 unhedged target barrels; 2,000 bbl × −$2/bbl ($78 − $80) = −$4,000. Show actual sign and USD/bbl units.
- Other contributions need evidence appropriate to the mechanism, not a generic completion bar: planned exposure (physical inventory vs target barrels), timing (decision reference vs fill-time reference), execution price gap (fill-time reference vs execution price and quantity), fees (actual charges and filled contracts), basis (modeled physical/futures reference difference; constant basis in v1). Exact formulas in §6 and API evidence prevail. Use compact labeled values and equations; avoid asserting causality absent matching records. For zero, positive, no-fill, missing evidence/checkpoint or mixed child orders, display honest states; do not fabricate a visual/fill/price. A positive incomplete contribution is not full protection. Planned exposure and unfilled targeted exposure remain distinct; residual barrels include both. Avoid division by zero; if percentage is undefined, label it not applicable.
- Keep the underlying recorded events, IDs, exact formula inputs and per-fill math in existing accessible details, with existing seek/checkpoint and no-eligible-checkpoint behavior. Do not remove the physical/futures reconciliation or six signed components. Use existing backend outputs, exact integer-cent values and deterministic formatting. Worked examples and concise explanatory text next to relevant graphics follow IES guidance [R40]; the single Golden A example is a test oracle, not hardcoded UI data.

#### 9.7.2 Replay — outcome first, explain the difference visually

- Preserve original policy/checkpoint/remaining target/deadline/tape controls. Above charts, create one compact aligned result block with original and evaluated alternative values, a prominent signed net P&L delta, residual exposure delta and completion bars with exact filled/target CL and percentage. Label original and alternative consistently (original teal and alternative purple, matching chart lines/legend; don't use those hues to encode gain/loss). Use text/explicit signs and direction for positive, negative, tied or mixed results [R33/R37]. Show current pending selection separately from last evaluated result, never relabel a stale result. Keep fill event count distinct from filled contracts.
- Golden A oracle: Immediate −$4,800, 8/10 CL (80%), 2,000 bbl residual; TWAP-style alternative −$16,200, 2/10 CL (20%), 8,000 bbl residual; signed change −$11,400, +6,000 bbl. State the result is worse in this scenario, not a general policy recommendation. Handle gains/ties/mixed exposure vs P&L without claiming improvement when unsupported.
- Replace the visually dense leading delta table with a **signed contribution waterfall** (simple HTML/CSS with accessible textual/numeric equivalent; Plotly design reference [R22], not a package to install). It must sit between outcome and timeline. Read the six exact values of `attribution_deltas_cents` in stable accounting order; start at $0, add each nonzero signed delta cumulatively, end at the independently reconciled `net_pnl_delta_cents` anchored at zero. Use a common signed USD scale that includes zero, intermediate extrema and total, with connectors or clear running endpoints and legible direct labels. Gains and losses can offset or cross zero; don't plot absolute amounts as net shares or a percentage of net. Zero categories can be summarized, but the full six-row original/alternative/delta table remains reachable via an accessible details disclosure; all-zero waterfall has an explicit neutral state. Show exact signed dollar values independently of color; no misleading rounding, clipped axes, invented causes or double-counted net. Golden A: −$12,000 incomplete hedge → +$600 execution gap = −$11,400 total; four zero deltas. If sum differs, surface reconciliation failure, never silently alter the totals. Preserve underlying evidence and replay identity hashes. The waterfall is an explanatory visual for genuine branch values, not a calculator that replaces §6.
- Retain one concise sentence on the material observed difference, same market/history verification only when server-confirmed, and note that later order-book states can differ. Put original/alternative detailed tables after the headline visual (collapsed by default if duplicate, accessible at all sizes), then synchronized replay, keeping the existing §9.5 behavior. Do not duplicate every metric in multiple primary sections.

#### 9.7.3 Finance terminology in context (no separate learning mode)

At the point of use, provide optional accessible details or inline expandable definitions for hedge/CL, incomplete hedge, IOC (immediate-or-cancel; unfilled order remainder cancels, not futures expiry), execution price gap, TWAP-style, signed implementation shortfall as defined in this model, and basis risk. Use existing `details/summary` or equivalent keyboard-accessible pattern [R32]; short definition, relevant actual example or formula when available, and a link to authoritative references [R5–R8/R14/R30/R41]. Keep material facts in the primary panel; optional explanations cannot hide the evidence needed to complete a task. Explain a producer's short hedge offsets a decline in inventory value using futures gains; it is not guaranteed protection or a trading recommendation. Real physical/futures prices may diverge; constant basis is a model limitation, not proof of zero real basis risk. Match model semantics (before fees, reference mark, exact price and units). No generic finance course, separate beginner UI, mock historical source or external data request. Teach through the actual case and cited definitions [R40].

#### 9.7.4 Synchronized timeline: fix the visible-range/layout problem

Owner screenshot of v1.3 Replay showed the 00:00–05:00 data squeezed toward the right with a large blank plot area. Root cause is not established. Inspect `frontend/src/Charts.tsx`: the existing call to `timeScale().fitContent()` after data setup may not be sufficient. Reproduce on actual running baseline: initial chart dimensions, sparse time points, visible/logical range, container reflow/resize, seeking and new branch; record diagnosis. Keep installed Lightweight Charts **5.0.8**; use the 5.0 documented time-scale API [R42], not newer-only `rightOffsetPixels` (5.0.9). 
- Initial/default full view and new evaluated branch fit the actual replay start to deadline and use the available plot width without excessive blank leading/trailing space. All synchronized panes use common time range; fork/event markers and axes remain legible. Add an accessible **Fit full timeline** control using `fitContent()` or correct supported API if evidence shows the logical range needs adjustment. Resize/reflow should preserve valid usable range; deliberate user zoom should survive normal time-slider seeking/playback (no fit every seek). Refit on an explicit control or new run/branch; handle sparse real points without adding fake observations or interpolated prices. Keep selected time distinct from deadline outcomes and retain cursor, credit, legend, zoom/seek and shared-prefix semantics.
- Check actual start/end and visible range on desktop and narrow mobile, including after navigation, resizes and branch changes. Document actual before/after screenshots and numerical layout/range observations; if screenshot issue cannot be reproduced, record actual behavior and what was verified instead of claiming a fix.

#### 9.7.5 Implementation and acceptance checklist

Use §0 skills automatically: UI/UX Pro Max for visual hierarchy, accessibility and responsiveness; React Best Practices for existing state/derived values; Ponytail for minimal in-place changes; Playwright skill plus checked-in real-browser tests; systematic-debugging and verification-before-completion; Graphify CLI if installed/available for local impact analysis, not a server requirement. Record unavailable tools and fallback, no skill-installation detour. Verify current file names before changes. Focus `Diagnosis.tsx`, `Branch.tsx`, `Charts.tsx`, `style.css`, shared `format.ts` and existing components/tests as needed. Existing Compare/configure are retained; only shared contextual definitions/chart correction may touch them. Keep React/TypeScript/CSS and pinned packages. Do not rework all stages.

- [ ] Real Golden A: visually verify quantities, 80% and −$4,000 calculation, matching pre-decision book, −$800 price gap. Replay shows aligned outcome, exact completion/exposure, signed waterfall with −$12,000/+ $600/−$11,400 and accessible full breakdown before/alongside timeline as specified.
- [ ] All six contribution panels preserve authoritative inputs; actual generated positive, negative, no-fill, under-hedge, mixed and late-checkpoint cases have correct signs/units, evidence and branch identity. Test presentation helpers with directly supplied signed values for zero/cross-zero/positive/negative/tie/reconciliation failure if real-run edge cases are unavailable; clearly label these as component/helper tests, not observed market results. No altered real API outputs or invented causality.
- [ ] Accessible inline definitions and external references; use keyboard, correct focus, contrast, screen-readable text/table, no color-only meaning, no page-level horizontal overflow. Retain named, focusable scroll table wrappers at 320/390px; test desktop 1440px and mobile 390px plus 320px probe. Existing pending branch, error/retry, return state and keyboard/axe tests remain passing.
- [ ] Reproduce/instrument timeline, check default/fit range start/end and pane width, explicit fit after zoom, seek/play without resetting zoom, resize, navigation, alternate run, sparse data and marker/attribution visibility.
- [ ] Follow testing.md, capture baseline and revised views under `docs/results/redesign-v1_4/`, log exact checks/friction and reruns with commit/environment in usability.md. Run full existing native/Python/frontend/Playwright and release/CI gates; don't weaken assertions. The baseline CI [run 50487537811](https://github.com/kang889/TradeStress/actions/runs/50487537811) passed 16 browser tests and 21 Python tests but failed container health/same-origin smoke (curl exit 56, connection reset); investigate and reverify independently of UI work, with logs/readiness evidence and minimal fix if necessary. Never skip the smoke check or declare green CI before actual success. Human pilot and judge rehearsal remain owner-dependent; do not fabricate results.
- [ ] Update audit, progress, README and demo to describe what was actually implemented and measured. Verify the demo story is loss → evidence → alternative → exact difference, within the existing 60–90 s target after rehearsal. Completion requires all applicable new and existing gates with explicit remaining limitations.

### 9.8 Approved v1.5 — make the relationships readable (P0)

**Status: implemented and verified locally and in CI.** v1.5 commit `59f3b0cb28451063772836c01624b03514a2a66b` passed [GitHub Actions 50815691599](https://github.com/kang889/TradeStress/actions/runs/50815691599) on 21 December 2026. [Local verification](docs/testing.md#v15-focused-regression). Human pilot and recorded submission remain pending; §9.9 is the next approved work.

The 21 December owner-led walkthrough of Golden A and a generated liquidity crisis exposed five comprehension/discoverability problems despite the previous visual improvements. This is qualitative feedback from one owner, not controlled pilot results. Goal: a professional, readable judge/recruiter/trader-facing tool, NOT a beginner mode, course, tutorial or a new model. This is the v1.5 presentation contract; retain §§9.1–9.8 except where the approved v1.6 additions in §9.9 supersede prior single-branch/context-only restrictions. Use one interface, same four stages, actual API/native engine, existing React/TypeScript/CSS and Lightweight Charts 5.0.8. No engine, ledger, policy, schema/API or dependency change. Keep work tightly scoped, no broad redesign, extra simulated persona battery or large screenshot collection.

#### 9.8.1 Time context and explicit scenario

- Rename Configure's **Execution window** to **Simulation duration**; hint: elapsed simulated time from start to deadline; hedge decisions begin later. Do not change duration or scheduling semantics. Show actual start (00:00), first trade decision and deadline with a compact labeled timeline/strip on Compare and Replay, and concise consistent context on Investigate. During Configure, show duration and explain trade start is determined by the model; do not invent the start before a run unless computed directly from verified existing configuration semantics. For Golden A and 5-min liquidity crisis seed 42, 00:00 start, 02:05 first decision, 05:00 deadline; actual available trading period 2m55s. Use elapsed mm:ss (or unambiguous hours/minutes/seconds if needed), not wall-clock times. Indicate selected time separately from deadline outcomes; fork time may be later than first decision. Keep the synthetic/controlled fixture labeling.
- Use clear short policy descriptions: Immediate = one full-target attempt; TWAP-style = scheduled slices; Liquidity-aware = adaptive quantities within available bid depth, price bound and time/remaining target. Retain finance vocabulary; do not suggest strategies forecast or cause the reference price to move. Run example remains an independently specified fixed test; normal Run comparison generates a synthetic dynamic market. [R21/R36/R43]

#### 9.8.2 Actual strategy execution timeline

- Next to/below the existing comparison table, show a compact common-time-axis visual of the recorded execution opportunities for all three strategies (each independently experiences the same external tape, not competing with each other). Use data from each Run.decisions, events (Submit/Expiry) and fills; use decision_id to aggregate fill_qty across partial fills. Distinguish scheduled/planned requested quantities, actual submitted quantity, successfully filled and unfilled IOC remainder. For a skipped opportunity (e.g. no bid), label it as no order submitted, not a cancelled order. Preserve exact timestamps and quantities; label partial fills explicitly. Do not fabricate an opportunity, price, order or interpolated market observation. Keep an accessible text/table detail for exact quantities and events (keyboard/touch as well as mouse, no color-only meaning). For dense longer runs use compact grouping/overflow/detail disclosure without dropping underlying data; no overlapping labels. Show actual decision/trade-start/deadline, with shape/text for full/partial/no execution. The existing comparison table remains the primary outcome comparison, not three separate dashboards; no extra trading strategy. [R30/R37/R43/R44]
- Oracle Golden A: Immediate requested 10, filled 8 and cancelled 2; TWAP first slice requested/filled 2, later opportunities fail to fill; Liquidity-aware first submitted/filled 1, later opportunities have no bid. Verify all plotted decisions/times and statuses directly from real trace rather than hardcode the illustrative proposal graphic. Generated liquidity crisis 150,000 bbl/150 CL/5 min/seed 42/8,000 initial ticks/zero fees and constant basis: 5, 91, 150 completed respectively. Verify against actual API.

#### 9.8.3 Price breakdown (highest diagnostic priority)

- In Investigate, near the active finding and its actual evidence, provide a compact four-line **Execution price breakdown**: decision reference ($/bbl), quantity-weighted reference at fill arrival ($/bbl), quantity-weighted actual futures selling price ($/bbl), deadline reference ($/bbl). Label reference as model benchmark not executable quote; selling price is actual fill price, not price of physical inventory sold. Futures are marked at deadline and not physically sold/delivered. Derive from existing Run.initial_mark_ticks (decision reference), Run.terminal_mark_ticks, Run.fills (fill_qty, arrival_mark_ticks, fill_price_ticks), and Run.average_sell_price_ticks. Weighted arrival = sum(q_i * A_i)/sum(q_i), weighted execution = sum(q_i * P_i)/sum(q_i); convert ticks to USD/bbl exactly (100 ticks = $1). If no fills, both weighted averages are N/A, not $0; no divide-by-zero. Other reference marks still shown. Display weighted averages to sufficient precision (usually four decimal places, labeled weighted average; prices themselves remain integer ticks). Keep exact integer cents as authority for P&L; rounded display values must not be used to recompute money. Use existing short_futures_pnl_cents, physical_pnl_cents, fee contribution and net_pnl_cents; clarify if fees apply, not new accounting. Show signed timing and execution-gap values from attribution, with concise directional explanation; formulas/raw rows remain accessible. Distinguish requested/filled and per-fill vs aggregate. Do not claim favorable timing implies positive total P&L or that the reference is an executable midpoint. [R5–R8/R30/R37/R40/R43/R44]
- Oracle TWAP on the above generated case: decision $79.84, weighted arrival approximately $79.8902, weighted sale $79.8575, deadline $79.86, timing +$4,570, gap −$2,980, incomplete +$1,180, physical +$3,000, short futures −$230, net +$2,770. Liquidity-aware filled 150, timing +$6,270, gap −$3,140, physical +$3,000, short futures +$130, net +$3,130. Golden A Immediate arrival $80, sale $79.90, deadline $78, physical −$20,000, futures +$15,200, net −$4,800. These are test oracles only; UI data must come from actual response. Handle positive/negative/tied reference differences, fee/nonzero constant basis and zero fill; preserve six-component reconciliation.

#### 9.8.4 Unhedged reference (not a fourth strategy)

- In Compare add a clearly separated **No hedge — physical inventory only (reference)** row or compact strip directly adjacent to the existing strategy comparison. Show the same decision-to-deadline physical_pnl_cents as the hypothetical no-futures/no-fee outcome, no filled CL, 0% target completion, all existing inventory barrels exposed. Source inventory quantity from actual comparison configuration; verify physical_pnl_cents and reference context match all runs before treating the value as common. Not an additional engine simulation, selectable policy, recommendation or paper-hedge benchmark. Omit or explicitly mark N/A any metric not computed for that reference (e.g. drawdown/implementation shortfall); do not infer a fourth policy. If inconsistency exists, surface it rather than hiding it. Keep the existing shortfall benchmark unchanged and state positive P&L is not automatically better hedge protection. Existing model constant-basis limitation applies. Golden A no hedge −$20,000; generated liquidity case +$3,000 with all 150,000 barrels exposed. [R6/R8/R30/R37]

#### 9.8.5 Chart controls and practical readability

- Rename **Fit full timeline** to **Reset zoom** (accessible name/hint: show full simulation). Put near the chart heading/control area, visibly separate from small TradingView credit. Keep current chart.timeScale().fitContent(), resize lock, deliberate zoom during seek, and synchronized chart ranges; ensure first/last labels are not clipped if safely achievable with existing API. Display elapsed range and directly identify WTI reference USD/bbl, net P&L USD, filled CL (where present) and original/alternative lines; make fork/decision markers clear. Keep attribution, keyboard controls and raw numerical equivalents. Use the installed 5.0.8 API; no chart library upgrade. Reduce duplicated low-value prose/labels; keep essential facts visible and advanced details disclosed. [R32/R42/R43/R44/R45]
- Owner screenshots include 33% browser zoom; do NOT infer default font sizes from them. Inspect at normal 100% zoom, 1440 and mobile 390/320 CSS-pixel widths; ensure reflow, readable text contrast/focus, accessible controls and no page-level horizontal overflow. No major aesthetic overhaul; fix only observed friction.

#### 9.8.6 Focused implementation and verification

- Inspect Setup.tsx, Workspace.tsx, Diagnosis.tsx, Branch.tsx, Charts.tsx, OrderBook.tsx, format.ts, style.css and existing tests; reuse helpers/components, only edit files necessary. Use §0 relevant installed skills (Ponytail, UI/UX Pro Max, React best practices, Playwright, systematic debugging and verification; Graphify local if useful/available, no server setup required). No new packages.
- Extend existing targeted Playwright and pure-format/helper tests. Real Golden A and one generated case above; verify elapsed phase, timeline event/quantity aggregation (incl. no bid/partial fill), exact weighted prices/no-fill N/A, no-hedge baseline, all six monetary contributions, branch semantics and Reset zoom/seek. Existing 26+ browser tests and npm build must pass; keep assertions, adjust label locators only as required. Check 1440/390/320 and Linux Chromium where feasible, keyboard/axe/overflow. Do not alter engine/ledger or weaken tests. Full native/Python/Docker release gates continue in existing CI; no redundant local rebuild/benchmark/sanitizer cycle for a frontend-only change if existing engine/API usable. If source changes outside frontend are proposed, ask owner first.
- Capture **at most four useful new images total, only if needed**, not duplicate screenshot suites; concise real observations and results in PROGRESS.md / testing.md / audit.md / usability.md as applicable. Update README/demo only to reflect real completed changes. Owner-led human pilot remains optional/pending; no synthetic scores, claimed winning odds or unverified outcomes. Stop when the focused gates are satisfied; no unnecessary iterations. Do not confuse successful local tests with CI pass; record actual status after owner pushes.

### 9.9 Approved v1.6 — competition readiness and decision comparison (P0)

**Status:** The owner approved v1.6 on 24 December 2026 (SGT). The initial single OPEC+ preset (§9.9.1) and comparison of both alternatives (§9.9.2) were implemented and locally verified in the initial v1.6 work (main baseline `9dfb771c17a652221508a845b4ab5b9d12cb3d91`). On 24 December 2026 (SGT), the owner additionally approved the three-preset refinement in §9.9.1; it is pending implementation and verification. The pilot, recording, and release verification remain pending unless separately recorded with actual evidence. The v1.5 baseline is `59f3b0cb28451063772836c01624b03514a2a66b`. Scope is two focused product changes plus three submission improvements. No new navigation, engine scenario family, policy, model, AI, prediction, asset, dependency, authentication or trading connectivity. Preserve all v1.5 readability, native matching, financial formulas, event ordering, validation, tape and prefix integrity, and existing tests. Only change earlier restrictions where explicitly scoped here. [v1.6 verification](docs/testing.md#v16-focused-verification) · [v1.5 CI](https://github.com/kang889/TradeStress/actions/runs/50815691599)

#### 9.9.1 Historically informed scenario preset — Configure (Innovation, Impact)

**Approved refinement (24 Dec 2026 SGT; pending):** Expand the existing single OPEC+ preset to exactly three historically informed choices, plus Custom simulation (default). Three is a deliberate scope and readability decision, not a statistically established optimal count: supply contraction, supply expansion and demand/risk-off stress, including both signs of price move, using the already supported engine. The BIS stress testing guidance [R53] motivates relevant, varied scenarios; this project does not claim regulatory validation. No fourth historical preset or new scenario family in this revision.

**Verified facts and exact inputs** (EIA daily front-month WTI futures series [R46b], values verified 24 Dec 2026 SGT; [provenance](data/provenance/README.md)). The dates below are consecutive available trading-session observations surrounding the event, not an intraday price trace.

| Preset ID / display name | Event / reference | Earlier daily WTI futures | Later daily WTI futures | Signed difference | Existing config (initial ticks / direction / magnitude ticks) |
|---|---|---:|---:|---:|---|
| `opec-2023-04-02` / OPEC+ production cuts | 2 Apr 2023 [R46a] | 31 Mar 2023: $75.67/bbl | 3 Apr 2023: $80.42/bbl | +$4.75/bbl (+6.28%) | 7567 / up / 475 |
| `spr-2022-03-31` / US oil reserve release | 31 Mar 2022 [R52a] | 30 Mar 2022: $107.82/bbl | 31 Mar 2022: $100.28/bbl | −$7.54/bbl (−6.99%) | 10782 / down / 754 |
| `banking-2023-03-14` / Banking sector turmoil | 14 Mar 2023 [R52b–c] | 13 Mar 2023: $74.80/bbl | 14 Mar 2023: $71.33/bbl | −$3.47/bbl (−4.64%) | 7480 / down / 347 |

The event references document the context; the EIA price-source link is separate. DOE [R52a] documents the emergency SPR release of one million barrels per day for six months. The IEA April 2023 market report [R52b] documents banking turmoil and risk-off/recession concerns; [R52c] identifies the March 14 market move. These are historically informed scenarios, not estimates attributing the daily difference solely to the event. Use `scenario: inventory_shock` for all three, not a new engine scenario. All initial ticks and magnitudes fit the existing positive-price and 1–2,000 tick shock bounds; `shock_size_ticks` is the absolute magnitude, and `shock_direction` supplies the sign. Reuse the existing simulated midpoint, normal synthetic reference path, noise and generated book. Do not force the simulated terminal price to the later EIA observation. No historical orders, intraday calibration, real fills, real-liquidity claims or forecast. Do not use the negative-price 2020 episode with this positive-price model.

**Configure design and accessibility** [R54a–c, R44, R33/R45]:

- Replace the isolated OPEC+ button with one compact **Scenario presets** single-select radio group above the existing market scenario fields, using four visible mutually exclusive choices: Custom simulation, OPEC+ production cuts, US oil reserve release, Banking sector turmoil. Label each historical option with its event date and signed USD/bbl move. No new page, dropdown hiding these choices, images, oversized cards or redundant explanatory text. Use existing React/TypeScript/CSS and semantic labeled native radios/fieldset; maintain existing styling, focus, keyboard selection and direct labels. At desktop widths use a compact list or grid that wraps; at narrow widths stack options without overflow. Custom is default and preserves the manual scenario controls and their behavior. Do not conflate presets with the existing engine scenario dropdown.
- Use the existing right-side context area for the chosen preset: **Historically informed simulation**, event/date, earlier and later daily futures price/date, signed change with USD/bbl, plus the event-source and EIA price-source links. Keep the existing contract specifications visible. For Custom, retain the applicable EIA inventory-release context. On mobile place selected source context adjacent to the selector and before the Run CTA with logical reading/tab order, no duplicate visible context. Use progressive disclosure for longer caveats/context, not for essential observed facts or source links. Maintain the global **Synthetic market — hypothetical execution** disclosure on all stages/exports. Never label an observed later price as a simulated mark.
- Selecting a historical option applies only existing scenario, initial price, shock direction and magnitude to the draft. Keep inventory, target, duration, seed, fee and basis. Do not auto-run or change the deadline, rules or other inputs. Choosing Custom clears preset identity without resetting other inputs; manual changes to any mapped field clear the identity when the values diverge, keep the manual inputs, and never auto-label a coincidental match. Unrelated edits preserve the active preset. Run example (Golden A) is independent and clears historical context of that run. Keep all three existing manual scenario families unchanged.
- Source context must follow the actual completed run on Compare, Investigate and Replay, not an in-progress draft. Display a compact historical label and accessible source detail disclosure using the selected run's facts, dates and dual links. Handle failed/stale requests and switching so the source cannot attach to the wrong run. Separate observations from synthetic trace and ledger. Preserve Golden A and independent checkpoint comparison.

**Implementation contract:** inspect current `frontend` source first. Generalize the OPEC-specific metadata/component in `HistoricalContext.tsx` to one typed, static preset registry keyed by stable IDs (table above), carrying label, event date, two observations, derived signed/magnitude ticks, event and EIA links, and concise caveat. Reuse this registry for selector, input mapping, validation and source-context rendering. Replace the historical booleans in `Setup.tsx` / `main.tsx` with separately stored optional draft and successfully completed-run preset IDs; capture request identity at submission, discard stale completions using existing run lifecycle, never retag a run based on selected draft. Keep data local and cited, no runtime fetching, external scraping, dependencies, API/schema or engine changes. Prefer existing config types, component conventions and current test helpers. Source context is UI metadata, not a new backend config property. Verify the run's mapped inputs agree before assigning its ID.

**Focused acceptance (refinement only):** See §9.9.5 and [testing](docs/testing.md). Exact inputs for each preset, source/date/units and labels, Custom default, all switches, unrelated edit preservation and mapped edit invalidation, Golden A independent, run-source snapshot/lineage, two source links accessible, responsive/keyboard behavior, real requests and existing accounting with affected tests. Reuse compiled engine/API; no broad local suite, benchmark, native rebuild, unnecessary screenshots or changes to verified branches. Normal CI remains intact.

#### 9.9.2 Same-checkpoint all-policy decision comparison — Replay (Innovation, Execution)

Extend the existing Replay view with one discoverable **Compare all alternatives** action; retain the working single-alternative run flow and detailed evidence. At the selected original run's eligible pre-decision checkpoint, compare the unchanged original with each of the other two policies independently continuing the same prior fills, time, remaining target, book, external tape and deadline. Both alternatives originate at the same root checkpoint, never from each other. Use existing `backend/app/branch.py` and existing single-alternative API; no endpoint/schema/engine/financial change. The original is the observed original scheduler/outcome, not a reinitialized same-policy fork.

- Issue two bounded sequential fork requests (or reuse a verified result for the exact original+checkpoint+alternative); respect native concurrency cap and API timeouts. Before accepting each alternative validate its returned original run identity, tape digest, original result digest, checkpoint ID/time, prefix digest, preserved prior fills and deadline against the selected comparison/checkpoint; rely on existing server verification of books/marks and exact signed attribution. Store results by original result digest, tape/prefix and checkpoint identity, plus alternative policy. Discard stale in-flight results if selection/config changes; reset or clearly invalidate the comparison when lineage changes. Never fall back to a fresh-from-start comparison.
- Place one compact aligned table/row-group above the existing detailed branch charts, using three identically labeled policy rows and comparable units: net marked P&L (USD), completed/target CL (and %), and remaining physical exposure (bbl). Identify original and alternatives and show the checkpoint/time and verified common history. No fake row while pending; label loading, unavailable, stale and failed states separately, offer targeted retry, and never imply all alternatives were verified when one failed. Preserve no-remaining-hedge behavior and show valid worse, tied, zero or mixed outcomes.
- Select an alternative row to reuse the existing pairwise detail: original vs selected alternative completion bars, signed attribution waterfall, synchronized timeline, actual fill/book/evidence and reconciliation. Show one selected branch detail at a time for readability. Add a short factual trade-off sentence only when supported by actual deltas: higher P&L is not automatically preferable to lower residual exposure. No invented score, universal winner, suggested live trade, calibrated impact or unsupported causal claim.
- Benchmark design against Tradefloor's independent checkpoint forks [R16/R47], TT post-trade TCA [R30] and execution risk/cost trade-offs [R15/R48]. This is a scoped comparison workflow, not an implementation of another engine or a mathematical optimizer.

#### 9.9.3 Practical impact and evidence (owner-led, highest submission priority)

Recruit 8–12 consenting actual/likely users (finance learners, junior trading/development users; try to include at least one person familiar with markets); separately seek one short domain review from a finance educator or trading practitioner if feasible. Use [human-pilot protocol](docs/human-pilot.md), [R21b/R35/R49]. Compare a result-only baseline (comparison summary plus the same underlying raw records available separately) against the evidence-linked workflow using equivalent distinct unseen cases, counterbalanced case/interface order. Do not build another website mode. Four predeclared non-leading tasks: interpret intended/actual hedge and residual quantity; explain main supported cause/P&L; locate relevant recorded event/book evidence; compare a counterfactual with original including preserved vs changed variables and financial trade-off. Measure independent correctness by task (target 80%, not achieved result), time, help/errors and actual feedback. Predefine correct answers using real runs and score consistently. If matched baseline is infeasible, collect a single-condition exploratory pilot without claiming improvement; report actual participant counts, denominator, missing data, prior experience and limitations. No fabricated or agent roleplay participants, no claim of statistical significance or live trading productivity. A small pilot is qualitative/exploratory, not population-level proof.

Use the existing frozen [48-case / 144-policy-outcome experiment](docs/results/README.md) in the Devpost submission and video. Show fully completed hedges: Immediate 12/48, TWAP-style 28/48, Liquidity-aware 48/48 (complements of recorded incomplete counts). Liquidity-aware had lower marked P&L than TWAP-style in 25/48 cases and lower than Immediate in 22/48. Point out completion is not synonymous with profit. This is controlled synthetic evidence only, with fixed configurations and all outcomes retained. Link the CSV/methodology; label baseline version/hardware and local metrics. No rerunning unchanged benchmarks merely for this revision, no live performance, forecasting or statistically generalizable claim. NIST experimental-design reference [R50]. Add evidence to submission/video, **not a separate analytics page**.

#### 9.9.4 Presentation and submission (Clarity, Execution)

Keep Configure → Compare → Investigate → Replay. No extra navigation/new UI mode. Professional financial vocabulary, concise information first, source/calculations/records disclosed on demand, direct labels (USD, CL, bbl, elapsed time), no color-only signal, maintain normal-zoom mobile and desktop readability, keyboard access and no page overflow (Nielsen Norman [R32], Datawrapper [R44], WCAG [R33/R45]). Use existing React/TypeScript/CSS and installed chart library. No broad restyling.

Record a working approximately 90-second judge demo, not a feature tour [R39]. Follow [docs/demo.md](docs/demo.md): 0–10 s problem (hedge can fail despite correct sizing), 10–25 s actual stressed scenario/partial execution, 25–45 s evidence diagnosis, 45–65 s same-checkpoint alternatives and trade-off, 65–85 s measured experiment and real pilot evidence or transparent pending status, 85–90 s value and limitation. Use Golden A when it best demonstrates failure; distinguish historically informed preset from a controlled test fixture; show only actual generated outputs. An unfavorable counterfactual is valid. Rehearse and time; publish clear screenshots, short project explanation, repository and verified live URL. Distinguish pre-existing work and competition-specific changes, significant Codex/Kiro AI assistance and third-party sources/licenses, and note limitations per [R1/R2]. No unsupported first-ever, adoption, profit, or win claims.

Verify deployed URL as a first-time visitor on a separate device/session, including idle/cold start, comparison and branch. If on Render Free, allow about a minute for wake after 15 minutes idle [R51]; don't claim this plan is active without checking. Cloud security verification may prevent automated external access; use owner/manual first-time verification and include video/screenshots/repo as fallbacks. No paid upgrade/new account or automatic keep-alive without approval.

#### 9.9.5 Focused acceptance gates and schedule

- Relevant skill/source preflight per §0; inspect actual v1.5 source, retain existing components and tests. Document file/skill/workflow decisions in PROGRESS.md. Reuse existing engine and API; no unnecessary local native rebuild/benchmark when unchanged and a verified existing engine is usable. Normal full CI remains mandatory.
- Three-preset refinement: assert exact configurations in §9.9.1 (7567/up/475, 10782/down/754, 7480/down/347), source labels/links and dates, correct switching, custom/default and Golden A behavior, mapped-input invalidation, unrelated input preservation, and correct completed-run context distinct from draft. Run affected helper/Playwright cases and production frontend build; reuse actual engine/API for request assertions. Preserve existing engine output, deterministic tape, accounting and branch semantics.
- Compare alternatives: real API on an eligible later checkpoint with prior fills (or recorded suitable fixture; do not fabricate), both independent branches carry matching lineage, each delta reconciles; original and both independently computed values match API; no double-counting, no-op, chaining or restart. Test selection detail, valid worse/tie/no-fill as available, one failed response/retry, rapid change invalidating stale responses and no remaining quantity; use supplied values only in pure helper tests.
- Focused React production build, affected Playwright workflow/helper/accessibility checks, existing CI (native/sanitizers, backend, frontend and Docker). Check 1,440/390/320 CSS px, keyboard/axe/reflow, direct labels and disclosure. At most four new representative screenshots if needed. Verify actual deployment and update README/progress/audit/demo only with real evidence; document gaps, no false pass.
- Start recruitment immediately; estimates: three-preset expansion 1–2h (estimate, not measured; initial OPEC+ and decision comparison already locally implemented), focused tests/deployment 1–2h, owner pilot/analysis 2–3h, video/Devpost 2–3h. Approved target deadline 27 December 2026, 15:45 SGT (26 Dec 23:45 PST) [R2]; recheck official schedule. Avoid scope creep; finish and submit working validated scope early rather than sacrifice clarity or correctness for speculative enhancements. Human pilot/contribution disclosures/rehearsal/submission remain owner-dependent.

## 10. Validation gates, experiments and test matrix

Catch2/CTest, pytest, Playwright, Google Benchmark [R23–25]. CI actually builds/runs tests. Test phase before UI polish. Enable compiler warnings and ASan/UBSan debug where supported; release benchmark separately. Do not weaken tests to hide failures.

| Test | Expected |
|---|---|
| Best price & FIFO | best available price first, order arrival within price |
| Partial fill and sweep | exact resting prices/qty; preserve residual priority |
| Empty/limited IOC | partial or 0 fills, expire excess; no fake liquidity |
| Cancel | remove exact remaining qty; expected absent old background ID is explicit no-op |
| Rejected orders | invalid size, duplicate ID, invalid price/side handled |
| Invariants | no crossed valid book, negative qty, dangling indices, incorrect level totals |
| Tape repeatability | same config/version/seed → same external tape and deterministic outputs |
| Independent runs | identical external tape digest; no shared mutable book state |
| TWAP | planned child schedule sums N, no order past deadline, only actual fills count |
| Adaptive | observed depth/urgency bounds, skip if empty, no forced fill |
| No look-ahead | replace future tape suffix after cutoff; identical earlier decisions/fills |
| Golden hedge fixture | actual 8/10 fill; −$4800 net, −$4000 incomplete and −$800 execution component |
| No fills / full hedge | fill avg null if zero; full ideal hedge exactly zero P&L under matching marks/zero fee |
| Under-hedge | intended uncovered vs failed hedge separate |
| Upward shock | signed incomplete contribution may be positive |
| Fees/timing | validate sign and exact cents equality; no double counting |
| Fork | exact same prior fills, book/queues, mark, cursor, deadline, tape digest |
| No-op continuation | original unchanged scheduler yields identical suffix/result |
| Alternate | only post-checkpoint user decisions change; no overfill; delta components reconcile |
| Invalid/stale branch | incorrect digest/decision key rejected; no silent full restart |
| Evidence links | every reference resolves and amounts/qty/prices match attribution inputs |
| E2E | real API: configure → compare → investigate → rewind/branch → compare |
| UI edge cases | loading/errors, no bid, zero fills, zero or positive P&L, responsive layout |

### Benchmark plan (Grasshopper)
Measure actual native matching using reproducible workloads. Google Benchmark [R24]; release optimized build. Report machine CPU/OS/compiler/flags, commit, workload composition, operation definition, event count, repeat runs, measured throughput and real latency quantiles p50/p95/p99. Per-operation sampled steady-clock timing excluding I/O and JSON (state timer overhead); do not report aggregate mean as percentile. Full replay/API time reported separately. If optimizing, compare same trace workload and verify identical outcomes. Save raw results and methodology. Do not claim real network/exchange latency or invent targets as achieved.

### Financial experiments
Predeclare scenario families, multiple seeds, up/down shocks and target sizes, same external tape and deadline within pair. Report actual P&L, fill rate, shortfall, exposure, drawdown; include cases when any policy loses or is incomplete. Frozen tested configs and model version, no cherry-picking. Illustrative fixture is separate from experimental results. No real alpha claims.

### Pilot user validation (impact and clarity)
Historical v1.4 comparison used v1.3 commit `639313be2982d583823996a545b02bb953cd2532` as baseline (same engine/accounting). For v1.5 use `a53ba71706faa50fb668e97736623e3b8c8d19b9` if conducting a new human comparison; do not pool conditions. Retain the earlier v1.2 baseline `d3f624d3f7091247148bb4f6886fa2924d18e246` and `719d485` results separately. Use the updated [human pilot protocol](docs/human-pilot.md), GOV.UK usability benchmarking [R35], and realistic non-leading tasks. Scripted AI-assisted walkthroughs are useful defect-finding evidence but do not count as human results. Recruit approximately 8–12 consenting learners/developers, optionally one knowledgeable reviewer for financial language. Anonymous test IDs, no private financial data. Do not fabricate feedback. Compare task accuracy and completion time for baseline prototype UI versus revised UI, using comparable distinct scenarios and counterbalanced order where feasible, avoiding answer leakage. A separate comparison against raw order records is optional and must not be pooled into the redesign result. Predefine correct cause/evidence/interpretation rubric; goal at least 80% independently correct task completions across predefined scored tasks (and report per-task accuracy), report actual denominators and baseline, median time and errors. Use distinct counterbalanced cases; measure and report any help separately. NN/g supports task-success/time metrics and cautions that small samples are imprecise [R21b]. This is exploratory evidence, not statistical proof. Improve confusing flow; report genuine failures or absence of pilot honestly.

## 11. Build execution order

| Phase | Deliverable | Gate |
|---|---|---|
| 0 | repo setup, schema, fixtures, provenance/assumptions | units and event contracts aligned |
| 1 | C++ book, event tape, three policies, traces | engine correctness and deterministic repeatability |
| 2 | Python ledger and API | integer P&L/attribution reconciliation and golden fixture |
| 3 | checkpoint replay/fork | prefix equality, no-op control, alternate verified |
| 4 | integrated frontend | user completes genuine diagnosis → branch workflow |
| 5 | release benchmarks/user testing | raw honest evidence, fixes |
| 6 | docs/demo/submission | rubric claims audited, licenses/disclosures included |

**Revision execution order (v1.6, current):** v1.5 `59f3b0cb28451063772836c01624b03514a2a66b` passed [CI](https://github.com/kang889/TradeStress/actions/runs/50815691599). The initial §9.9.1 OPEC+ and §9.9.2 all-alternatives changes are locally verified. Implement only the newly approved §9.9.1 three-preset expansion as a focused Phase 4 refinement, then affected Phase 5 checks/release/pilot work and Phase 6 actual evidence/demo/submission. Do not rebuild the verified §9.9.2 feature. Recruit pilot participants immediately in parallel with implementation. Preserve §§9.6–9.8 and core gates. No restart Phases 0–3, no regeneration of frozen experiments, no financial formula or engine/API/schema changes, no unrelated screenshot suites. Human participation, deployment confirmation, rehearsal and submission remain owner-dependent. Recheck deadline [R2].

Expected local command contract, to be implemented and verified:
~~~bash
cmake -S engine -B build/engine -DCMAKE_BUILD_TYPE=Release
cmake --build build/engine -j
ctest --test-dir build/engine --output-on-failure
# run tradestress_benchmarks with documented workload and repetitions
# backend: install pinned dependencies, python -m pytest
# frontend: npm ci; npm run build; run Playwright suite
# docker build -t tradestress . && docker run --rm -p 8000:8000 tradestress
~~~
The first prototype is present; commands and previous results are recorded in PROGRESS.md and docs/testing.md. Rerun verification after the approved redesign; the specification is not evidence that the redesign is already implemented. Use multi-stage Docker to compile binary/frontend, serve web assets with API, independent offline demo [R26]. GitHub CI runs actual commands. Public hosting optional if verified.

## 12. Presentation, portfolio, submission

### 60–90 sec judge demo — clarity-first
Follow the planned script in [docs/demo.md](docs/demo.md). The first 10 seconds identify the physical oil exposure and why execution matters. Configure or use a clearly labeled controlled fixture; show the actual final result and contract completion before charts. Investigate the most material evidence-linked contribution, click the exact pre-decision event/book, then rewind and test another policy. Show the actual net/exposure trade-off, aligned completion bars AND reconciled signed attribution waterfall explaining why outcomes changed before detailed synchronized charts, and verified same-market/history status. An alternative being worse is a valid demonstration; do not cherry-pick or manufacture a favorable result. Finish with real benchmark/test evidence and disclose synthetic market and human pilot status. For v1.6 follow §9.9.4 and the updated 90-second plan in docs/demo.md, showing actual source-backed context and verified comparison only if implemented. Re-record screenshots and demo only after the redesign passes its gates. No guaranteed win claims.

### Career alignment
- **Grasshopper** historical C++ intern listing explicitly covers exchange simulator, system performance and testing [R27]. Deliver original C++ engine, deterministic replay/branch, measured benchmarks, tests and code you can explain.
- **ExxonMobil** Trading Developer Intern role supports global energy trading software/data, C++/Python acceptable [R28]. Deliver WTI contract knowledge, physical/futures hedge accounting, Python analytics and usable front-office-oriented diagnostic.
- Portfolio bullets must use actual completed functionality and measurements. Do not claim industry deployment, real exchange compatibility, actual profits, or employer endorsement.
- Devpost [R1/R2]: include name, problem, approach, working link or demonstration, code repo and results if possible, disclose AI assistance/pre-existing work/third-party licenses. No copied projects. All sources and assumptions in README/docs.

## 13. Reference index (actual sources and repositories)

These are references, not permission to copy implementation. Verify license, versions and any code/data use permissions before integrating. Keep provenance and notices. ABIDES-style concepts, no requirement to install its older Python repo.

**Competition & winner lessons**
- [R1] [Official challenge overview and rubric](https://global-fintech-2026.devpost.com/)
- [R2] [Official rules](https://global-fintech-2026.devpost.com/rules), [schedule](https://global-fintech-2026.devpost.com/details/dates)
- [R3a] HypeRPC [HLH Seoul winners](https://hyperpc.app/blog/hyperliquid-hackathon), [builder descriptions](https://hyperpc.app/blog/hlh-hackathon-builders)
- [R3b] TBB [2025 results](https://www.tbb.com.tw/zh-tw/about/information/announcement/news/press-announcements/202512311), [Taipei Tech CrossFin Bridge](https://news.ntut.edu.tw/p/406-1000-151127%2Cr1492.php)
- [R3c] DIGITIMES [smart trading winners' evidence-review design](https://www.digitimes.com.tw/tech/dt/n/shwnws.asp?CnlID=13&id=0000767566_J7I44CHU7P0G8Z511W6DL), [sponsor perspective](https://www.digitimes.com.tw/tech/dt/n/shwnws.asp?CnlID=13&id=0000770000_LPXL5HHP1Q6AOWLRD86CM)
- [R3d] HSUHK [RealtySense winner](https://fintech.hsu.edu.hk/hsuhk-successfully-hosted-the-2026-inter-university-fintech-innovation-competition/)

**Competitive references — no first-ever claims**
- [R4a] [CME Trading Simulator FAQ](https://www.cmegroup.com/articles/faqs/trading-simulator-faq.html)
- [R4b] [HedgeTutor](https://www.cmegroup.com/markets/metals/hedgetutor.html)
- [R4c] [Execution Microstructure Lab](https://github.com/crollila/execution-microstructure-lab), competitive synthetic execution comparison and cost attribution.
- [R4d] [Adaptive Execution Dashboard](https://github.com/AndrewCar5/Limit-Order-Book-Simulator-Adaptive-Execution-Engine-DASHBOARD); [Commodity Microstructure Lab](https://github.com/luqmanakasyah/commodity-microstructure-lab). Repo examples, not proof of calibrated realism.
- [R4e] [Tradefloor counterfactuals](https://docs.tradefloor.dev/api-counterfactual.html)

**Finance, data & simulation**
- [R5] [CME WTI contract specification](https://www.cmegroup.com/markets/energy/crude-oil/light-sweet-crude/specs)
- [R6] [CME oil producer futures hedge example (Brent example, not CL contract spec)](https://www.cmegroup.com/education/courses/introduction-to-crude-oil/product-overview/introduction-to-european-crude-oil)
- [R6b] [CME energy basis risk context](https://www.cmegroup.com/education/courses/introduction-to-energy/introduction-to-refined-products/a-look-into-the-refining-process)
- [R7] [CME futures P&L and tick calculation](https://www.cmegroup.com/education/courses/introduction-to-futures/calculating-futures-contract-profit-or-loss)
- [R8] [CFA curriculum implementation-shortfall material](https://www.cfasocietykorea.org/wp-content/uploads/2020/07/CPD_2020-Program-Curriculum-Changes.pdf), Trade Strategy and Execution, p.153.
- [R9a] [EIA petroleum report release schedule](https://www.eia.gov/petroleum/supply/weekly/schedule.php)
- [R9b] [EIA weekly inventory](https://www.eia.gov/dnav/pet/pet_stoc_wstk_dcu_NUS_W.htm)
- [R9c] [EIA daily spot prices](https://www.eia.gov/petroleum/prices/), [public API/bulk download](https://www.eia.gov/developer/)
- [R9d] [CME historical market data access/licensing](https://www.cmegroup.com/market-data/real-time-and-historical-data.html)
- [R10] [ABIDES repository](https://github.com/abides-sim/abides), [paper](https://arxiv.org/abs/1904.12066), [simulation kernel](https://github.com/abides-sim/abides/blob/master/Kernel.py)
- [R10a] [ABIDES RMSC03 counterfactual execution experiment](https://github.com/abides-sim/abides/wiki/RMSC03)
- [R11] [HftBacktest repo](https://github.com/nkaz001/hftbacktest), [fill/replay limitations](https://hftbacktest.readthedocs.io/en/latest/order_fill.html)
- [R12] [Liquibook C++ matching/depth](https://github.com/enewhuis/liquibook), [license](https://github.com/enewhuis/liquibook/blob/master/license.txt)
- [R13] [CME matching algorithms steps](https://cmegroupclientsite.atlassian.net/wiki/spaces/EPICSANDBOX/pages/457218521/CME+Globex+Matching+Algorithm+Steps)
- [R14] [IBKR TWAP description/noncompletion](https://www.interactivebrokers.com/support/faq/content/time-weighted-average-price-twap-289689892)
- [R15] [Almgren & Chriss, Optimal Execution of Portfolio Transactions](https://www.risk.net/journal-risk/2161150/optimal-execution-of-portfolio-transactions); [Ackermann et al., stochastic liquidity](https://doi.org/10.1137/20M135409X); [time-varying liquidity constraints](https://doi.org/10.1080/1350486X.2017.1405731). Motivates heuristic; not copying or claiming their mathematically optimized algorithms.
- [R16] [Tradefloor checkpoint and branch design](https://docs.tradefloor.dev/api-counterfactual.html)

**Implementation, presentation and validation**
- [R17] [nlohmann/json](https://github.com/nlohmann/json), [integration docs](https://nlohmann.github.io/json/integration/)
- [R18] [FastAPI](https://github.com/fastapi/fastapi), [Pydantic request validation](https://fastapi.tiangolo.com/tutorial/body/)
- [R19] [Python subprocess.run](https://docs.python.org/3/library/subprocess.html)
- [R20] [TradingView Lightweight Charts](https://github.com/tradingview/lightweight-charts), [event markers](https://tradingview.github.io/lightweight-charts/examples/markers-and-lines/series-markers), [examples/sync](https://tradingview.github.io/lightweight-charts/examples), [attribution](https://tradingview.github.io/lightweight-charts/docs/next/api/interfaces/LayoutOptions)
- [R21] [NN/g usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- [R21b] [NN/g usability task-success/time and sample-size limitations](https://www.nngroup.com/articles/usability-101-introduction-to-usability/)
- [R22] [Plotly waterfall chart design](https://plotly.com/javascript/waterfall-charts/) (reference design; native HTML/CSS or an actual compatible open-source chart implementation)
- [R23] [Catch2](https://github.com/catchorg/Catch2), [CMake](https://cmake.org/cmake/help/latest/)
- [R24] [Google Benchmark](https://github.com/google/benchmark), [user guide](https://google.github.io/benchmark/user_guide.html)
- [R25] [Playwright](https://playwright.dev/docs/intro), [pytest](https://docs.pytest.org/)
- [R26] [Docker multi-stage](https://docs.docker.com/build/building/multi-stage/), [FastAPI/React/TypeScript/Vite integration reference](https://github.com/fastapi/full-stack-fastapi-template) (do not adopt unnecessary DB/auth)

**Careers**
- [R27] [Grasshopper previous C++ exchange simulator intern role](https://sg.linkedin.com/jobs/view/c%2B%2B-software-engineering-intern-at-grasshopper-4459779231), [mirror](https://startup.jobs/c-software-engineering-intern-grasshopper-9817485) (closed posting; responsibilities as career reference only)
- [R28] [ExxonMobil Singapore Trading Developer Intern, 1H2027](https://jobs.exxonmobil.com/ExxonMobil/job/Singapore-Internship-Trading-Developer-%281H2027%29-98633/1435230600/)

**UI clarity redesign and validation (v1.3)**
- [R29] [University of Toronto Rotman Interactive Trader decision cases and order matching](https://www.rotman.utoronto.ca/faculty-and-research/education-labs/bmo-financial-group-finance-research-and-trading-lab/rit-market-simulator/overview--features/)
- [R30] [Trading Technologies Post-Trade TCA](https://tradingtechnologies.com/tca/tt-tca/post-trade-tca/) — outcome overview, fill-level evidence and cost decomposition; design inspiration only.
- [R31] [Shneiderman, The Eyes Have It (1996)](https://drum.lib.umd.edu/items/155a868e-fb83-4115-9899-9187ea8c0498/full) — overview, filtering and details on demand.
- [R32] [NN/g progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/), [GOV.UK Design System details component](https://design-system.service.gov.uk/components/details/)
- [R33] [W3C WCAG use of color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)
- [R34] [Playwright accessibility testing with axe](https://playwright.dev/docs/accessibility-testing), [Playwright assertions](https://playwright.dev/docs/test-assertions); [axe-core repo](https://github.com/dequelabs/axe-core)
- [R35] [GOV.UK usability benchmarking](https://www.gov.uk/service-manual/measuring-success/usability-benchmarking-a-website-or-whole-service), [moderated usability testing](https://www.gov.uk/service-manual/user-research/using-moderated-usability-testing)

- [R36] [Tableau Research: Not Always Top-Left — Untangling the Signals that Guide Dashboard Reading Order](https://www.tableau.com/research/publications/reading-order) and [design findings](https://www.tableau.com/blog/research-how-do-people-read-dashboards): align layout, salience, concise context and meaning; do not presume all users follow one reading path.
- [R37] [NN/g Data Tables: Four Major User Tasks](https://www.nngroup.com/articles/data-tables/): adjacent comparable metrics, descriptive identifiers, discoverable actions.
- [R38] [React sharing state](https://react.dev/learn/sharing-state-between-components), [preserving/resetting state](https://react.dev/learn/preserving-and-resetting-state), [Lightweight Charts legend](https://tradingview.github.io/lightweight-charts/examples/tooltips-and-legends/legend): explicit shared selection and synchronized values; use installed versions.
- [R39] [Devpost: How to present a successful hackathon demo](https://info.devpost.com/blog/how-to-present-a-successful-hackathon-demo): set problem, show working resolution, highlight value and evidence. These sources support design choices, not claimed winning probabilities or validated usability.

**Visual refinement and contextual learning (v1.4)**
- [R40] U.S. IES What Works Clearinghouse, [Organizing Instruction and Study to Improve Student Learning](https://ies.ed.gov/ncee/wwc/PracticeGuide/1), [practice guide PDF](https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/20072004.pdf): combine graphics with nearby verbal explanations and use worked examples. Education evidence informs contextual learning, not a validated outcome for this particular tool.
- [R41] [CME crude oil across Asia region — hedging example](https://www.cmegroup.com/education/courses/introduction-to-energy/introduction-to-crude-oil/learn-about-crude-oil-across-asia-region), supplement [R5–R7] for producer short futures and basis context; not a claim that the synthetic tape is historical.
- [R42] TradingView Lightweight Charts [v5.0 ITimeScaleApi](https://tradingview.github.io/lightweight-charts/docs/5.0/api/interfaces/ITimeScaleApi), [time scale](https://tradingview.github.io/lightweight-charts/docs/time-scale), [visible range example](https://tradingview.github.io/lightweight-charts/examples/time-scale/visible-range), [v5.0 release notes](https://tradingview.github.io/lightweight-charts/docs/5.0/release-notes): fit and inspect actual visible range, verify compatibility with installed 5.0.8; no package upgrade solely for this change.

**v1.5 readability references**
- [R43] [NN/g usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) — recognition, domain-appropriate terminology and focused content; [Datawrapper text in visualization](https://www.datawrapper.de/blog/text-in-data-visualizations) — direct labels, units, and contextual explanation (R44).
- [R44] [Datawrapper annotations](https://www.datawrapper.de/blog/annotations-in-bar-charts), [text in data visualization](https://www.datawrapper.de/blog/text-in-data-visualizations) — event annotations/readable data, not a dependency.
- [R45] [W3C WCAG 2.2 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) — resize/reflow; existing R30 TT TCA, R37 NN/g tables, R32 GOV.UK details and R42 Lightweight Charts 5.0 API remain references. These sources inform design decisions, not proof of achieved usability or winning odds.

**v1.6 competition refinement**
- [R46a] [OPEC, 48th Joint Ministerial Monitoring Committee (3 April 2023)](https://www.opec.org/pr-detail/63-03-apr-2023.html) — confirms 2 April announcement. [R46b] [EIA daily Cushing, OK crude oil futures contract 1](https://www.eia.gov/dnav/pet/hist/rclc1d.htm) — verified daily prices for all three cases in §9.9.1 and data/provenance/README.md. Historical daily observations only; simulated stress input, not historical intraday reconstruction or causation.
- [R47] [Tradefloor forks and counterfactuals](https://docs.tradefloor.dev/api-counterfactual.html) — independent continuations from a common checkpoint. Existing R16/R30 remain design references, not third-party implementation dependency.
- [R48] [Almgren & Chriss, Optimal execution of portfolio transactions](https://www.risk.net/journal-risk/2161150/optimal-execution-portfolio-transactions) — motivates risk/cost interpretation; does not validate our synthetic strategy or prove optimality.
- [R49] [NN/g usability 101](https://www.nngroup.com/articles/usability-101-introduction-to-usability/) and [GOV.UK moderated usability testing](https://www.gov.uk/service-manual/user-research/using-moderated-usability-testing) — non-leading tasks and exploratory user evidence. Small pilot is not a precise quantitative study.
- [R50] [NIST Engineering Statistics Handbook, experimental design](https://itl.nist.gov/div898/handbook/pri/section1/pri11.htm) — systematic factor selection and recording outcomes.
- [R51] [Render free service idle/cold-start documentation](https://render.com/docs/free) — conditional deployment consideration. [R39] Devpost demo guidance, [R32/R44/R33/R45] UX and accessibility guidance remain applicable.
- [R52a] [US Department of Energy, emergency Strategic Petroleum Reserve release statement](https://www.energy.gov/articles/statement-us-secretary-energy-jennifer-m-granholm-president-bidens-emergency-release-strategic-petroleum-reserve) — March 31, 2022 announcement. [R52b] [IEA, Oil Market Report — April 2023](https://www.iea.org/reports/oil-market-report-april-2023) ([report p.40](https://iea.blob.core.windows.net/assets/9a81c1c8-e64f-478f-bda3-5da3e42ccc07/-14APR2023_OilMarketReport.pdf#page=40)) — banking stress/risk-off market context. [R52c] [Business Times, oil falls amid inflation worries and US bank shutdowns](https://www.businesstimes.com.sg/international/oil-falls-three-month-low-inflation-worries-us-bank-shutdowns) — March 14 market session, published March 15 Singapore time. All daily WTI futures observations use EIA [R46b].
- [R53] [BIS Basel consolidated guidelines, liquidity risk stress testing](https://www.bis.org/committees/bcbs/basel-consolidated-guidelines/module/lqy/10) — varied relevant stress contexts; not a prescription for three presets or evidence of regulatory compliance.
- [R54a] [NN/g, dropdown lists](https://www.nngroup.com/articles/dropdown-list/) — avoid hiding a small set of distinct choices. [R54b] [GOV.UK Design System, radios](https://design-system.service.gov.uk/components/radios/) — visible single-choice controls and accessible labels. [R54c] [NN/g, progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/) — keep essential choice/source information apparent and details secondary.

## 14. Definition of done

- [ ] Relevant agent skill workflows in §0 applied or transparently documented as unavailable with verified fallback; actual tests and evidence recorded in PROGRESS.md.
- [ ] Three actual implemented policies and finite-liquidity exchange with passing core tests.
- [ ] Versioned configurations, immutable tape, real contract specs, clearly synthetic data.
- [ ] Exact integer ledger and decomposition; golden fixture and signed edge cases pass.
- [ ] Genuine clickable evidence, not prewritten fake results.
- [ ] Branch preserves prefix/market event tape/marks/deadline/prior executions; no-op test and changed-policy test.
- [ ] React application uses true API outputs, including zero fills/positive outcomes/errors; end-to-end test.
- [ ] UI clarity redesign §§9.6–9.8 passes; actual before/after walkthrough findings, regression results, accessibility checks and refreshed demo documented. Human testing either real or explicitly pending.
- [ ] Actual benchmarks, documented methodology; user test results or explicitly marked not yet performed.
- [ ] Reproducible build/CI, project sources, original work/AI disclosures and licenses.
- [ ] Competition presentation distinguishes test case, simulation output and real evidence; no unsupported winning claims.
- [ ] v1.6 three historical-context presets verified (§9.9.1; initial OPEC+ locally verified), independent same-checkpoint comparison of both alternatives verified (§9.9.2), focused regression and deployment evidence recorded; pilot, experimental evidence and timed demo honestly reported (§9.9.3–5).

**Owner clarification rule:** Ordinary implementation details may be selected and documented within this contract. If missing information affects agreed scope, financial formulas, experimental fairness, licensing, credentials/spending, or user intent, stop and ask the owner rather than guessing. Do not change acceptance criteria to conceal failure. Build the smallest complete evidence-linked counterfactual hedge diagnosis workflow first.
