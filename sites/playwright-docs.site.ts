import { defineSite } from '../src/define'

/** Example of a public site: no login, pages run as the "anonymous" user. */
export default defineSite({
  name: 'playwright-docs',
  baseURL: 'https://playwright.dev',
  viewport: { width: 1440, height: 900 },

  pages: [
    { name: 'Home', path: '/', mask: ['.gh-btn', '[class*=githubStars]'] },
    { name: 'Docs intro', path: '/docs/intro', waitFor: 'h1' },
  ],
})
