import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

/** Strip characters that break JSON serialization inside Next.js script tags */
function sanitizeProduct(p: Record<string, unknown>) {
  if (!p) return p
  const clean = { ...p }
  // Descriptions/names can contain raw newlines or Unicode line separators
  // (\u2028 LINE SEPARATOR, \u2029 PARAGRAPH SEPARATOR) which terminate JS
  // string literals inside <script> tags and cause SyntaxError on first load.
  const textFields = ['name', 'description', 'spec_subtitle'] as const
  for (const field of textFields) {
    if (typeof clean[field] === 'string') {
      clean[field] = (clean[field] as string)
        .replace(/\r\n/g, ' ')
        .replace(/[\r\n\u2028\u2029]/g, ' ')
        .replace(/\s{2,}/g, ' ')
        .trim()
    }
  }
  return clean
}

export async function GET(req: NextRequest) {
  try {
    const db = supabaseAdmin()
    const { searchParams } = new URL(req.url)

    const category = searchParams.get('category')
    const featured = searchParams.get('featured')
    const limit    = parseInt(searchParams.get('limit') ?? '24')
    const search   = searchParams.get('search')

    let query = db.from('products').select('*')

    if (category) query = query.eq('category', category)
    if (featured  === 'true') query = query.eq('is_featured', true)
    if (search)   query = query.ilike('name', `%${search}%`)

    query = query.order('created_at', { ascending: false }).limit(limit)

    const { data, error } = await query
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    const products = (data ?? []).map(sanitizeProduct)

    return NextResponse.json({ products })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
