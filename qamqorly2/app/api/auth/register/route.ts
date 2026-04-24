import { NextResponse } from 'next/server'

import { getBackendUrl } from '@/lib/api'
import { getSessionCookieOptions, SESSION_COOKIE } from '@/lib/server/cookie-config'

export async function POST(request: Request) {
  const payload = await request.text()

  const res = await fetch(getBackendUrl('/api/auth/register'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: payload,
    cache: 'no-store',
  })

  const text = await res.text()
  const response = new NextResponse(text, {
    status: res.status,
    headers: {
      'Content-Type': res.headers.get('Content-Type') || 'application/json',
    },
  })

  if (res.ok) {
    const data = JSON.parse(text) as { access_token?: string }
    if (data.access_token) {
      response.cookies.set(SESSION_COOKIE, data.access_token, getSessionCookieOptions())
    }
  }

  return response
}
