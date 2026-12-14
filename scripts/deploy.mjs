// Publishes dist/ to the gh-pages branch of this repository's origin.
import { execFileSync } from 'node:child_process'
import { rmSync, writeFileSync } from 'node:fs'

const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim()

const remote = git('.', 'remote', 'get-url', 'origin')
const name = git('.', 'config', 'user.name')
const email = git('.', 'config', 'user.email')

writeFileSync('dist/.nojekyll', '')
rmSync('dist/.git', { recursive: true, force: true })
git('dist', 'init', '-q', '-b', 'gh-pages')
git('dist', 'add', '-A')
git('dist', '-c', `user.name=${name}`, '-c', `user.email=${email}`, 'commit', '-q', '-m', 'Deploy site')
git('dist', 'push', '-f', remote, 'gh-pages')
rmSync('dist/.git', { recursive: true, force: true })
console.log('Published to the gh-pages branch.')
