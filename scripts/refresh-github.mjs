import { rename, rm, writeFile } from 'node:fs/promises'
import { loadPublicGitHub } from '../server/src/github.ts'

const destination = new URL('../src/data/github-snapshot.json', import.meta.url)
const temporary = new URL('../src/data/.github-snapshot.tmp', import.meta.url)
try {
  const snapshot = await loadPublicGitHub()
  // Keep the shipped snapshot if GitHub temporarily withholds either supplemental feed.
  if (!snapshot.calendar || snapshot.activity === null) throw new Error('Public calendar or events unavailable')
  await writeFile(temporary, JSON.stringify(snapshot, null, 2) + '\n', 'utf8')
  await rename(temporary, destination)
  console.log('Refreshed public GitHub snapshot for', snapshot.asOf)
} catch (error) {
  await rm(temporary, { force: true })
  console.error('GitHub refresh failed. Snapshot preserved.', error.message)
  process.exitCode = 1
}
