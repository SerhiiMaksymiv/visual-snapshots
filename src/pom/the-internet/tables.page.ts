import { BasePage } from '@pom/base.page'

export class TheInternetTablesPage extends BasePage {
  protected readonly url = '/tables'

  readonly table1 = this.page.locator('#table1')
  readonly table2 = this.page.locator('#table2')
}
