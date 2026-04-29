import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const css = readFileSync(new URL('../app/globals.css', import.meta.url), 'utf8')
const mobileMenu = readFileSync(new URL('../widgets/header/mobile-menu.tsx', import.meta.url), 'utf8')

test('mobile menu drawer keeps action buttons visible on short mobile viewports', () => {
  assert.match(css, /\.mobile-menu-panel\s*{[^}]*height:\s*100dvh;/s)
  assert.match(css, /\.mobile-menu-panel\s*{[^}]*max-height:\s*100dvh;/s)
  assert.match(css, /\.mobile-menu-panel\s*{[^}]*display:\s*flex;/s)
  assert.match(css, /\.mobile-menu-panel\s*{[^}]*flex-direction:\s*column;/s)

  assert.match(mobileMenu, /className="flex min-h-0 flex-1 flex-col"/)
  assert.match(mobileMenu, /<nav className="min-h-0 flex-1 space-y-1 overflow-y-auto/)
  assert.match(mobileMenu, /<div className="shrink-0 space-y-3 border-t/)
})
