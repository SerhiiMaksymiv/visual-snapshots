import { test } from '@playwright/test'
import { sites } from '../sites'
import { pagesFor, tagFor, userNames } from '../src/define'
import { shoot } from '../src/snapshot'

for (const site of sites) {
  for (const userName of userNames(site)) {
    test.describe(`${site.name} / ${userName}`, { tag: tagFor(site.name, userName) }, () => {
      for (const shot of pagesFor(site, userName)) {
        test(shot.name, async ({ page }) => {
          test.skip(!!shot.skip, shot.skip)
          await shoot(page, site, shot)
        })
      }
    })
  }
}
