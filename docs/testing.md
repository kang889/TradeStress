# Running validation

Use the setup in [README](../README.md) to build the engine and install locked Python and npm dependencies.

## Native gates

```bash
cmake --build build/engine --parallel 6
ctest --test-dir build/engine --output-on-failure
```

For Visual Studio add `--config Release` to the build and `-C Release` to CTest.

```bash
cmake -S engine -B build/sanitizers -DCMAKE_BUILD_TYPE=Debug \
  -DTRADESTRESS_SANITIZERS=ON -DTRADESTRESS_BUILD_BENCHMARKS=OFF
cmake --build build/sanitizers --parallel 6
ctest --test-dir build/sanitizers --output-on-failure
```

On GCC or Clang the debug option enables ASan and UBSan. The native suite covers price/FIFO priority, IOC limits, finite liquidity, cancellation, 128 generated conservation cases, tape repeatability, policy schedules, look-ahead prevention and real golden fills.

## Python ledger, API and fork

From `backend/` with the repository virtual environment active:

```bash
python export_schema.py --check
python -m pytest -p no:cacheprovider
```

Checks include the known-answer fixture through actual C++ matching, signed accounting including zero and upward outcomes, fee/timing separation, every evidence link, bounded request/engine errors, no-intervention replay equality, changed suffix reconciliation and stale request rejection.

## Browser and usability

From `frontend/`:

```bash
npm run build
npx playwright install chromium
npm test
```

Playwright starts Uvicorn if port 8000 is free. It detects the repository virtual environment. To use a different Python executable, set `TRADESTRESS_PYTHON` to its absolute path. Chromium on Linux may require `npx playwright install --with-deps chromium`. Set `TRADESTRESS_CAPTURE_DIR` to a writable directory to save persona screenshots.

[Automated usability findings](results/usability.md) and [human pilot materials](human-pilot.md) track separate activities.


### v1.3 focused workflow regression (pending)

Extend existing workflow/persona/accessibility tests rather than weakening assertions. Test against the actual same-origin engine/API, not hardcoded responses. Preserve the existing Golden A and generated scenario coverage.

- Configure: example vs custom inputs, exact decimal-to-integer ticks (reject invalid precision/range rather than silently round), scenario description, planned coverage, loading/validation.
- Compare: all three aligned final results, exact completion percentage, selected policy, primary Investigate action before chart, distinct selected-time mark/P&L/filled quantities and pre/post book.
- Investigate: focus and active stage, default material contribution, Golden A 10 requested/8 filled/2 unfilled and −$4,000 / −$800, exact timestamps/book, no unrelated checkpoint on evidence selection; all six signed categories, positive and zero cases, no-fill/price-bound/skip evidence as supported by actual cases.
- Replay: real fork, original/alternate results and attribution delta explanation appear before chart (assert DOM/visual order); Golden A −$12,000 + $600 = −$11,400 and +6,000 residual barrels; alternative choice changed but not run, failed/retried branch, late checkpoint with prior fills, ties and mixed signs where real cases permit. Preserve policy, evidence, checkpoint and selected time on return. Do not invent alternate outcome fixtures to prove a favorable branch.
- Accessibility and layout: test each focused stage at 1440 and 390 px; keyboard navigation/focus, labels, non-color sign encoding, chart credit, no page overflow, real page errors/console; keep axe scoped scan plus manual checks.
- Compare scripted before/after cases against v1.2 commit d3f624d; capture new images in results/redesign-v1_3 and document actual findings and test commands. Run full native/sanitizer, Python/schema, frontend and Docker/CI gates. Human pilot remains separate.
