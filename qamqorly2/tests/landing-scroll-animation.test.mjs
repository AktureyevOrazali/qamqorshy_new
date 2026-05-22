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

test('landing page does not enable scroll snapping that can trap normal scrolling', () => {
  const globals = readProjectFile('app/globals.css')
  const page = readProjectFile('app/page.tsx')

  assert.doesNotMatch(globals, /scroll-snap-type/)
  assert.doesNotMatch(globals, /scroll-snap-align/)
  assert.doesNotMatch(page, /data-snap=/)
})

test('landing page uses scroll reveal hooks for section-level transitions', () => {
  const globals = readProjectFile('app/globals.css')
  const page = readProjectFile('app/page.tsx')
  const reveal = readProjectFile('components/home/landing-reveal.tsx')

  assert.match(page, /<LandingReveal\s*\/>/)
  assert.ok((page.match(/data-reveal/g) ?? []).length >= 5)
  assert.match(globals, /\.reveal-ready\s+\[data-reveal\]/)
  assert.match(globals, /\[data-reveal\]\.is-visible/)
  assert.match(reveal, /IntersectionObserver/)
})
