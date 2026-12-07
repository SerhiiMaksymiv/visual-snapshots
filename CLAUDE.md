# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Config-driven visual regression with Playwright: each site is described in one file under `sites/`, and the framework generates login + screenshot projects from it. See `README.md` for the full user-facing option reference.

## Commands

```bash
npm install && npx playwright install chromium
cp .env.example .env              # credentials referenced by env('...') in site files
npm run check                     # tsc --noEmit (the only static check; runs automatically as pretest)
npm test                          # type-check, then run everything
npm run update                    # re-capture ALL baselines (--update-snapshots=all)
npm run report                    # HTML report with expected/actual/diff
npm run list                      # list generated projects/tests without running
```

Running a subset:

```bash
SITES=the-internet npm test                      # one site (unknown names throw)
npx playwright test --project='the-internet-user' # one site/user; its setup:<project> login runs via dependency
npx playwright test -g "Tables"                  # by page name
npm run update -- --project='the-internet-*'     # refresh one site's baselines
```

Env knobs: `SITES`, `HEADLESS`, `WORKERS`, `RETRIES`, `SETTLE_MS` (default 500), `MAX_DIFF_PIXELS` (default 200).

## Architecture

The data flow is: `sites/*.site.ts` → `sites/index.ts` (registry + `SITES` filter) → consumed by **both** `playwright.config.ts` (to build projects) and the two test files (to generate tests). Adding a site requires registering it in `sites/index.ts`; `sites/_template.sso.ts` is a template and is intentionally not registered.

Project/test wiring relies on tags, so names in several files must stay in sync (all helpers live in `src/define.ts`):
- For every site × user, the config creates project `<site>-<user>` (public sites without `login`/`users` use the `anonymous` user) and, if the site has a login, a `setup:<site>-<user>` project it depends on.
- Both projects match all tests in their file (`auth.setup.ts` / `pages.spec.ts`) but filter them with `grep` on an exact tag `@<site>.<user>` produced by `tagFor()`. The test files loop over the same `sites` list and attach that tag. Changing tag or project naming means changing `tagFor`/`projectName` only.
- Setup saves storage state to `.auth/<site>-<user>.json` (`authFile()`), which the screenshot project loads as `storageState`.

Per-page flow (`src/snapshot.ts` `shoot()`): `goto(path)` → site `onPage` → page `before` → `waitFor` → `stabilize()` (domcontentloaded, networkidle capped at 15s, fonts, pending images, `settleMs`) → inject `visibility:hidden` style for site+page `hide` → `toHaveScreenshot` with site+page `mask`. Page-level `maxDiffPixelRatio` takes precedence over `maxDiffPixels`.

Login (`src/login.ts`): either declarative `steps` (with `{{key}}` interpolation from any user field) plus optional `success` check, or a custom async function for SSO/MFA. Credentials use `env('VAR')`, which resolves lazily so a missing env var only fails the site that uses it.

`defineSite()` validates at load time: names must match `/^[a-z0-9_-]+$/`, `login` and `users` must both be present or both absent, page names unique per site, and page `users` must reference defined users.

## Baselines

- Stored at `baselines/<project>/<fileSafe(page name)>.png` and committed to git. Renaming a page (or site/user) orphans the old baseline file and writes a new one; delete the stale file.
- `updateSnapshots: 'missing'` — a new page's first run writes its baseline and passes.
- Screenshots render differently across OSes; baselines should be produced on the same OS as CI (README recommends the official Playwright Docker image).
