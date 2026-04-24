import { NextResponse } from 'next/server'

import { SESSION_COOKIE } from '@/lib/server/cookie-config'

export async function POST() {
  const response = NextResponse.json({ message: 'Successfully logged out' })
  response.cookies.delete(SESSION_COOKIE)
  return response
}
