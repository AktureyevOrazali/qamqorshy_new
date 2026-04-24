import test from 'node:test'
import assert from 'node:assert/strict'

import {
  AUTH_REQUEST_TIMEOUT_MS,
  getLangCookieOptions,
  getSessionCookieOptions,
  normalizeLang,
} from '../lib/server/cookie-config.js'

test('normalizeLang falls back to ru for unsupported values', () => {
  assert.equal(normalizeLang('en'), 'en')
  assert.equal(normalizeLang('kz'), 'kz')
  assert.equal(normalizeLang('de'), 'ru')
  assert.equal(normalizeLang(undefined), 'ru')
})

test('session cookie config is http only and long enough for auth on sleeping backends', () => {
  const options = getSessionCookieOptions()

  assert.equal(options.httpOnly, true)
  assert.equal(options.sameSite, 'lax')
  assert.equal(options.path, '/')
  assert.ok(options.maxAge >= 8 * 24 * 60 * 60)
  assert.ok(AUTH_REQUEST_TIMEOUT_MS >= 60000)
})

test('language cookie config remains client-readable for frontend locale switching', () => {
  const options = getLangCookieOptions()

  assert.equal(options.httpOnly, false)
  assert.equal(options.sameSite, 'lax')
  assert.equal(options.path, '/')
  assert.ok(options.maxAge >= 365 * 24 * 60 * 60)
})
