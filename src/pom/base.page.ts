import { config } from '@config'
import { expect, test as baseTest, type Locator, type Page } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

export type ClipSettings = {
  width: number
  height: number
}

export type ScreenshotOptions = {
  /** Screenshot only this element. */
  element?: Locator
  /** Max differing pixels for this screenshot. */
  diff?: number
  /** Pause (ms) before the screenshot, after the page is stable. */
  timeout?: number
  fullPage?: boolean
}

/** Wraps a page-object method in test.step() so it shows up in traces and reports. */
export function step<This extends object, Args extends any[], Return>(
  target: (this: This, ...args: Args) => Promise<Return>,
  context: ClassMethodDecoratorContext<This, (this: This, ...args: Args) => Promise<Return>>,
) {
  function replacementMethod(this: This, ...args: Args): Promise<Return> {
    const argsStr = args.length > 0 ? (() => { try { return '\n' + JSON.stringify(args) } catch { return '' } })() : ''
    const name = this.constructor.name + ' ' + (context.name as string) + argsStr
    return baseTest.step(name, async () => target.call(this, ...args))
  }
  return replacementMethod
}

export abstract class Component {
  constructor(public readonly component: Locator) {}
}

export abstract class BasePage {
  /** Path relative to the project's baseURL, used by open(). */
  protected abstract readonly url: string

  constructor(public readonly page: Page) {}

  @step
  async open(): Promise<void> {
    await this.page.goto(this.url)
  }

  @step
  async go(url: string): Promise<void> {
    await this.page.goto(url)
  }

  /** Waits for network, fonts and images to settle, then pauses `ms`. */
  @step
  async waitForStable(ms: number = config.screenshotTimeoutMs): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded')
    await this.page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => {})
    await this.page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all(
        Array.from(document.images)
          .filter(img => !img.complete)
          .map(img => new Promise(resolve => { img.onload = img.onerror = resolve })),
      )
    })
    if (ms > 0) await this.page.waitForTimeout(ms)
  }

  /** Saves the baseline if missing (or COLLECT=true), otherwise compares against it. */
  @step
  async screenshot(fileName: string, opts?: ScreenshotOptions): Promise<void> {
    await this.capture(fileName, { ...opts, mask: [] })
  }

  /** Same as screenshot(), with the given locators painted over (dates, counters...). */
  @step
  async screenshotMask(fileName: string, mask: Locator[], element?: Locator, diff?: number): Promise<void> {
    await this.capture(fileName, { element, diff, mask })
  }

  /** Screenshot of a fixed-size area starting at the element's top-left corner. */
  @step
  async screenshotClip(fileName: string, element: Locator, clipSettings: ClipSettings = config.screenshot.defaultClip): Promise<void> {
    await expect(element).toBeVisible()
    await this.waitForStable()
    const box = await element.boundingBox()
    const clip = { x: box?.x ?? 0, y: box?.y ?? 0, ...clipSettings }
    const imagePath = path.join(config.snapshots, fileName)

    if (!fs.existsSync(imagePath) || config.collect) {
      await this.page.screenshot({ path: imagePath, clip, animations: 'disabled', caret: 'hide' })
    } else {
      await expect.soft(this.page).toHaveScreenshot(fileName, { clip, maxDiffPixels: config.maxDiffPixels })
    }
  }

  private async capture(fileName: string, opts: ScreenshotOptions & { mask: Locator[] }): Promise<void> {
    await this.waitForStable(opts.timeout)
    const target = opts.element ?? this.page
    const fullPage = opts.element ? undefined : opts.fullPage
    const imagePath = path.join(config.snapshots, fileName)

    if (!fs.existsSync(imagePath) || config.collect) {
      await target.screenshot({ path: imagePath, mask: opts.mask, fullPage, animations: 'disabled', caret: 'hide' })
    } else {
      await expect.soft(target).toHaveScreenshot(fileName, {
        mask: opts.mask,
        fullPage,
        maxDiffPixels: opts.diff ?? config.maxDiffPixels,
      })
    }
  }
}
