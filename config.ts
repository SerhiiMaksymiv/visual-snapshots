import 'dotenv/config'
import path from 'node:path'

const root = __dirname

export const config = {
  timeout: 90_000,
  expectTimeout: 30_000,
  navigationTimeout: 60_000,

  /** Pause after the page is stable, before a screenshot. */
  screenshotTimeoutMs: Number(process.env.screenshotTimeout ?? 1_000),
  maxDiffPixels: Number(process.env.maxDiffPixels ?? 200),
  screenshot: {
    defaultClip: { width: 200, height: 40 },
  },

  /** COLLECT=true overwrites baselines instead of comparing against them. */
  collect: process.env.COLLECT === 'true',

  headless: process.env.headless !== 'false',
  retries: Number(process.env.retries ?? 0),
  workers: process.env.workers ? Number(process.env.workers) : undefined,
  forbidOnly: !!process.env.CI,

  root,
  testDir: path.join(root, 'src/tests'),
  setup: path.join(root, 'src/setup'),
  snapshots: path.join(root, 'src/data/snapshots'),
  storage: path.join(root, 'src/data/storage'),
  testResults: path.join(root, 'test-results'),
  playwrightReport: path.join(root, 'playwright-report'),

  loginStorageStateFile: (site: string, user: string): string =>
    path.join(root, 'src/data/storage', `${site}.${user}.auth.storage.json`),
}
