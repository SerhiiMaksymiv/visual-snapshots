# visual-snapshots

Config-driven visual regression for any website with Playwright:

**log in once per user → open each page → (optional interaction) → screenshot → compare with the baseline.**

You describe a site in one file and the framework generates a login setup project and a screenshot project for each user.

## Quick start

```bash
npm install
npx playwright install chromium
cp .env.example .env      # put credentials here
npm test                  # first run writes baselines, later runs compare
npm run report            # HTML report with expected / actual / diff
```

## How it works

| Step | Where |
|------|-------|
| Each site × user becomes a Playwright project `<site>-<user>` (public sites use `<site>-anonymous`) | `playwright.config.ts` |
| A `setup:<site>-<user>` project logs in and saves the storage state to `.auth/` | `tests/auth.setup.ts`, `src/login.ts` |
| Each page entry becomes one test: goto → `onPage` → `before` → wait to stabilise → `toHaveScreenshot` | `tests/pages.spec.ts`, `src/snapshot.ts` |
| Baselines are stored in `baselines/<site>-<user>/<page>.png` and committed to git | `snapshotPathTemplate` |

Baseline modes:
- **Missing baseline**: it is written, and the test passes (`updateSnapshots: 'missing'`).
- **Baseline exists**: the screenshot is compared and the test fails if more than `MAX_DIFF_PIXELS` differ.
- **`npm run update`**: re-captures all baselines (for example, after an intended UI change).

## Adding a site

1. Create `sites/<name>.site.ts` (start from `sites/_template.sso.ts`):

```ts
import { defineSite, env } from '../src/define'

export default defineSite({
  name: 'shop',
  baseURL: 'https://shop.example.com',
  login: {
    url: '/login',
    steps: [
      { fill: '#email', value: '{{username}}' },
      { fill: '#password', value: '{{password}}' },
      { click: 'button[type=submit]' },
    ],
    success: { selector: '[data-test=account-menu]' },
  },
  users: {
    admin: { username: env('SHOP_ADMIN_USER'), password: env('SHOP_ADMIN_PASS') },
    customer: { username: env('SHOP_USER'), password: env('SHOP_PASS') },
  },
  hide: ['#cookie-banner'],
  pages: [
    { name: 'Home', path: '/' },
    { name: 'Orders', path: '/orders', mask: ['.order-date'] },
    { name: 'Admin', path: '/admin', users: ['admin'] },
  ],
})
```

2. Register it in `sites/index.ts`.
3. Add its env vars to `.env` (and to your CI secrets).

### Login options
- **Declarative steps**: `goto`, `fill`, `click` (with `optional: true` for "Stay signed in?" prompts), `press`, `waitFor`, `waitForUrl`. Values can use `{{username}}`, `{{password}}`, or any other key defined on the user.
- **Custom function**: `login: async ({ page, user, resolve }) => { ... }` for MFA/TOTP, role switching ("view as"), or API logins.
- **No login**: leave out `login` and `users`.

### Page options
`path`, `users`, `before(page)`, `waitFor`, `mask[]`, `hide[]`, `element` (screenshot one element only), `fullPage`, `maxDiffPixels`, `maxDiffPixelRatio`, `settleMs`, `skip`.
Site-level `mask`, `hide`, `viewport`, and `onPage(page)` apply to every page of the site.

## Running a subset

```bash
SITES=shop npm test                         # one site
npx playwright test --project='shop-admin'  # one site/user (its login runs automatically)
npx playwright test -g "Orders"             # by page name
npm run update -- --project='shop-*'        # refresh one site's baselines
```

## Environment

| Var | Default | |
|-----|---------|--|
| `SITES` | all | Comma-separated list of site names to run |
| `HEADLESS` | `true` | |
| `WORKERS` | Playwright default | |
| `RETRIES` | `0` | |
| `SETTLE_MS` | `500` | Pause after the page becomes stable, before the screenshot |
| `MAX_DIFF_PIXELS` | `200` | |

## Tips for stable screenshots
- Mask dynamic content such as dates, counters, avatars, and pagination.
- Hide third-party overlays (cookie banners, chat widgets) at site level.
- Create baselines on the same OS that runs CI (fonts render differently on macOS and Linux). Use the official Playwright Docker image in CI.
