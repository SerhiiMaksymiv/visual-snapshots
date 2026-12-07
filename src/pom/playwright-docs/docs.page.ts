import { BasePage } from '@pom/base.page'

export class PlaywrightDocsPage extends BasePage {
  protected readonly url = '/docs/intro'

  readonly title = this.page.locator('h1').first()
}
