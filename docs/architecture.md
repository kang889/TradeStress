# Architecture and replay

```mermaid
flowchart LR
    React --> FastAPI
    FastAPI -->|Versioned JSON / bounded subprocess| Native[C++20 matching and execution]
    Tape[Immutable external tape] --> Native
    Native -->|Orders, fills, books, checkpoint state| FastAPI
    FastAPI --> Python[Integer ledger and evidence]
    Python --> React
```

## Native exchange

Per-price FIFO lists retain order priority when a resting order is partially filled. The live ID index stores stable list iterators. A separate seen-ID set rejects reuse after completion or cancellation. The book is noncopyable. Matching and cancellation use integer ticks and quantities. Prices and FIFO traversal determine fills, so hash table order never affects results.

The generated tape is a vector of frames, indexed by relative second. A frame contains its reference mark, reason and clipping flag, stable quote instructions, and an optional noise IOC. An ordered merge visits the mark, cancels prior background IDs, submits new quotes and noise, runs policy decisions, and snapshots the resulting state. At the deadline the engine applies only the terminal mark and values remaining exposure. Native trace times are relative integer nanoseconds. The compact internal cancellation trace aligns each cancellation quantity with the previous frame's ordered quote IDs. Zero means the recorded cancellation found the prior quote already filled. The enriched response retains the actual resting quote records cited by fills, decision books, snapshots, expiry and mark evidence.

Immediate sends a single sell IOC. TWAP-style uses floor-spaced slices with integer remainder assigned to the earliest slices. Liquidity-aware considers the observed depth within a progress-dependent price bound and sizes children from remaining opportunities, pace and a depth cap. The strategy engine has no input for future prices or future tape records.

## Checkpoint replay

1. Python reconstructs the original comparison from the canonical config and validates the supplied tape digest, run digest and selected prefix. The tape hash includes the ordered frames, seed, generator version and event count.
2. Python sends that immutable tape to the native fork process. Native code replays all original user and external instructions up to the pre-decision boundary. It compares the exact price-time queues, mark, time, pending schedule, cursors, sequence and remaining quantity against the recorded boundary.
3. The simulator switches policy in the same in-memory book, at the same tape index. Prior orders and fills retain their IDs. Changed orders use a separate ID range. A null intervention keeps the original scheduler.
4. Python checks the resulting prefix digest, tape, financial anchors and deadline before returning the alternative. The app shows a single branch against the original.

The prefix hash covers snapshots, prior strategy evidence, actual fills and expiry, the checkpoint state, and the compact cancellation outcomes. Evidence-only copies of external quote rows are excluded from the prefix hash because a later fill can cite a quote that was posted earlier. Their canonical instructions are already covered by the tape digest. Digests use compact UTF-8 JSON with sorted object keys and native integer model values. They establish repeatability and identify stale requests.

## Boundaries

C++ exclusively determines market events, fills and stock of orders. Python values inventory and futures from those actual fills. React uses those values and formats display units. The HTTP request cap is 16 KiB, the trusted native request cap is 4 MiB, and output is capped at 24 MiB. The API starts the fixed native binary without a shell, limits simultaneous native executions to two per server process and uses a 15-second subprocess timeout. Input validation, stale checkpoints and availability failures return structured errors. The production frontend and API share an origin.

## v1.6 extension — frontend only

[BUILD.md §9.9](../BUILD.md#99-approved-v16--competition-readiness-and-decision-comparison-p0) keeps all existing boundaries and schema. The initial OPEC+ metadata and all-alternatives flow are locally implemented and verified. The approved expansion to three presets is pending. Static typed historical metadata maps two sourced daily futures observations per choice onto existing valid config fields; engine sees an ordinary synthetic `inventory_shock` with either direction. Do not add an engine/API scenario or market-data service.

Replay adds a compact comparison of both alternatives at one selected original checkpoint. Each uses the existing single-alternative branch endpoint independently, with the original run and prefix identity intact. Bound requests sequentially/reuse exact verified outputs, handle stale/error/partial status, and maintain original + both verified alternatives keyed by checkpoint lineage. Selecting an alternative reuses the existing pairwise chart, signed delta waterfall and evidence. No nested forks, new engine/schema/policy, reinitialization of original, new navigation or automatic financial recommendation. Existing server correctness and cap/timeout checks remain authoritative; client never calculates financial outcomes.

### Approved three-preset refinement (pending)

Generalize `HistoricalContext.tsx` into shared static typed metadata and presentation by preset ID. Replace the current historical booleans in `Setup.tsx` / `main.tsx` with optional draft and completed-run IDs. Use a single registry for mapping inputs, selector, evidence and run-context display; snapshot the ID when submitting a valid request and associate it only with the corresponding successful response. Clear draft identity on Custom or divergence of mapped inputs; preserve it on unrelated edits. Golden A has no preset ID. Drop stale/failed response context. The engine consumes existing config alone, not source metadata; neither the API/schema, matching, ledger, tape nor counterfactual semantics change. Use existing React/TypeScript/CSS; no new dependency or external data requests. [Exact specification and acceptance](../BUILD.md#991-historically-informed-scenario-preset--configure-innovation-impact).
