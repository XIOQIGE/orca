import fs from 'node:fs'
import { join } from 'node:path'
import { done, has, put, root, say } from './kit'
process.env.USERPROFILE = process.env.HOME = join(root, 'home')
delete process.env.CODEX_HOME
void done(async () => {
  const { setAppEnvironment } = await import('../src/shared/app-lifecycle/app-environment')
  setAppEnvironment({ getPath: () => join(root, 'data') } as never)
  const { syncSystemCodexResourcesIntoManagedHome: sync } =
    await import('../src/main/codex/configuration/homes/codex-home-paths')
  put('home', '.codex', 'skills', 'mine', 'SKILL.md')
  put('home', 'shared skills', 'pack', 'SKILL.md')
  const link = join(root, 'home', '.codex', 'skills', 'pack')
  fs.symlinkSync(join(root, 'home', 'shared skills', 'pack'), link, 'junction')
  const account = join(root, 'data', 'codex-accounts', 'a1', 'home')
  fs.mkdirSync(account, { recursive: true })
  const copy = join(account, 'skills')
  const real = fs.symlinkSync
  const kind = (p: string) => {
    try {
      const s = fs.lstatSync(p)
      return s.isSymbolicLink() ? 'link' : s.isDirectory() ? 'folder' : 'file'
    } catch {
      return 'none'
    }
  }
  const mod = require('node:fs')
  mod.symlinkSync = () => {
    throw new Error('no links here')
  }
  require('node:module').syncBuiltinESMExports()
  sync(account)
  mod.symlinkSync = real
  require('node:module').syncBuiltinESMExports()
  say('copied', { skills: kind(copy), pack: kind(join(copy, 'pack')) })
  put('home', 'shared skills', 'added', 'SKILL.md')
  fs.symlinkSync(join(root, 'home', 'shared skills', 'added'), join(copy, 'added'), 'junction')
  sync(account)
  say('replaced copy', {
    skills: kind(copy),
    pack: has('home', 'shared skills', 'pack', 'SKILL.md'),
    added: has('home', 'shared skills', 'added', 'SKILL.md'),
    mine: has('home', '.codex', 'skills', 'mine', 'SKILL.md')
  })
})
