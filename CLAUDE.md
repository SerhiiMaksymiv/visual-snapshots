# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Playwright + TypeScript visual snapshot framework for any website, built with the Page Object Model and custom fixtures. Each test opens a page (with a saved login), navigates, takes a screenshot, and ends. The structure mirrors the bg-auto prod visual suite. See `README.md` for the step-by-step "add a website" guide.

## Commands

```bash
npm install && npx playwright install chromium
cp .env.example .env              # credentials read by envUser() in src/data/sites.ts
npm run check                     # tsc --noEmit (runs automatically as pretest)
npm test                          # compare against baselines (saves missing ones)
npm run collect                   # COLLECT=true: overwrite all baselines
npm run report                    # HTML report with expected/actual/diff
npm run list                      # list projects/tests without running
```

Running a subset:

```bash
npx playwright test --project=the-internet-user                 # one site/user; _setup + _<site>_setup run via dependencies
npx playwright test --grep "Tables"                             # by test title
COLLECT=true npx playwright test --project=the-internet-user    # refresh one project's baselines
```

Env knobs (`.env`): `COLLECT`, `headless`, `retries`, `workers`, `screenshotTimeout` (default 1000), `maxDiffPixels` (default 200).

## Architecture

Path aliases (`tsconfig.json`): `@config`, `@fixtures/*`, `@pom/*`, `@components/*`, `@data/*`. Tests import `test`/`expect` from `@fixtures/index`, never directly from `@playwright/test`.

- `config.ts`: timeouts, paths, `collect`, `maxDiffPixels`, and `loginStorageStateFile(site, user)` → `src/data/storage/<site>.<user>.auth.storage.json`.
- `src/data/sites.ts`: site URLs and users, exposed as the `conf` fixture. `envUser()` reads env vars lazily, so a missing var only fails at login.
- `src/data/data.ts`: the `Pages` enum of baseline file names, `<site>-<user>-<page>.png`.
- `src/pom/base.page.ts`: `BasePage` (abstract `url`, `open()`, `go()`, `waitForStable()`, `screenshot`, `screenshotMask`, `screenshotClip`), `Component`, and the `@step` decorator. Use `@step` on public page-object methods.
- `src/pom/<site>/*.page.ts`: page objects. `src/pom/components/`: reusable components.
- `src/fixtures/pages.ts`: one fixture per page object. `functional.ts`: `conf` and page-error attachment. `index.ts`: merges them.
- `src/setup/global.setup.ts`: creates folders and clears the old report. `src/setup/<site>.setup.ts`: one `setup()` per user that logs in and saves the storage state.
- `src/tests/<site>.<user>.pages.test.ts`: `test.describe` + `beforeEach` (open the start page), then one test per screenshot.

Project wiring (`playwright.config.ts`): `_setup` → `siteSetupProject(site)` (`_<site>_setup`, matches `<site>.setup.ts`) → `siteProject(site, user, url)` (project `<site>-<user>`, matches `<site>.<user>.pages.test.ts`, loads that storage state). For public sites, call `siteProject(site, 'anonymous', url, ['_setup'])`: it has no setup and no storage state. File names must follow these patterns or the project matches nothing.

## Baselines

- Stored flat in `src/data/snapshots/` (`snapshotPathTemplate: <snapshots>/{arg}{ext}`) and committed to git. Saved logins in `src/data/storage/` are git-ignored.
- Screenshot helpers write the file directly when it is missing or `COLLECT=true`; otherwise they compare with `expect.soft(...).toHaveScreenshot`, so one test can report several diffs.
- Before each capture, `waitForStable()` waits for domcontentloaded, networkidle (capped at 15s), fonts and pending images, then pauses `screenshotTimeout` ms. `screenshotClip` first asserts the element is visible, so a bad locator fails quickly instead of hanging in `boundingBox()`.
- Renaming a `Pages` value orphans the old file; delete it.
- Screenshots render differently on each OS, so produce baselines on the same OS as CI.
