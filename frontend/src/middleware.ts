import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const isAuth = !!token
    const isAuthPage = req.nextUrl.pathname.startsWith('/login')
    const isPublicPage = req.nextUrl.pathname === '/'

    // Redirect authenticated users away from login page
    if (isAuthPage && isAuth) {
      return NextResponse.redirect(new URL('/dashboard', req.url))
    }

    // Allow public pages
    if (isPublicPage) {
      return NextResponse.next()
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const isAuthPage = req.nextUrl.pathname.startsWith('/login')
        const isPublicPage = req.nextUrl.pathname === '/'

        // Allow auth pages and public pages without token
        if (isAuthPage || isPublicPage) {
          return true
        }

        // Require token for protected pages
        return !!token
      },
    },
  }
)

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/login',
    '/api/stations/:path*',
    '/api/products/:path*',
    '/api/analytics/:path*',
  ],
}
