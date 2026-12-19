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
