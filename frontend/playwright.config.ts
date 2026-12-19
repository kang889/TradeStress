import { defineConfig } from '@playwright/test';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const windows = process.platform === 'win32';
const localPython = resolve(windows ? '../.venv/Scripts/python.exe' : '../.venv/bin/python');
const python = process.env.TRADESTRESS_PYTHON ?? (existsSync(localPython) ? localPython : 'python');

export default defineConfig({
  testDir: './tests',
  // One worker: the shared local server exposes only two bounded engine slots, so parallel runs can hit engine_busy.
  workers: 1,
  use: {
    baseURL: 'http://127.0.0.1:8000',
    browserName: 'chromium',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    viewport: { width: 1440, height: 960 },
  },
  webServer: {
    command: `"${python}" -m uvicorn app.main:app --host 127.0.0.1 --port 8000`,
    cwd: '../backend',
    url: 'http://127.0.0.1:8000/health',
    timeout: 20_000,
    reuseExistingServer: !process.env.CI,
  },
});
