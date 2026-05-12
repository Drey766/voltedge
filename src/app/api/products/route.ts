import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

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

    return NextResponse.json({ products: data })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
