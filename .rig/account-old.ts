import fs from 'node:fs'
import { join } from 'node:path'
import { done, has, put, root, say } from './kit'
process.env.USERPROFILE = process.env.HOME = join(root, 'home')
delete process.env.CODEX_HOME
void done(async () => {
  const { setAppEnvironment } = await import('../src/shared/app-environment')
  setAppEnvironment({ getPath: () => join(root, 'data') } as never)
  const { syncSystemCodexResourcesIntoManagedHome } =
    await import('../src/main/codex/codex-home-paths')
  const { CodexManagedHomeLifecycle } =
    await import('../src/main/codex-accounts/codex-managed-home-lifecycle')
  const { CodexManagedHomePath } =
    await import('../src/main/codex-accounts/codex-managed-home-path')
  for (const n of ['skills', 'prompts', 'sessions']) {
    put('home', '.codex', n, 'mine', 'a.md')
  }
  const life = new CodexManagedHomeLifecycle(new CodexManagedHomePath(() => ''))
  const { managedHomePath } = await life.create('a1')
  syncSystemCodexResourcesIntoManagedHome(managedHomePath)
  say(
    'linked',
    fs
      .readdirSync(managedHomePath, { withFileTypes: true })
      .filter((e) => e.isSymbolicLink())
      .map((e) => e.name)
  )
  life.safeRemove(managedHomePath, 'a1')
  say('account removed', {
    home: fs.existsSync(managedHomePath),
    skills: has('home', '.codex', 'skills', 'mine', 'a.md'),
    prompts: has('home', '.codex', 'prompts', 'mine', 'a.md'),
    sessions: has('home', '.codex', 'sessions', 'mine', 'a.md')
  })
})
