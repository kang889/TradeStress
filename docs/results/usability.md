# AI-assisted usability walkthroughs

These are observations from scripted Chromium sessions on the running TradeStress application. They are separate from the [pending human pilot](../human-pilot.md). Playwright used the actual API and native simulator, with desktop at 1440 × 960 and the learner walkthrough at 390 × 844.

## Findings and retests

| Perspective and reproduction | Severity | Initial observation | Improvement and verification |
| --- | --- | --- | --- |
| Junior trader. Use 5 minutes with 150,000 barrels and a 100-contract target. Open Immediate → Incomplete hedge → decision-0. | Medium | The order book updated near the top of the page while evidence was reviewed lower down. A user had to return to the timeline to inspect the depth. [Before](usability-before/trader-evidence.png) | Added an inline pre-decision book and a button that focuses the selected timeline. Playwright checks both the inline book and focus transfer. [After](usability-after/trader-evidence.png) |
| Trading developer. Run the above shock or Golden A and inspect a second where a fill and an expiry occur. | Medium | An expiry marker replaced the fill marker at the same second. Pointer crosshair time could also differ from the evidence cursor. [Before](usability-before/trader-evidence.png) | Keep fill and expiry markers in distinct groups and show a cursor dot tied to the scrubber. The developer reran a later checkpoint and checked the preserved prefix and second replacement. [After](usability-after/trader-evidence.png) · [Prefix replay](usability-after/developer-verified-prefix.png) |
| Finance learner. On a 390-pixel viewport, configure liquidity crisis, seed 28, 3,000 barrels and a one-contract target. Compare policies. | Medium | Residual barrels and terminal P&L were separated by horizontal scrolling. The favorable signed shortfall could be read without noticing the unfilled hedge. [Before](usability-before/learner-mobile.png) | Stacked policy metrics on mobile and clarified the sign of shortfall. The retest shows 0/1 filled, +$630 marked P&L and 3,000 residual barrels. The alternative fills one and keeps 2,000 barrels exposed. [After](usability-after/learner-mobile.png) · [Branch](usability-after/learner-mobile-branch.png) |

A separate browser test submits an invalid downward shock and recovers to a generated neutral $0.00 result. The primary workflow also checks a worse alternative, and the desktop and mobile suites verify the actual branch response. These walkthroughs test functionality and surface interface friction. They do not estimate user completion rates or learning outcomes.

## v1.2 clarity redesign — scripted walkthroughs (December 2026)

These sessions compare the baseline prototype (commit `719d485`, served from the previously built Docker image) against the implemented §9 redesign. Both use the same native engine and Python ledger; only the React presentation changed. Chromium via `@playwright/test` 1.61.1, desktop 1440 × 960 and mobile 390 × 844. Screenshots are in [`redesign-v1_2/`](redesign-v1_2/). These are AI-assisted defect-finding sessions, not human-pilot results; the [human pilot](../human-pilot.md) remains pending.

The baseline and redesign render identical financial numbers for Golden A (net −$4,800.00, 8/10 filled, incomplete hedge −$4,000.00, execution-price gap −$800.00; the TWAP fork is −$16,200.00, 2/10, delta −$11,400.00 and +6,000 residual barrels). The redesign changes labels, ordering and added context, not values.

