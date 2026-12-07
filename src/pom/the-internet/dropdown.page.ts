import { BasePage, step } from '@pom/base.page'

export class TheInternetDropdownPage extends BasePage {
  protected readonly url = '/dropdown'

  readonly dropdown = this.page.locator('#dropdown')

  @step
  async select(value: string): Promise<void> {
    await this.dropdown.selectOption(value)
  }
}
