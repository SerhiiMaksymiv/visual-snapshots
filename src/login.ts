import { expect, type Page } from '@playwright/test'
import { resolveSecret } from './define'
import type { LoginStep, Site, User } from './types'

/** Replaces {{key}} with the user's (resolved) value. */
function interpolate(text: string, user: User): string {
  return text.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key: string) => {
    if (!(key in user)) throw new Error(`Login step references {{${key}}} but the user has no "${key}"`)
    return resolveSecret(user[key])
  })
}

async function runStep(page: Page, step: LoginStep, user: User): Promise<void> {
  if ('goto' in step) {
    await page.goto(interpolate(step.goto, user))
  } else if ('fill' in step) {
    await page.locator(step.fill).fill(interpolate(step.value, user))
  } else if ('click' in step) {
    const target = page.locator(step.click)
    if (step.optional) {
      if (await target.isVisible({ timeout: 3_000 }).catch(() => false)) await target.click()
    } else {
      await target.click()
    }
  } else if ('press' in step) {
    await page.locator(step.press).press(step.key)
  } else if ('waitFor' in step) {
    await page.locator(step.waitFor).waitFor({ state: step.state ?? 'visible' })
  } else if ('waitForUrl' in step) {
    await page.waitForURL(step.waitForUrl)
  }
}

export async function login(page: Page, site: Site, userName: string): Promise<void> {
  const user = site.users?.[userName]
  if (!site.login || !user) throw new Error(`[${site.name}] no login/user "${userName}"`)

  if (typeof site.login === 'function') {
    await site.login({ page, user, userName, site, resolve: resolveSecret })
    return
  }

  await page.goto(site.login.url)
  for (const step of site.login.steps) await runStep(page, step, user)

  const success = site.login.success
  if (success?.url) await page.waitForURL(success.url)
  if (success?.selector) await expect(page.locator(success.selector).first()).toBeVisible()
  if (!success) await page.waitForLoadState('networkidle').catch(() => {})
}