| Perspective and reproduction | Severity | Baseline observation | Redesign change and verification |
| --- | --- | --- | --- |
| Hackathon judge scanning for the outcome first. Run Golden A, read the top of the Compare view. | Medium | The page led with "Market replay" and a chart; the completed hedge showed "8 / 10 CL" with no percent, and there was no one-line outcome statement. Baseline shots: [`baseline-trader-evidence.png`](redesign-v1_2/baseline-trader-evidence.png). | The stage is now "Compare execution strategies"; the metric reads "8 / 10 CL · 80%" and a signed outcome sentence names physical −$20,000.00 and short-futures +$15,200.00 reconciling to −$4,800.00. The comparison table (with one-line policy descriptions) appears before the timeline. [`02-compare.png`](redesign-v1_2/02-compare.png) |
| Finance student following the four questions. Move Configure → Compare → Investigate → Replay. | Medium | Navigation was "Configure / Replay & diagnose", mixing the compare, investigate and replay steps under one label. | The breadcrumb now names the four stages explicitly, with Investigate scrolling to the diagnosis section and Replay for the counterfactual. Section headings read "Compare execution strategies", "Final results at deadline", "Investigate the result" and "Counterfactual replay". [`03-investigate.png`](redesign-v1_2/03-investigate.png) · [`04-replay.png`](redesign-v1_2/04-replay.png) |
| Trainee trader distinguishing final results from the scrubber state. | Low | Terminal metrics sat directly above a scrubbable chart with no statement that the chart was time-selected rather than final. | "Final results at deadline" labels the terminal table; the timeline carries the note "The chart shows replay state at the selected time, not the final results above." The table footnote states completion percent is of the intended hedge target, not physical inventory (§9.3). |
| Mobile reader at 390 px. Run Golden A on a narrow viewport. | Low | — | The comparison table reflows to stacked per-policy cards, metrics stack two-up, the outcome line wraps, and there is no horizontal page scroll. [`05-compare-mobile.png`](redesign-v1_2/05-compare-mobile.png) |

### Accessibility and regression checks (verified)

- Scoped axe-core scan (`@axe-core/playwright`, WCAG 2.0 A/AA) over Configure, Compare, Investigate and Replay: zero serious or critical violations. One pre-existing serious issue surfaced and was fixed — the chart container used `role="img"` while the TradingView attribution link inside it is focusable (`nested-interactive`); the container is now `role="group"`, which legitimately contains the link and keeps the required credit and keyboard access.
- Full `@playwright/test` suite: 9/9 passing single-worker (workflow, four personas, accessibility, two capture specs). The config now pins one worker because the local server exposes only two bounded engine slots and parallel runs could hit `engine_busy`.
- Backend `pytest`: 21/21. C++ `ctest -C Release`: 1/1 (the aggregate Catch2 target). Generated TypeScript schema still matches the Pydantic models (`export_schema.py --check`), confirming no API change. Graphify `explain "Workspace"` shows the component reaches only `format.ts` helpers and child UI components — no edge into the Python ledger or C++ engine.


## v1.3 focused workflow — planned checks (19 December 2026)

Baseline is `d3f624d3f7091247148bb4f6886fa2924d18e246` (v1.2). The previous section records actual reported v1.2 scripted checks; do not relabel those as v1.3 results. The following source/screenshot review findings are pending runtime retests, not new human observations or a measured redesign benefit.

| Finding in v1.2 | Required v1.3 retest |
| --- | --- |
| Compare and Investigate share a long scroll view; current breadcrumb lacks Investigate active state | Four focused views; direct action before charts; accurate active stage and preserved context |
| Formula and technical IDs compete with the explanation; incomplete hedge is default even when another contribution dominates | Material signed contribution and linked cause/observed event/monetary impact first; exact book; all six categories and expandable technical trace; test zero and positive cases |
| Branch comparison has detailed terminal table below charts and no upfront delta decomposition | Original/alternative aligned outcomes and signed differences above charts; Golden A −$12,000 + $600 = −$11,400; verify mixed and neutral outcomes |
| Changing alternate selection or returning to original can leave misleading or reset context | Pending/evaluated identity, error recovery, retained original run/policy/evidence/checkpoint/cursor |
| Selected-time chart labels and metrics can be confused with terminal values | Explicit final vs selected-time values using authoritative traces; test seek and pre/post state |

