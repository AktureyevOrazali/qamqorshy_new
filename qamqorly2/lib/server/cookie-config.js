export const AUTH_REQUEST_TIMEOUT_MS = 65000
export const SESSION_COOKIE = 'qamqorshy_session'
export const YEAR_IN_SECONDS = 365 * 24 * 60 * 60

export function normalizeLang(value) {
  return value === 'en' || value === 'ru' || value === 'kz' ? value : 'ru'
}

export function getSessionCookieOptions() {
  return {
    path: '/',
    httpOnly: true,
    sameSite: /** @type {'lax'} */ ('lax'),
    maxAge: 8 * 24 * 60 * 60,
  }
}

export function getLangCookieOptions() {
  return {
    path: '/',
    httpOnly: false,
    sameSite: /** @type {'lax'} */ ('lax'),
    maxAge: YEAR_IN_SECONDS,
  }
}
