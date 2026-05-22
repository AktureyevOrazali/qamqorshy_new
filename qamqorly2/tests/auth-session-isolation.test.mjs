import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const projectRoot = join(__dirname, '..')

function readProjectFile(path) {
  return readFileSync(join(projectRoot, path), 'utf8')
}

test('root layout is rendered per request because the header depends on auth cookies', () => {
  const layout = readProjectFile('app/layout.tsx')

  assert.match(layout, /export\s+const\s+dynamic\s*=\s*['"]force-dynamic['"]/)
})

test('auth-changing client flows perform a full navigation to avoid stale router cache sessions', () => {
  const files = [
    'components/auth/login-form.tsx',
    'components/auth/register-form.tsx',
    'components/auth/logout-button.tsx',
  ]

  for (const file of files) {
    const source = readProjectFile(file)

    assert.match(source, /window\.location\.(assign|replace)\(/, `${file} must hard-navigate after changing the auth cookie`)
    assert.doesNotMatch(source, /router\.(push|replace)\(/, `${file} must not soft-navigate after changing the auth cookie`)
  }
})