Capture fresh actual browser screenshots at 1440 × 960 and 390 × 844 in `docs/results/redesign-v1_3/` (do not overwrite v1.2 or older evidence). Record commit, scenario/seed, severity, reproduction, baseline/new behavior, actual assertions, results and durations. Run all docs/testing.md and BUILD.md §9.6 gates. Human task accuracy and completion time belong to the separate [pilot protocol](../human-pilot.md); no generated human feedback. No v1.3 captures or new runs claimed yet.

## v1.3 focused workflow — scripted walkthrough results (19 December 2026)

Scripted Chromium sessions by Kiro (AI-assisted) through `@playwright/test` 1.61.1 against the real C++ engine and Python API on the same local server. Baseline: v1.2 commit `d3f624d`, rebuilt in a temporary worktree and served on a second port with the identical backend. Revised: v1.3 working tree on `18da5ef`. These are defect-finding observations, **not human feedback**; the [human pilot](../human-pilot.md) remains pending. The table above is superseded by these runtime results.

Screenshots: baseline [`redesign-v1_3/baseline-v1_2/`](redesign-v1_3/baseline-v1_2/), revised [`redesign-v1_3/v1_3/`](redesign-v1_3/v1_3/) (desktop 1440 × 960 and mobile 390 × 844; files `*-1-configure` … `*-5-replay-pending-change`, plus per-persona `judge-*`, `trader-*`, `developer-*`, `learner-*`). Older `719d485` and v1.2 captures are untouched.

### Measured layout (Golden A, top-of-element y in CSS px from page top)

| Measure | v1.2 desktop | v1.3 desktop | v1.2 mobile | v1.3 mobile |
| --- | --- | --- | --- | --- |
| Compare page height | 2,619 (Compare + Investigate on one page) | 1,689 | 4,407 | 3,005 |
| Investigate action | none; diagnosis heading at 1,436, below the chart (961) | 909, above the chart (1,168) | diagnosis at 2,596 | 1,707, above the chart (2,186) |
| Cause / finding | 1,436 + scroll | 338 on its own view | 2,596 + scroll | 382 |
| Rewind action | 2,492 | 746 | 4,286 | 1,027 |
| Replay: comparison vs chart | terminal table 1,257, below chart 709 | comparison 563 and "Why the result changed" 928, above chart 1,536 | table 1,570 below chart 1,028 | 776 and 1,270, above chart 2,194 |

### Findings, fixes and reruns

