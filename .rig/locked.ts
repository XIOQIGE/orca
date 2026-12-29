// The parent process holds the junction open, so it can't be removed.
import { join } from 'node:path'
import fs from 'node:fs'
import * as mod from '../src/shared/file-write/windows-transient-lock-removal'
import { done, say } from './kit'
void done(() => {
  const d = process.env.LOCKED!
  let e = ''
  try {
    mod.removeTreeKeepingLinkTargetsSync(join(d, 'data'))
  } catch (x) {
    e = String(x)
  }
  say('held link', {
    person: fs.existsSync(join(d, 'person', 'keep.txt')),
    own: fs.existsSync(join(d, 'data', 'own.txt')),
    e
  })
})
