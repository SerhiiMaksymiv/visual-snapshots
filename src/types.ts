import type { Page } from '@playwright/test'

/** A value resolved lazily at runtime (so missing env vars only fail the site that uses them). */
export type Secret = string | (() => string)

export type User = {
  username?: Secret
  password?: Secret
  /** Any extra values a login step can reference as {{key}} (e.g. otp seed, tenant). */
  [key: string]: Secret | undefined
}

/** One declarative login step. Selectors are Playwright selectors (css, text=, role=, xpath=...). */
export type LoginStep =
  | { goto: string }
  | { fill: string; value: string }
  | { click: string; optional?: boolean }
  | { press: string; key: string }
  | { waitFor: string; state?: 'visible' | 'hidden' | 'attached' | 'detached' }
  | { waitForUrl: string | RegExp }

export type LoginContext = { page: Page; user: User; userName: string; site: Site; resolve: (s: Secret | undefined) => string }

export type LoginConfig =
  | {
      /** Page to open before running steps (relative to baseURL or absolute). */
      url: string
      steps: LoginStep[]
      /** How to know the login succeeded. At least one is recommended. */
      success?: { selector?: string; url?: string | RegExp }
    }
  /** Fully custom login for SSO / MFA / anything the steps can't express. */
  | ((ctx: LoginContext) => Promise<void>)

export type PageShot = {
  /** Unique (per site) name; also used as the baseline file name. */
  name: string
  /** Path relative to baseURL, or an absolute URL. */
  path: string
  /** Only take this shot for these users (default: all users of the site). */
  users?: string[]
  /** Extra interaction before the screenshot: open a menu, apply a filter, etc. */
  before?: (page: Page) => Promise<void>
  /** Wait until this selector is visible before taking the screenshot. */
  waitFor?: string
  /** Selectors painted over with a solid box (dynamic content: dates, counters, avatars). */
  mask?: string[]
  /** CSS selectors hidden with visibility:hidden (keeps layout). */
  hide?: string[]
  /** Screenshot only this element instead of the viewport/page. */
  element?: string
  fullPage?: boolean
  maxDiffPixels?: number
  maxDiffPixelRatio?: number
  /** Extra wait (ms) after the page settles. Overrides SETTLE_MS. */
  settleMs?: number
  /** Skip with a reason (keeps the entry visible in reports). */
  skip?: string
}

export type Site = {
  /** Lowercase id: [a-z0-9_-]. Used in project names and baseline folders. */
  name: string
  baseURL: string
  /** Omit for public sites: pages run once as the "anonymous" user. */
  login?: LoginConfig
  users?: Record<string, User>
  pages: PageShot[]
  viewport?: { width: number; height: number }
  /** Selectors masked on every page of this site. */
  mask?: string[]
  /** CSS selectors hidden on every page of this site (cookie banners, chat widgets...). */
  hide?: string[]
  /** Runs right after each page is opened, for every page (e.g. dismiss a cookie banner). */
  onPage?: (page: Page) => Promise<void>
}

export const ANONYMOUS = 'anonymous'
