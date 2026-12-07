import { config } from '@config'
import { expect, test as setup } from '@fixtures/index'

setup.describe('The Internet Login Setup', async () => {

  setup('user login storage state', async ({ conf, theInternetLogin, theInternetSecure }) => {
    await theInternetLogin.go(`${conf.theInternet.url}/login`)
    await theInternetLogin.login(conf.theInternet.users.user)
    await expect(theInternetSecure.title).toBeVisible()
    await theInternetLogin.page.context().storageState({ path: config.loginStorageStateFile('the-internet', 'user') })
  })
})
