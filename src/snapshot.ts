import { expect, test, type Page } from '@playwright/test'
import { fileSafe } from './define'
import type { PageShot, Site } from './types'

const settleDefault = Number(process.env.SETTLE_MS ?? 500)
const maxDiffDefault = Number(process.env.MAX_DIFF_PIXELS ?? 200)

/** Waits for the page to stop moving: network quiet, fonts loaded, images decoded. */
async function stabilize(page: Page, ms: number): Promise<void> {
  await page.waitForLoadState('domcontentloaded')
  // networkidle never fires on sites with polling/websockets — cap it.
  await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => {})
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(
      Array.from(document.images)
        .filter(img => !img.complete)
        .map(img => new Promise(resolve => { img.onload = img.onerror = resolve })),
    )
  })
  if (ms > 0) await page.waitForTimeout(ms)
}

/** Opens the page, runs its setup, and compares a screenshot against the baseline. */
export async function shoot(page: Page, site: Site, shot: PageShot): Promise<void> {
  await test.step(`open ${shot.path}`, async () => {
    await page.goto(shot.path)
    await site.onPage?.(page)
  })

  if (shot.before) await test.step('before screenshot', () => shot.before!(page))
  if (shot.waitFor) await expect(page.locator(shot.waitFor).first()).toBeVisible()

  await stabilize(page, shot.settleMs ?? settleDefault)

  const hide = [...(site.hide ?? []), ...(shot.hide ?? [])]
  const mask = [...(site.mask ?? []), ...(shot.mask ?? [])].map(s => page.locator(s))
  const target = shot.element ? page.locator(shot.element).first() : page
  if (hide.length) await page.addStyleTag({ content: `${hide.join(',\n')} { visibility: hidden !important; }` })

  await test.step(`screenshot ${shot.name}`, async () => {
    await expect(target).toHaveScreenshot(`${fileSafe(shot.name)}.png`, {
      fullPage: shot.element ? undefined : shot.fullPage,
      mask,
      maxDiffPixels: shot.maxDiffPixelRatio === undefined ? (shot.maxDiffPixels ?? maxDiffDefault) : undefined,
      maxDiffPixelRatio: shot.maxDiffPixelRatio,
    })
  })
}
