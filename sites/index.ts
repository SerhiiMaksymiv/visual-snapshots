import type { Site } from '../src/types'
import theInternet from './the-internet.site'
import playwrightDocs from './playwright-docs.site'

/** Register every site here. */
const all: Site[] = [theInternet, playwrightDocs]

/** SITES=a,b limits a run to those sites. */
const only = (process.env.SITES ?? '').split(',').map(s => s.trim()).filter(Boolean)
const unknown = only.filter(n => !all.some(s => s.name === n))
if (unknown.length) throw new Error(`SITES contains unknown site(s): ${unknown.join(', ')}`)

export const sites: Site[] = only.length ? all.filter(s => only.includes(s.name)) : all

const names = new Set<string>()
for (const s of all) {
  if (names.has(s.name)) throw new Error(`Duplicate site name "${s.name}"`)
  names.add(s.name)
}
