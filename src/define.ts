import { ANONYMOUS, type Secret, type Site } from './types'

const NAME = /^[a-z0-9_-]+$/

/** Reads an env var lazily, so a missing credential only fails the site that needs it. */
export function env(name: string): Secret {
  return () => {
    const value = process.env[name]
    if (value === undefined || value === '') throw new Error(`Missing environment variable ${name}`)
    return value
  }
}

export function resolveSecret(value: Secret | undefined): string {
  if (value === undefined) return ''
  return typeof value === 'function' ? value() : value
}

/** Identity helper that gives type checking + validation for a site file. */
export function defineSite(site: Site): Site {
  if (!NAME.test(site.name)) throw new Error(`Site name "${site.name}" must match ${NAME}`)
  for (const user of Object.keys(site.users ?? {})) {
    if (!NAME.test(user)) throw new Error(`[${site.name}] user name "${user}" must match ${NAME}`)
  }
  if (site.login && !site.users) throw new Error(`[${site.name}] has login but no users`)
  if (site.users && !site.login) throw new Error(`[${site.name}] has users but no login`)

  const seen = new Set<string>()
  for (const p of site.pages) {
    if (seen.has(p.name)) throw new Error(`[${site.name}] duplicate page name "${p.name}"`)
    seen.add(p.name)
    for (const u of p.users ?? []) {
      if (!site.users?.[u]) throw new Error(`[${site.name}] page "${p.name}" references unknown user "${u}"`)
    }
  }
  return site
}

export function userNames(site: Site): string[] {
  return site.users ? Object.keys(site.users) : [ANONYMOUS]
}

export function pagesFor(site: Site, user: string) {
  return site.pages.filter(p => !p.users || p.users.includes(user))
}

/** Tag that ties a test to its Playwright project (used by project grep). */
export function tagFor(site: string, user: string): string {
  return `@${site}.${user}`
}

export function projectName(site: string, user: string): string {
  return `${site}-${user}`
}

export function authFile(site: string, user: string): string {
  return `.auth/${site}-${user}.json`
}

export function fileSafe(name: string): string {
  return name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}
