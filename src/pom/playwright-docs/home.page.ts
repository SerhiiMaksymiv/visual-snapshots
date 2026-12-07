import { BasePage } from '@pom/base.page'
import { PlaywrightDocsNavbar } from '@components/playwright-docs.navbar'

export class PlaywrightDocsHomePage extends BasePage {
  protected readonly url = '/'

  readonly navbar = new PlaywrightDocsNavbar(this.page.locator('nav.navbar'))
  readonly searchModal = this.page.locator('.DocSearch-Modal')
}
