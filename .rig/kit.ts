import fs from 'node:fs'
import { join, dirname } from 'node:path'
export const root = fs.mkdtempSync(join(process.env.RUNNER_TEMP ?? '/tmp', 'probe-'))
export const put = (...p: string[]) => {
  const f = join(root, ...p)
  fs.mkdirSync(dirname(f), { recursive: true })
  fs.writeFileSync(f, 'keep')
  return f
}
export const has = (...p: string[]) => fs.existsSync(join(root, ...p))
export const say = (n: string, v: unknown) =>
  console.log(
    'OUT',
    process.env.TREE,
    `electron=${process.versions.electron ?? '-'} node=${process.versions.node} ${process.type ?? 'as-node'}`,
    n,
    JSON.stringify(v)
  )
export const done = async (f: () => unknown) => {
  try {
    await f()
  } catch (e) {
    say('FAILED', String(e))
  }
  if (process.type === 'browser') {
    require('electron').app.exit(0)
  } else {
    process.exit(0)
  }
}
