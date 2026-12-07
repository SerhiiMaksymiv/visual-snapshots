import { test } from '@fixtures/index'
import { Pages } from '@data/data'

test.describe(`The Internet - User`, async () => {

  test.beforeEach(async ({ theInternetHome }) => {
    await theInternetHome.open()
  })

  test('Secure Area', async ({ theInternetSecure }) => {
    await theInternetSecure.open()
    await theInternetSecure.screenshotMask(
      Pages.THE_INTERNET_USER_SECURE_AREA_PAGE,
      [theInternetSecure.flash]
    )
  })

  test('Tables', async ({ theInternetHome, theInternetTables }) => {
    await theInternetHome.link('Sortable Data Tables').click()
    await theInternetTables.screenshot(
      Pages.THE_INTERNET_USER_TABLES_PAGE,
      { element: theInternetTables.table1 }
    )
  })

  test('Dropdown option 2', async ({ theInternetHome, theInternetDropdown }) => {
    await theInternetHome.link('Dropdown').click()
    await theInternetDropdown.select('2')
    await theInternetDropdown.screenshot(Pages.THE_INTERNET_USER_DROPDOWN_OPTION_2)
  })

  test('Header', async ({ theInternetHome }) => {
    await theInternetHome.screenshotClip(
      Pages.THE_INTERNET_USER_HEADER,
      theInternetHome.header.title,
      { width: 320, height: 40 }
    )
  })
})
