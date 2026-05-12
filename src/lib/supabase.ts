import { createClient } from '@supabase/supabase-js'
import { createBrowserClient } from '@supabase/ssr'

// ─────────────────────────────────────────────────────────────────────────────
// Environment Variable Validation
// ─────────────────────────────────────────────────────────────────────────────

const supabaseUrl  = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

if (!supabaseUrl || !supabaseAnon) {
  throw new Error(
    'Missing Supabase environment variables. ' +
    'Please check NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local'
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Browser Client (use in Client Components)
// ─────────────────────────────────────────────────────────────────────────────
// This uses the anon key and respects Row Level Security (RLS).
// Safe to use in "use client" components — key is already public.

export const supabase = createBrowserClient(supabaseUrl, supabaseAnon)

// ─────────────────────────────────────────────────────────────────────────────
// Server Admin Client (use ONLY in API Routes — never in client components)
// ─────────────────────────────────────────────────────────────────────────────
// This uses the service role key which BYPASSES RLS.
// Never import this in any "use client" component — it would expose the key.

export function getSupabaseAdmin() {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!serviceKey) {
    throw new Error(
      'SUPABASE_SERVICE_ROLE_KEY is not set. ' +
      'This client is only for use in server-side API routes.'
    )
  }

  return createClient(supabaseUrl, serviceKey, {
    auth: {
      // Don't persist session on server — each request is stateless
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}

// Convenience alias — same as calling getSupabaseAdmin()
// Use only inside src/app/api/ route handlers
export const supabaseAdmin = () => getSupabaseAdmin()
