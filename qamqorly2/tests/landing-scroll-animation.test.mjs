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

test('landing anchor links use the shared smooth-scroll link component', () => {
  const routerLink = readProjectFile('shared/ui/router-link.tsx')
  const primaryButton = readProjectFile('shared/ui/buttons/primary-button.tsx')
  const mobileMenu = readProjectFile('widgets/header/mobile-menu.tsx')
  const header = readProjectFile('widgets/header/header.tsx')
  const page = readProjectFile('app/page.tsx')
  const landingLink = readProjectFile('shared/ui/landing-link.tsx')

  assert.match(routerLink, /import LandingLink from '@\/shared\/ui\/landing-link'/)
  assert.match(primaryButton, /import LandingLink from '@\/shared\/ui\/landing-link'/)
  assert.match(mobileMenu, /import LandingLink from '@\/shared\/ui\/landing-link'/)
  assert.match(header, /import LandingLink from '@\/shared\/ui\/landing-link'/)
  assert.doesNotMatch(page, /href="#services"/)
  assert.match(landingLink, /ANIMATION_DURATION_MS/)
  assert.match(landingLink, /requestAnimationFrame/)
  assert.match(landingLink, /easeInOutCubic/)
  assert.match(landingLink, /window\.history\.pushState/)
  assert.match(landingLink, /targetTop\s*=\s*0/)
})
