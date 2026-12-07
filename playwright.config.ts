import 'dotenv/config'
import { defineConfig, devices, type Project } from '@playwright/test'
import { sites } from './sites'
import { authFile, projectName, tagFor, userNames } from './src/define'

const exact = (tag: string) => new RegExp(`${tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(\\s|$)`)

const projects: Project[] = []

for (const site of sites) {
  for (const user of userNames(site)) {
    const name = projectName(site.name, user)
    const grep = exact(tagFor(site.name, user))
    const use = {
      ...devices['Desktop Chrome'],
      baseURL: site.baseURL,
      viewport: site.viewport ?? { width: 1920, height: 1080 },
    }

    if (site.login) {
      projects.push({ name: `setup:${name}`, testMatch: /auth\.setup\.ts/, grep, use })
    }

    projects.push({
      name,
      testMatch: /pages\.spec\.ts/,
      grep,
      dependencies: site.login ? [`setup:${name}`] : [],
      use: { ...use, storageState: site.login ? authFile(site.name, user) : undefined },
    })
  }
}

export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',
  // baselines/<site>-<user>/<page>.png — committed to git
  snapshotPathTemplate: '{testDir}/../baselines/{projectName}/{arg}{ext}',
  // First run of a new page writes its baseline instead of failing; `npm run update` refreshes all.
  updateSnapshots: 'missing',

  timeout: 90_000,
  expect: {
    timeout: 30_000,
    toHaveScreenshot: { animations: 'disabled', caret: 'hide', scale: 'css' },
  },

  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: Number(process.env.RETRIES ?? 0),
  workers: process.env.WORKERS ? Number(process.env.WORKERS) : undefined,

  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    headless: process.env.HEADLESS !== 'false',
    navigationTimeout: 60_000,
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },

  projects,
})
