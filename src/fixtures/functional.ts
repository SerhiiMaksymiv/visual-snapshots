import { test as base } from '@playwright/test'
import { sites, type Sites } from '@data/sites'

type FunctionalFixtures = {
  conf: Sites
}

export const functional = base.extend<FunctionalFixtures>({
  conf: async ({}, use) => {
    await use(sites)
  },

  // Collect uncaught page errors per test and attach them to the report.
  page: async ({ page }, use, testInfo) => {
    const errors: string[] = []
    page.on('pageerror', e => errors.push(e.message))
    await use(page)
    if (errors.length) await testInfo.attach('page-errors', { body: errors.join('\n'), contentType: 'text/plain' })
  },
})