| Perspective and reproduction | Severity | Baseline (v1.2) observation | v1.3 change and verification |
| --- | --- | --- | --- |
| Hackathon judge. Run example, read top to bottom. | High | Diagnosis sat below the chart on one long page; there was no Investigate action and the breadcrumb never showed Investigate as active. | Four views with an active stage button. **Investigate Immediate** sits after the comparison table, before the chart; Investigate leads with the outcome sentence, the largest contribution and the finding. Judge spec asserts the action is within 1.2 screens and the finding within the first screen. |
| Hackathon judge. Fork Immediate → TWAP-style. | High | The only explanation was "$11,400.00 lower"; the component table sat below the chart. | Original vs alternative table, then "Why the result changed": "Incomplete hedge −$12,000.00 (larger loss) and execution price gap +$600.00 (smaller loss) sum to the −$11,400.00 net change", an exact-sum check, then charts. DOM-order assertion added. |
| Trading developer. After a branch, change the alternative without running it. | High | The old TWAP-style result stayed in place under a "Liquidity-aware" selector with no pending notice (`baseline-v1_2/desktop-4-replay-pending-change.png`). | Pending notice, "(last run)" column header and dashed stale panels until a new result returns. The first version dimmed stale panels with opacity, which failed axe colour contrast on the "verified" badge; it now uses a dashed border instead. |
| Commodity trader. Compare at the decision second. | Medium | The book at 02:05 read "No bid or ask" after the fill consumed the bids, although 8 CL at $79.90 existed before the order. | The selected-time panel and book are pinned before the order decision by default ("02:05 · before the order decision", 0 / 10 CL, $79.90 visible); scrubbing to 02:06 shows 8 / 10 CL and −$800.00 so far, with a caption that an order may have consumed earlier bids. |
| Finance learner (mobile). Liquidity crisis, seed 28, 3,000 bbl, 1 CL. | High (false cause) | — (v1.2 showed the server note only). The first v1.3 finding said "IOC remainder expired after the visible bids were exhausted", which is wrong: the bid side was empty when the order arrived. | The cause now separates empty-book expiries from exhausted bids using the recorded pre-decision book: "expired unfilled because the bid side was empty when the order arrived". The execution-price component with no fills shows an honest empty state with no book and no rewind. |
| Commodity trader. Positive incomplete hedge (shock up, seed 31, 25,000 bbl, 25 CL). | Medium | Not covered. | Finding shows "unfilled 7 CL" and "This is a gain from the price move, yet those barrels stayed exposed to it"; the row reads "Gain" in words. |
| Trading developer. TWAP-style, Timing, checkpoint-2, then click a reference-price event. | Medium | Clicking any event could move the selected fork. | Events with no decision in the selected component leave the checkpoint unchanged (asserted); returning from Replay keeps checkpoint-2. |
| Mobile reader, Investigate. | Medium | — | The finding first rendered after the six-row list; on single-column layouts it now comes first. A sticky touch hover made an unselected row look selected; hover styling is now limited to pointer devices. |
| Mobile reader, Replay. | Medium | — | axe reported a non-focusable horizontally scrolling region in the delta table; cells now wrap at 390 px with no page overflow. |
| Any user, charts. | Low | The "Expiry" marker could be read as futures contract expiry. | Marker reads "IOC remainder", and the legend explains it along with each pane's unit. |

Mixed outcomes: the learner case fork (Immediate → Liquidity-aware) gives −$260.00 net and −1,000 residual barrels; the UI states "This is a trade-off: one measure improved while the other worsened", asserted in the test. A search over 768 generated comparisons (2,304 policy runs; 5- and 30-minute windows, all three scenarios, both shock directions, several sizes and seeds 20–39) found no price-bound expiry and no all-zero attribution, so those branches of the finding text are covered by code review only, not by a real-run test.

Final run: `npx playwright test` 16/16 passed in 19.9 s — workflow 5, personas 6, accessibility 3 (axe at 1440 and 390 px plus a keyboard-only path) and capture 2. Commands are in [testing](../testing.md).

## v1.4 visual refinement — scripted walkthrough results (19 December 2026)

Scripted Chromium sessions by Kiro (AI-assisted) through `@playwright/test` 1.61.1 against the real C++ engine and Python API on one local server (Windows 11, Node 25.2.1, Python 3.13.7). Baseline: v1.3 `639313b` UI (HEAD `53497e5` changes docs only), captured from its built bundle before any v1.4 source was built. Revised: v1.4 working tree, uncommitted. These are defect-finding observations, **not human feedback**; the [human pilot](../human-pilot.md) remains pending.

Screenshots: baseline [`redesign-v1_4/baseline-v1_3/`](redesign-v1_4/baseline-v1_3/), revised [`redesign-v1_4/v1_4/`](redesign-v1_4/v1_4/), same file names (`desktop-*`/`mobile-*` stages, `judge-*`, `trader-*`, `developer-*`, `learner-*`). v1.4-only captures: `golden-investigate-incomplete`, `golden-investigate-execution`, `golden-replay-desktop`/`-mobile`, `learner-no-fill-mobile`, `trader-under-hedge-planned`, `timeline-after-branch`. Timeline resize series: `timeline-a-initial-1000px` → `b-widened-1600px` → `c-narrowed-390px` → `d-back-1440px` in both folders.

### Timeline diagnosis (§9.7.4)

