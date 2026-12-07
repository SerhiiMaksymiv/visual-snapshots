import { test as setup } from '@playwright/test'
import { sites } from '../sites'
import { authFile, tagFor } from '../src/define'
import { login } from '../src/login'

for (const site of sites) {
  for (const userName of Object.keys(site.users ?? {})) {
    setup(`login ${site.name} as ${userName}`, { tag: tagFor(site.name, userName) }, async ({ page }) => {
      await login(page, site, userName)
      await page.context().storageState({ path: authFile(site.name, userName) })
    })
  }
}
