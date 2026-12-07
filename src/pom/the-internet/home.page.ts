import { BasePage } from '@pom/base.page'
import { TheInternetHeader } from '@components/the-internet.header'

export class TheInternetHomePage extends BasePage {
  protected readonly url = '/'

  readonly header = new TheInternetHeader(this.page.getByRole('link', { name: 'The Internet: home' }))

  /** Example list link on the home page, e.g. link('Dropdown'). */
  link(name: string) {
    return this.page.getByRole('link', { name, exact: true })
  }
}
