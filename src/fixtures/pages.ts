import { test as base } from '@playwright/test'
import { TheInternetLoginPage } from '@pom/the-internet/login.page'
import { TheInternetHomePage } from '@pom/the-internet/home.page'
import { TheInternetSecurePage } from '@pom/the-internet/secure.page'
import { TheInternetTablesPage } from '@pom/the-internet/tables.page'
import { TheInternetDropdownPage } from '@pom/the-internet/dropdown.page'
import { PlaywrightDocsHomePage } from '@pom/playwright-docs/home.page'
import { PlaywrightDocsPage } from '@pom/playwright-docs/docs.page'

type PageFixtures = {
  theInternetLogin: TheInternetLoginPage
  theInternetHome: TheInternetHomePage
  theInternetSecure: TheInternetSecurePage
  theInternetTables: TheInternetTablesPage
  theInternetDropdown: TheInternetDropdownPage
  playwrightDocsHome: PlaywrightDocsHomePage
  playwrightDocs: PlaywrightDocsPage
}

export const pages = base.extend<PageFixtures>({
  theInternetLogin: async ({ page }, use) => use(new TheInternetLoginPage(page)),
  theInternetHome: async ({ page }, use) => use(new TheInternetHomePage(page)),
  theInternetSecure: async ({ page }, use) => use(new TheInternetSecurePage(page)),
  theInternetTables: async ({ page }, use) => use(new TheInternetTablesPage(page)),
  theInternetDropdown: async ({ page }, use) => use(new TheInternetDropdownPage(page)),
  playwrightDocsHome: async ({ page }, use) => use(new PlaywrightDocsHomePage(page)),
  playwrightDocs: async ({ page }, use) => use(new PlaywrightDocsPage(page)),
})
