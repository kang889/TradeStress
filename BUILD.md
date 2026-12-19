# TradeStress — BUILD.md

**Version:** 1.1, locked product scope + agent skill workflow • **Product scope approved:** 18 December 2026 (SGT) • **Skill workflow added:** 19 December 2026 (SGT)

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
| Creativity & Innovation | an accessible evidence-linked diagnostic and genuine decision fork |
| Execution & Functionality | passing automated tests, actual matching, accounting and replay |
| Practical Impact & Relevance | narrow problem, honest user pilot, useful finance interpretation |
| Presentation & Clarity | short interactive demo with clear numbers and units |

Target Best Overall Project and Best Practical Impact; Best Innovation is possible but not guaranteed. The event displayed 122 registrants and five non-cash awards at research time; actual competing submissions unknown. No valid numerical winning probability. Do not add complexity just to impress judges.

## 2. Locked scope

**P0:**
- Single simulated WTI Crude Oil Futures contract (CL), existing long physical exposure, sell futures to establish a short hedge. Initial futures position zero. No physical purchase/sale.
- Duration presets 5, 30, 60, 120 minutes; 60 is demo default (not an industry standard or physical holding period).
- Three scenario families: normal, inventory shock, liquidity crisis.
- Exactly three policies: immediate, TWAP-style, liquidity-aware.
- Original simplified price-time C++20 exchange, finite depth, partial fills, cancellations, deterministic event tape, trace and benchmark.
- Python financial accounting and FastAPI; React/TypeScript UI; exact clickable diagnosis and one counterfactual fork at a time.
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

EIA's normal US weekly petroleum release is Wednesday 10:30 AM Eastern with exceptions [R9a]; use linked public context. EIA weekly stocks and daily spot price histories [R9b/c] can display verified contextual observations with source URL, dates, units, retrieval date, and actual/reconstructed status in data/provenance. Do NOT imply those daily closes supply actual intraday prices or full order-book ticks. If no verified observation is available, display source link and documented schedule, not invented numbers. Shock size/direction is hypothetical; no forecast or inference from announcement without data.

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
- Hindsight is explicit: a user selects branch after inspecting original outcome; this is a postmortem hypothetical experiment. Automated decisions cannot use future input. No guarantee real market would behave similarly. P0 supports one alternative branch per selected run, not arbitrarily nested tree.

### 7.2 Deterministic prefix implementation

1. Load canonical same config and immutable external event tape; verify digest.
2. Re-execute original policy/events from start to exact requested pre-decision key. Stop before selected decision. The boundary is after its same-time background events and before any strategy action.
3. Verify parent result digest and canonical prefix digest, including sequence, prior fills, queue ordering/quantities, book state, reference mark, pending scheduler/cursor and remaining parent qty. Preserve state; don't copy raw iterators. Invalid or stale checkpoints rejected.
4. Continue with chosen alternative for remaining quantity, replan its child decisions, retain original external cursor and tape. Produce full outcome and fresh IDs (keep prior event IDs stable).
5. Return provenance (original config/market tape/result digests, checkpoint ID/time, prefix digest, prior filled qty, alternative policy). Python re-accounts both from common t0, including prefix fills. Check signed contribution deltas sum exactly to net difference. Do not present a full restart with altered previous fills as a fork.

### 7.3 User-facing comparison

From diagnosis, offer “Rewind & test another strategy” at relevant evidence. Show preserved time, market, seed, already-filled and remaining contracts/deadline. Choose either of the other two policies. On run, show original and alternative synchronized with common origin and branch timestamp; prior lines overlap exactly. Compare both outcomes and explain differences in actual fills and financial components. No predetermined better strategy. A branch that improves P&L but leaves more exposure is a trade-off, not an automatic recommendation.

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

## 9. Website UX specification

Design based on EdgeScan's clarity, evidence-driven principles, NN/g usability heuristics [R21], interactive chart markers and synchronized charts [R20], signed waterfall design [R22]. Use original design; not a proprietary interface clone. Neutral trading workbench, strong contrast, legible numbers, restrained colors with signed labels, accessible buttons and table alternatives to charts, minimal filler copy. Desktop-centered layout with narrow-screen stacking.

### Screen 1 — Configure
- Clear project title and one sentence: “Investigate why a commodity hedge fails, then replay the decision.”
- Synthetic notice, editable inventory barrels, target short CL contracts with equivalent barrels/coverage, scenario and duration presets, seed under advanced, shock direction/size where relevant, fee/basis in advanced only; validate at both boundaries. Display CME 1,000-barrel multiplier/tick value.
- Short hedge explanation and distinct EIA event context/source link. Don't imply current real market quote or actual trades.
- Primary Run comparison button calls backend; real loading, validation and failure state. Optional labeled golden fixture if engine implements it.

