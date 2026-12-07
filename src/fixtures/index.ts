import { mergeTests } from '@playwright/test'
import { functional } from './functional'
import { pages } from './pages'

export { expect } from '@playwright/test'
export const test = mergeTests(functional, pages)
