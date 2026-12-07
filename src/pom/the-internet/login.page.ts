import type { User } from '@data/users'
import { BasePage, step } from '@pom/base.page'

export class TheInternetLoginPage extends BasePage {
  protected readonly url = '/login'

  readonly username = this.page.locator('#username')
  readonly password = this.page.locator('#password')
  readonly submit = this.page.locator('button[type=submit]')
  readonly flash = this.page.locator('#flash')

  @step
  async login(user: User): Promise<void> {
    await this.username.fill(user.username)
    await this.password.fill(user.password)
    await this.submit.click()
  }
}