### Screen 2 — Market replay / comparison workspace
- Header: WTI/CL, scenario, seed, elapsed simulation time, status, synthetic.
- Selected policy cards: net marked P&L, hedge completed X/N, residual barrels, execution shortfall. Same currency/units between cards.
- Timeline price chart: synthetic reference, shock marker, trade/failure markers at actual logged times; separate P&L pane, not mixing dollars with price axis. Lightweight Charts; preserve required TradingView NOTICE/attribution. 
- Selected time order book shows visible bid/ask prices and quantities (top five, null/empty states), spread, exact timestamp. Scrubber and chart synchronized; evidence selection must jump to precise decision book snapshot.
- Playback: pause/play, seek/step decision, 1x/10x/30x and skip to results. 60 simulated minutes at 30x ≈2 real minutes. No claim of live trading; precomputed results displayed as replay. Time seek must not change outcome.
- Comparison table for all 3: fills, remaining exposure, P&L, signed shortfall, drawdown; select policy for diagnosis. Do not hide worse adaptive results. Optional benchmark tab from actual measured files.

### Screen 3 — Diagnose (main award-facing interface)
- Signed waterfall or labeled contribution bars/table: planned exposure, incomplete hedge, timing, execution gap, fees, basis. Sum must equal marked net P&L. Display zero/gain cases neutrally. Distinguish valuation, shortfall and exposure. Use accessible labels and clear amounts.
- Clicking contribution opens amount and formula inputs, observed orders and event IDs, price/qty/time, exact pre-decision book. Link to related timeline markers; if many events, show expandable table, grouped as needed. All evidence must resolve to actual engine records.
- Button “Rewind & test another strategy” at a relevant pre-decision checkpoint. Show which order action is replaced and which history is kept. Only eligible checkpoints enabled, clear reason otherwise.
- Give priority to meaningful loss analysis, not decorative dashboard. No generic AI chat.

### Screen 4 — Counterfactual replay
- Present original decision time, already completed contracts, remaining target, fixed seed/external scenario/deadline. Select other policy; call real branch API.
- Show synced original and alternative P&L/execution/fill paths with marker at fork and shared prefix. 
- Compare net P&L and component deltas plus completion/residual exposure (not merely profit ranking). Explain differences from actual logs and quantities. Distinguish “in this hypothetical scenario” from real performance.
- Return to original and replace branch controls. No fabricated improvement or nested branching.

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

### Pilot user validation (impact)
Recruit approximately 8–12 consenting learners/developers, optionally one knowledgeable reviewer for financial language. Anonymous test IDs, no private financial data. Do not fabricate feedback. Compare task accuracy and completion time for baseline summary/order records vs evidence-linked diagnosis and branch, using comparable distinct scenarios and counterbalanced order where feasible, avoiding answer leakage. Predefine correct cause/evidence/interpretation rubric; goal at least 8/10 correct with 10 participants, report actual denominator and baseline, time median and errors. NN/g supports task-success/time metrics and cautions that small samples are imprecise [R21b]. This is exploratory evidence, not statistical proof. Improve confusing flow; report genuine failures or absence of pilot honestly.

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

No optional AI, extra assets or paint before P0. If blocked/short on time, remove cosmetic or optional work first. Do not silently sacrifice matching, finance or genuine fork; tell owner if scope must change. At research time official submission deadline is 26 Dec 2026 11:45 PM PST = 27 Dec 2026 3:45 PM SGT [R2]; recheck official page. Begin early, integrate each phase before expanding.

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
No code/build claimed as already present; this document specifies what agents must implement. Use multi-stage Docker to compile binary/frontend, serve web assets with API, independent offline demo [R26]. GitHub CI runs actual commands. Public hosting optional if verified.

## 12. Presentation, portfolio, submission

### 60–90 sec judge demo
1. Problem (10 sec): correctly sized planned hedge can fail during actual execution.
2. Run one configured **simulated** shock (10 sec). Three policies and shared external event sequence.
3. Show actual loss or gain attribution (15 sec), incomplete amount, correct units.
4. Click evidence (15 sec): order ID, time, request/fill, depth/limit and math.
5. Rewind to before that decision (15 sec), choose alternate policy; unchanged prefix and external tape, compare real simulated outcomes. Do not script fake improvement.
6. Show actual test/benchmark/pilot evidence (10 sec) if collected; clearly distinguish fixture and experiment from reality.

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

## 14. Definition of done

- [ ] Relevant agent skill workflows in §0 applied or transparently documented as unavailable with verified fallback; actual tests and evidence recorded in PROGRESS.md.
- [ ] Three actual implemented policies and finite-liquidity exchange with passing core tests.
- [ ] Versioned configurations, immutable tape, real contract specs, clearly synthetic data.
- [ ] Exact integer ledger and decomposition; golden fixture and signed edge cases pass.
- [ ] Genuine clickable evidence, not prewritten fake results.
- [ ] Branch preserves prefix/market event tape/marks/deadline/prior executions; no-op test and changed-policy test.
- [ ] React application uses true API outputs, including zero fills/positive outcomes/errors; end-to-end test.
- [ ] Actual benchmarks, documented methodology; user test results or explicitly marked not yet performed.
- [ ] Reproducible build/CI, project sources, original work/AI disclosures and licenses.
- [ ] Competition presentation distinguishes test case, simulation output and real evidence; no unsupported winning claims.

**Owner clarification rule:** Ordinary implementation details may be selected and documented within this contract. If missing information affects agreed scope, financial formulas, experimental fairness, licensing, credentials/spending, or user intent, stop and ask the owner rather than guessing. Do not change acceptance criteria to conceal failure. Build the smallest complete evidence-linked counterfactual hedge diagnosis workflow first.
