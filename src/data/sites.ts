import { envUser, type User } from './users'

export type SiteData = {
  url: string
  users: Record<string, User>
}

/** One entry per website under test. Add a site here + a setup + tests. */
export const sites = {
  theInternet: {
    url: 'https://the-internet.herokuapp.com',
    users: {
      user: envUser('INTERNET_USER', 'INTERNET_PASSWORD'),
    },
  },
  playwrightDocs: {
    url: 'https://playwright.dev',
    users: {},
  },
} satisfies Record<string, SiteData>

export type Sites = typeof sites
