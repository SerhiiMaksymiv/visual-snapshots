import { defineSite, env } from '../src/define'

/** Example with a form login (public demo app with published demo credentials). */
export default defineSite({
  name: 'the-internet',
  baseURL: 'https://the-internet.herokuapp.com',

  login: {
    url: '/login',
    steps: [
      { fill: '#username', value: '{{username}}' },
      { fill: '#password', value: '{{password}}' },
      { click: 'button[type=submit]' },
    ],
    success: { url: /\/secure/, selector: '#flash.success' },
  },

  users: {
    user: { username: env('INTERNET_USER'), password: env('INTERNET_PASSWORD') },
  },

  hide: ['a[href*="github.com"] img'], // "Fork me" ribbon

  pages: [
    { name: 'Secure area', path: '/secure', mask: ['#flash'] },
    { name: 'Tables', path: '/tables', element: '#table1' },
    {
      name: 'Dropdown option 2',
      path: '/dropdown',
      before: async page => { await page.locator('#dropdown').selectOption('2') },
    },
  ],
})
