import { NextRequest, NextResponse } from 'next/server'

export function middleware(request: NextRequest) {
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set(
    'x-site-locale',
    request.nextUrl.pathname === '/ar' || request.nextUrl.pathname.startsWith('/ar/') || request.nextUrl.pathname === '/research' || request.nextUrl.pathname.startsWith('/research/')
      ? 'ar'
      : 'en',
  )

  return NextResponse.next({
    request: { headers: requestHeaders },
  })
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)'],
}