| Check | v1.3 baseline | v1.4 |
| --- | --- | --- |
| Golden A Replay, first render at 1440 px | Full 00:00–05:00 across the plot. The owner's symptom did **not** reproduce on first render. | Same |
| Rendered at 1000 px, then widened to 1600 px | Plot kept its bar spacing and right edge: 00:00–05:00 occupied the right ~70%, blank on the left (`baseline-v1_3/timeline-b-widened-1600px.png`). Visible logical range started at bar **−25.54** (25 empty bars before 00:00). | Range locked to 00:00–05:00; logical start ≥ −1 at 1600, 390, 320 and 1440 px |
| Narrowed to 320 px | Only **03:55–05:00** visible; the decision, fill and fork markers were off-screen | 00:00–05:00 |
| Zoom (wheel), then scrub, play/pause | No fit control | Zoom kept through seek and playback; **Fit full timeline** restores 00:00–05:00; a new branch refits |

Root cause (evidence above): `fitContent()` runs once at chart creation, and Lightweight Charts 5.0.8 by default preserves bar spacing when the container resizes, so a later width change adds blank space on the left (wider) or crops the start (narrower). Any reflow after the first fit reproduces the owner's screenshot; window resize is the reliable trigger. Fix: the documented 5.0 option `timeScale.lockVisibleTimeRangeOnResize: true` plus an explicit `fitContent()` button; no package change, no synthetic points. The regression test failed with the option removed (logical start −25.54 at 1600 px) and passed with it.

### Findings, fixes and reruns

| Perspective and reproduction | Severity | Baseline (v1.3) observation | v1.4 change and verification |
| --- | --- | --- | --- |
| Hackathon judge. Run example → Investigate. | Medium | The 10 → 8 → 2 quantities and the −$4,000.00 math were sentences inside the finding ("2,000 unhedged target barrels × −$2.00/bbl ($80.00 decision mark → $78.00 deadline mark) = −$4,000.00."). | Two labelled bars (full hedge 80% filled; child order at 02:05 80% filled, 2 CL IOC remainder) and a two-line worked equation: "2 unfilled CL × 1,000 bbl/CL = 2,000 unhedged target barrels", "2,000 bbl × −$2.00/bbl ($78.00 deadline − $80.00 decision) = −$4,000.00", beside the 02:05 book (8 CL at $79.90). Book-beside-finding and rewind-below-evidence positions asserted. |
| Hackathon judge. Fork Immediate → TWAP-style. | Medium | Outcome sentence, then a six-row delta table to read. | Net P&L change −$11,400.00 and +6,000 bbl tiles; completion bars 8/10 (80%) teal and 2/10 (20%) purple; "worse in this run; one scenario is not a general ranking of strategies"; waterfall −$12,000.00 → +$600.00 → net −$11,400.00 with running totals, zero line and $0 summary for the other four; six-row table in a disclosure. Bar geometry asserted on the common −$12,000…$0 scale. |
| Finance student. Unfamiliar IOC, TWAP, shortfall and basis terms. | Medium | Only inline notes ("IOC remainder (unfilled order quantity cancelled)") in the chart key. | Optional `details` definitions next to use: Compare (short hedge, IOC, TWAP-style, shortfall), Investigate per component, Replay for changed components. Each links its source (CME, IBKR, TT, CFA). Keyboard-openable; axe scan with one open. |
| Trading developer. Resize the browser on Replay. | High | Blank left area or cropped start (above). | Fixed; asserted at 1600/390/320/1440 px plus zoom/seek/play/fit/new branch. |
| Mobile reader, 390 px Replay (v1.4 draft). | Medium | — | The first v1.4 draft's completion bars widened the deadline table so the Change column scrolled out of view. The cell now wraps; a 390 px test asserts no hidden columns (failed before the CSS fix, passes after). |
| Any user, Investigate bars (v1.4 draft). | Low | — | The draft repeated quantities in a legend under each bar and left the bar unlabelled until after it. Caption ("Full hedge: …", "Child order at 02:05: …") now comes first; legend is words only. |
| Any user, chart axis. | Low | Edge tick labels are clipped ("0:00", "05:0"). | Not fixed: library rendering at the fitted edges; the visible-range text below each chart states 00:00–05:00 exactly. |

