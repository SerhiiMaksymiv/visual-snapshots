import { test as setup } from '@fixtures/index'
import { config } from '@config'
import fs from 'node:fs'

setup('Setup snapshot folders', async () => {
  for (const dir of [config.snapshots, config.storage]) {
    fs.mkdirSync(dir, { recursive: true })
  }

  // Previous run's report is meaningless for this run.
  fs.rmSync(config.playwrightReport, { recursive: true, force: true })

  if (config.collect) console.log(`COLLECT=true: baselines in ${config.snapshots} will be overwritten`)
})
