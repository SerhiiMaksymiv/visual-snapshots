/**
 * Template for SSO / multi-step logins (Microsoft Entra, Okta, Google...).
 * Copy to sites/<name>.site.ts, fill in, and register it in sites/index.ts.
 * Not registered, so it never runs as is.
 */
import { defineSite, env } from '../src/define'

export default defineSite({
  name: 'my-app',
  baseURL: 'https://app.example.com',

  // Declarative multi-step login (Entra-style):
  login: {
    url: '/',
    steps: [
      { fill: 'input[type=email]', value: '{{username}}' },
      { click: 'input[type=submit]' },
      { fill: 'input[type=password]', value: '{{password}}' },
      { click: 'input[type=submit]' },
      { click: 'text=Yes', optional: true }, // "Stay signed in?"
    ],
    success: { url: /app\.example\.com/, selector: 'nav' },
  },

  // ...or a custom function when steps aren't enough (MFA/TOTP, role switching, API token):
  // login: async ({ page, user, resolve }) => {
  //   await page.goto('/login')
  //   await page.getByLabel('Email').fill(resolve(user.username))
  //   await page.getByLabel('Password').fill(resolve(user.password))
  //   await page.getByRole('button', { name: 'Sign in' }).click()
  //   await page.getByRole('navigation').waitFor()
  // },

  users: {
    admin: { username: env('MYAPP_ADMIN_USER'), password: env('MYAPP_ADMIN_PASSWORD') },
    user: { username: env('MYAPP_USER'), password: env('MYAPP_PASSWORD') },
  },

  mask: ['[data-testid=avatar]'],
  hide: ['#cookie-banner', '.intercom-launcher'],

  pages: [
    { name: 'Home', path: '/' },
    { name: 'Search', path: '/search', mask: ['.pagination'] },
    { name: 'Admin settings', path: '/admin/settings', users: ['admin'] },
    {
      name: 'Library with filters',
      path: '/library',
      before: async page => {
        await page.getByRole('button', { name: 'Filters' }).click()
        await page.getByLabel('Templates').check()
      },
      mask: ['.results-count'],
    },
  ],
})
