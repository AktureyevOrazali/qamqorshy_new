import { NextResponse } from 'next/server'

import { getLangCookieOptions, normalizeLang } from '@/lib/server/cookie-config'

export async function POST(request: Request) {
  const body = (await request.json()) as { lang?: string }
  const lang = normalizeLang(body?.lang)
  const options = getLangCookieOptions()

  const response = NextResponse.json({ status: 'success', lang })
  response.cookies.set('lang', lang, options)
  response.cookies.set('NEXT_LOCALE', lang, options)
  return response
}