Generated edge cases (real runs): no fill (liquidity crisis, seed 28, 3,000 bbl, 1 CL) shows 0% filled bars and no fill-price table; positive incomplete hedge (up shock, seed 31, 25,000 bbl, 25 CL) shows 72% filled and "7 unfilled CL × 1,000 bbl/CL = 7,000 unhedged target barrels" with the still-exposed note; under-hedge (150,000 bbl, 100 CL) shows 66.7% of inventory in target and 50,000 bbl outside. Waterfall cases with no real run (all-zero, crossing zero, all-positive, tie, reconciliation failure) are covered by helper tests with directly supplied values (`tests/format.spec.ts`), not market results. The page sizes grew: Investigate desktop 1,008 → 1,161 px, Replay desktop 2,121 → 2,330 px, mobile 2,771 → 3,256 px; outcome, waterfall and evidence still precede the charts (DOM order asserted).

Final run: `npx playwright test` 26/26 in 32.3 s (workflow 5, personas 6, accessibility 4 incl. a 320 px probe, capture 2, v1.4 visual 5, helper 4). No task time, accuracy or learning gain is claimed.

### Original v1.4 plan (kept for traceability; superseded by the results above)

Baseline commit `639313be2982d583823996a545b02bb953cd2532`; owner-provided screenshots of Investigate and Replay show a dense text-heavy selected finding and signed change table, and the replay plot appears compressed toward the right. These are screenshot observations, not human pilot results or a confirmed chart root cause.

| Check | Baseline observation | Proposed v1.4 verification (pending) |
| --- | --- | --- |
| Investigate | Important 10/8/2 quantities and loss calculation embedded in prose | Completion bar and exact worked calculation adjacent to actual book; capture actual evidence and compare task friction |
| Replay | Material contribution deltas available but require table reading | Aligned outcomes + completion and exposure, signed waterfall with exact totals and full detail available |
| Terminology | Technical terms are necessary but unfamiliar to the owner | Optional definitions beside actual evidence and references, check keyboard/touch discovery |
| Plot | Large blank left region in owner's screenshot | Instrument baseline, verify actual default range, resize and Fit full timeline; retain user zoom while seeking |

Use real API/native simulation, Golden A and generated scenarios. Record commit, viewport, actual observations/ranges, severity/reproduction, fixes, screenshots, reruns and limits in `docs/results/redesign-v1_4/`. Compare against v1.3 without replacing historical measurements. Scripted agents are not human respondents; no claimed task time, accuracy gain or winning probability before data is collected.

## v1.5 owner-led walkthrough — 21 December 2026 (qualitative, not formal pilot)

Baseline `a53ba71706faa50fb668e97736623e3b8c8d19b9`. Owner used deployed v1.4 with Golden A and generated liquidity crisis seed 42, 150,000 bbl / 150 CL. Observed in conversation: confusing elapsed 02:05 vs 5-min window; difficulty explaining why each strategy fills a different quantity; conflation of decision/arrival/reference/fill/final prices and short futures with physical sales; question whether doing nothing would earn more; difficulty locating Fit full timeline. Screenshots included 33% zoom, not reliable evidence of default font size. These observations motivated §9.8. Verify readability at normal zoom, clear timeline and exact price/fill relationships, physical-only benchmark, discoverable Reset zoom. No measured accuracy or win odds; future comparison uses same real cases, focused tests and no more than four new screenshots if useful. Keep historical v1.4 results separately.

The v1.5 automated follow-up exercised both scenarios and checked keyboard access, axe and reflow at 1440, 390 and 320 px at normal zoom. Human pilot evidence is pending. [Verification results](../testing.md#v15-focused-regression)
