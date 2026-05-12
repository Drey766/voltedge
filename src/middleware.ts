import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

/**
 * Middleware — runs on every request to protected routes.
 *
 * Purpose: Refreshes the Supabase auth session cookie before it expires.
 * Without this, users would get logged out mid-session on protected pages.
 *
 * Also redirects unauthenticated users away from /admin.
 */
export async function middleware(request: NextRequest) {
  // Create a mutable response object so we can set cookies on it
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        // Read cookies from the incoming request
        getAll() {
          return request.cookies.getAll()
        },
        // Write refreshed cookies back to the response
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Refresh the session — this is the core purpose of the middleware
  const { data: { user } } = await supabase.auth.getUser()

  // ── Admin Route Protection ───────────────────────────────────────────────
  // If user tries to access /admin and isn't logged in, redirect to home
  if (request.nextUrl.pathname.startsWith('/admin') && !user) {
    const url = request.nextUrl.clone()
    url.pathname = '/'
    url.searchParams.set('auth', 'login') // Triggers auth modal to open
    return NextResponse.redirect(url)
  }

  // Return the response with refreshed auth cookies
  return supabaseResponse
}

// Only run middleware on routes that need session management
export const config = {
  matcher: [
    /*
     * Match all paths EXCEPT:
     * - _next/static (static files)
     * - _next/image (image optimisation)
     * - favicon.ico
     * - Public assets (images, icons, manifests)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
