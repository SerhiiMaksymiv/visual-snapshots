# visual-snapshots

A Playwright + TypeScript framework for visual snapshot tests of any website. It uses the Page Object Model and custom fixtures.

**Flow:** log in once and save the storage state → each test opens a page → navigates/interacts → takes a screenshot → the test ends.
- A missing baseline is saved.
- An existing baseline is compared against the new screenshot.

## Quick start

```bash
npm install
npx playwright install chromium
cp .env.example .env
npm run collect     # create / overwrite all baselines
npm test            # compare against baselines
npm run report      # HTML report with expected / actual / diff
```

## Structure

```
config.ts                         central config: timeouts, paths, COLLECT, diff threshold
playwright.config.ts              _setup → _<site>_setup → <site>-<user> projects
src/
  data/
    sites.ts                      site URLs + users (credentials from .env)
    data.ts                       Pages enum: baseline file names
    snapshots/                    baselines (committed)
    storage/                      saved logins (git-ignored)
  fixtures/
    index.ts                      merged `test` + `expect` — import from here
    pages.ts                      page-object fixtures
    functional.ts                 `conf` (site data), page error collection
  pom/
    base.page.ts                  BasePage, Component, @step, screenshot/screenshotMask/screenshotClip
    components/                   reusable parts (navbar, header...)
    <site>/*.page.ts              page objects per site
  setup/
    global.setup.ts               creates folders, clears old report
    <site>.setup.ts               logs in each user, saves storage state
  tests/
    <site>.<user>.pages.test.ts   one file per site + user
```

## Screenshot helpers (`BasePage`)

| Method | Use |
|---|---|
| `screenshot(Pages.X, { element?, diff?, timeout?, fullPage? })` | Full page, or a single element |
| `screenshotMask(Pages.X, [locators], element?, diff?)` | Paints over dynamic areas (dates, counters, pagination) |
| `screenshotClip(Pages.X, locator, { width, height })` | Fixed-size area starting at the element's top-left corner |

Before each screenshot, the helpers wait for the page to settle: network idle, fonts and images loaded, and then a pause of `screenshotTimeout` ms. Comparisons use `expect.soft`.

## Adding a website

1. **`src/data/sites.ts`**: add the URL and its users:
   ```ts
   shop: {
     url: 'https://shop.example.com',
     users: {
       admin: envUser('SHOP_ADMIN_USER', 'SHOP_ADMIN_PASSWORD'),
       user: envUser('SHOP_USER', 'SHOP_PASSWORD'),
     },
   },
   ```
2. **`src/pom/shop/*.page.ts`**: create a login page and the pages you screenshot. Each extends `BasePage`, sets `url`, defines locators, and marks methods with `@step`.
3. **`src/fixtures/pages.ts`**: register the page objects as fixtures.
4. **`src/setup/shop.setup.ts`**: write one `setup(...)` per user. Each logs in and saves `config.loginStorageStateFile('shop', '<user>')`.
5. **`src/data/data.ts`**: add `Pages` entries such as `SHOP_ADMIN_HOME_PAGE = 'shop-admin-home-page.png'`.
6. **`src/tests/shop.admin.pages.test.ts`** (and `shop.user...`):
   ```ts
   test.describe('Shop - Admin', async () => {
     test.beforeEach(async ({ shopHome }) => {
       await shopHome.open()
     })

     test('Home', async ({ shopHome }) => {
       await shopHome.screenshotMask(Pages.SHOP_ADMIN_HOME_PAGE, [shopHome.navbar.cartCount])
     })
   })
   ```
7. **`playwright.config.ts`**: add the projects:
   ```ts
   siteSetupProject('shop'),
   siteProject('shop', 'admin', sites.shop.url),
   siteProject('shop', 'user', sites.shop.url),
   ```
   A public site needs no setup file: `siteProject('docs', 'anonymous', sites.docs.url, ['_setup'])`.

## Running

```bash
npx playwright test --project=shop-admin                 # one site/user (its setup runs first)
npx playwright test --project='shop-*'                   # every user of a site
npx playwright test --grep "Home"                        # by test title
COLLECT=true npx playwright test --project=shop-admin    # refresh one project's baselines
npm run test:ui                                          # headed
```

## Environment (`.env`)

| Var | Default | |
|---|---|---|
| `COLLECT` | `false` | `true` overwrites baselines instead of comparing |
| `headless` | `true` | |
| `retries` | `0` | |
| `workers` | Playwright default | |
| `screenshotTimeout` | `1000` | Pause (ms) after the page is stable, before the screenshot |
| `maxDiffPixels` | `200` | |

Create baselines on the same operating system that CI uses, because fonts render differently on macOS and Linux.
