import { defineConfig, devices } from '@playwright/test'
import { config } from './config'
import { sites } from './src/data/sites'

const commonProject = {
  ...devices['Desktop Chrome'],
  viewport: { width: 1920, height: 1080 },
}

/**
 * One project per site + user. Runs `<name>.<user>.pages.test.ts`
 * with the storage state saved by that site's login setup.
 */
const siteProject = (name: string, user: string, baseURL: string, dependencies: string[] = [`_${name}_setup`]) => ({
  name: `${name}-${user}`,
  testDir: config.testDir,
  testMatch: `${name}.${user}.pages.test.ts`,
  dependencies,
  use: {
    ...commonProject,
    baseURL,
    storageState: dependencies.includes(`_${name}_setup`) ? config.loginStorageStateFile(name, user) : undefined,
  },
})

/** Login setup for a site: `src/setup/<name>.setup.ts`. */
const siteSetupProject = (name: string) => ({
  name: `_${name}_setup`,
  testDir: config.setup,
  testMatch: `${name}.setup.ts`,
  dependencies: ['_setup'],
  use: { ...commonProject, trace: 'retain-on-failure' as const },
})

export default defineConfig({
  timeout: config.timeout,
  expect: {
    timeout: config.expectTimeout,
    toHaveScreenshot: {
      maxDiffPixels: config.maxDiffPixels,
      animations: 'disabled',
      caret: 'hide',
    },
  },

  // Baselines live in one flat folder, named by the Pages enum.
  snapshotPathTemplate: `${config.snapshots}/{arg}{ext}`,
  outputDir: config.testResults,

  fullyParallel: true,
  forbidOnly: config.forbidOnly,
  retries: config.retries,
  workers: config.workers,

  reporter: [['list'], ['html', { open: 'never', outputFolder: config.playwrightReport }]],

  use: {
    headless: config.headless,
    navigationTimeout: config.navigationTimeout,
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },

  projects: [
    {
      name: '_setup',
      testDir: config.setup,
      testMatch: /global\.setup\.ts/,
    },

    siteSetupProject('the-internet'),

    siteProject('the-internet', 'user', sites.theInternet.url),
    siteProject('playwright-docs', 'anonymous', sites.playwrightDocs.url, ['_setup']),
  ],
})
