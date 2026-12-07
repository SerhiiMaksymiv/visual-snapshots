import { test, expect } from '@fixtures/index'
import { Pages } from '@data/data'

test.describe(`Playwright Docs - Anonymous`, async () => {

  test.beforeEach(async ({ playwrightDocsHome }) => {
    await playwrightDocsHome.open()
  })

  test('Home', async ({ playwrightDocsHome }) => {
    await playwrightDocsHome.screenshotMask(
      Pages.PLAYWRIGHT_DOCS_ANONYMOUS_HOME_PAGE,
      [playwrightDocsHome.navbar.githubStars]
    )
  })

  test('Docs Intro', async ({ playwrightDocsHome, playwrightDocs }) => {
    await playwrightDocsHome.navbar.docs.click()
    await expect(playwrightDocs.title).toBeVisible()
    await playwrightDocs.screenshot(Pages.PLAYWRIGHT_DOCS_ANONYMOUS_INTRO_PAGE)
  })

  test('Search Modal', async ({ playwrightDocsHome }) => {
    await playwrightDocsHome.navbar.search.click()
    await expect(playwrightDocsHome.searchModal).toBeVisible()
    await playwrightDocsHome.screenshot(
      Pages.PLAYWRIGHT_DOCS_ANONYMOUS_SEARCH_MODAL,
      { element: playwrightDocsHome.searchModal }
    )
  })
})
