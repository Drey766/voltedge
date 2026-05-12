import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

/**
 * GET /api/promo?code=LAUNCH20
 * Validates a promo code and returns the discount amount.
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const code = searchParams.get('code')?.toUpperCase()

  if (!code) return NextResponse.json({ error: 'No code provided' }, { status: 400 })

  const db = supabaseAdmin()
  const { data, error } = await db
    .from('promo_codes')
    .select('*')
    .eq('code', code)
    .eq('is_active', true)
    .single()

  if (error || !data) {
    return NextResponse.json({ error: 'Invalid or expired promo code' }, { status: 404 })
  }

  // Check expiry
  if (data.expires_at && new Date(data.expires_at) < new Date()) {
    return NextResponse.json({ error: 'This promo code has expired' }, { status: 400 })
  }

  // Check max uses
  if (data.max_uses !== null && data.uses_count >= data.max_uses) {
    return NextResponse.json({ error: 'This promo code has reached its usage limit' }, { status: 400 })
  }

  return NextResponse.json({
    code:           data.code,
    discount_type:  data.discount_type,
    discount_value: data.discount_value,
    // The actual discount KES amount will be calculated client-side based on cart total
    discount:       data.discount_type === 'fixed'
      ? data.discount_value
      : null, // Percentage discounts need cart total to calculate
    message: `Promo code applied! ${data.discount_type === 'percentage' ? `${data.discount_value}% off` : `KSh ${data.discount_value} off`}`,
  })
}
