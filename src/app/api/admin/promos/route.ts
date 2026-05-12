import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

// GET /api/admin/promos — list all promo codes (admin)
export async function GET() {
  try {
    const db = supabaseAdmin()
    const { data, error } = await db
      .from('promo_codes')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ promos: data })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/admin/promos — create a new promo code (admin)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { code, discount_type, discount_value, min_order_amount, max_uses, expires_at } = body

    if (!code || !discount_type || !discount_value) {
      return NextResponse.json({ error: 'code, discount_type and discount_value are required' }, { status: 400 })
    }

    const db = supabaseAdmin()
    const { data, error } = await db
      .from('promo_codes')
      .insert({
        code:             code.toUpperCase().trim(),
        discount_type,
        discount_value:   Number(discount_value),
        min_order_amount: min_order_amount ? Number(min_order_amount) : null,
        max_uses:         max_uses ? Number(max_uses) : null,
        expires_at:       expires_at ?? null,
        is_active:        true,
      })
      .select()
      .single()

    if (error) {
      if (error.code === '23505') {
        return NextResponse.json({ error: 'A promo code with this name already exists' }, { status: 409 })
      }
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ promo: data }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
