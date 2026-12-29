import { setAppEnvironment } from '../src/shared/app-lifecycle/app-environment'
import { fetchAntigravityRateLimits } from '../src/main/rate-limits/providers/antigravity/antigravity-usage-fetcher'
setAppEnvironment({ getPath: () => process.env.RIG_UD! } as never)
const read = async (label: string, ms = 0) => {
  const c = new AbortController()
  if (ms) {
    setTimeout(() => c.abort(), ms)
  }
  const t = Date.now()
  const r = await fetchAntigravityRateLimits({
    resolveEnvironment: async () => process.env,
    signal: c.signal
  })
  console.log(
    `${label}: ${r.status} ${r.error ?? ''} used=${r.weekly?.usedPercent} ${Date.now() - t}ms`
  )
}
const mode = process.env.RIG_MODE
if (mode === 'stop') {
  await read('stopped', 1500)
} else if (mode === 'two') {
  await Promise.all([read('A'), read('B')])
} else {
  await read('check')
}
process.exit(0)
