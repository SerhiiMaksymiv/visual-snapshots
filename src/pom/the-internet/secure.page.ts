import { BasePage } from '@pom/base.page'

export class TheInternetSecurePage extends BasePage {
  protected readonly url = '/secure'

  readonly title = this.page.getByRole('heading', { name: 'Secure Area', exact: true })
  readonly flash = this.page.locator('#flash')
  readonly logout = this.page.getByRole('link', { name: 'Logout' })
}
