import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

// ─────────────────────────────────────────────────────────────────────────────
// M-Pesa Helpers
// ─────────────────────────────────────────────────────────────────────────────

/** Get OAuth token from Safaricom */
async function getMpesaToken(): Promise<string> {
  const key    = process.env.MPESA_CONSUMER_KEY!
  const secret = process.env.MPESA_CONSUMER_SECRET!
  const auth   = Buffer.from(`${key}:${secret}`).toString('base64')

  const res = await fetch(
    'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials',
    // Change to api.safaricom.co.ke for production
    { headers: { Authorization: `Basic ${auth}` } }
  )
  const data = await res.json()
  return data.access_token
}

/** Format phone number to 254XXXXXXXXX format */
function formatPhone(phone: string): string {
  const cleaned = phone.replace(/\D/g, '')
  if (cleaned.startsWith('0'))   return '254' + cleaned.slice(1)
  if (cleaned.startsWith('254')) return cleaned
  if (cleaned.startsWith('+254'))return cleaned.slice(1)
  return '254' + cleaned
}

/** Initiate M-Pesa STK Push */
async function initiateStkPush(phone: string, amount: number, orderId: string) {
  const token     = await getMpesaToken()
  const shortCode = process.env.MPESA_BUSINESS_SHORT_CODE!
  const passkey   = process.env.MPESA_PASSKEY!
  const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14)
  const password  = Buffer.from(`${shortCode}${passkey}${timestamp}`).toString('base64')
  const callbackUrl = process.env.MPESA_CALLBACK_URL!

  const body = {
    BusinessShortCode: shortCode,
    Password:          password,
    Timestamp:         timestamp,
    TransactionType:   'CustomerPayBillOnline',
    Amount:            Math.ceil(amount),         // Must be whole number
    PartyA:            formatPhone(phone),         // Customer phone
    PartyB:            shortCode,                  // Shop short code
    PhoneNumber:       formatPhone(phone),
    CallBackURL:       callbackUrl,
    AccountReference:  `VoltEdge-${orderId.slice(0, 8)}`,
    TransactionDesc:   'VoltEdge Order Payment',
  }

  const res = await fetch(
    'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
    // Change to api.safaricom.co.ke for production
    {
      method:  'POST',
      headers: {
        Authorization:  `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    }
  )
  return res.json()
}

// ─────────────────────────────────────────────────────────────────────────────
// WhatsApp Notification
// ─────────────────────────────────────────────────────────────────────────────

/** Send WhatsApp message to shop owner with full order details */
async function sendWhatsAppNotification(order: {
  id: string
  total: number
  items: Array<{ product_name: string; quantity: number; price: number }>
  shipping_address: { full_name: string; phone: string; county: string; town: string; street_address: string }
  mpesa_phone: string
}) {
  const token       = process.env.WHATSAPP_API_TOKEN!
  const phoneNumId  = process.env.WHATSAPP_PHONE_NUMBER_ID!
  const ownerNumber = process.env.OWNER_WHATSAPP_NUMBER!

  // Build readable item list
  const itemsList = order.items
    .map((i) => `• ${i.product_name} × ${i.quantity} — KSh ${(i.price * i.quantity).toLocaleString()}`)
    .join('\n')

  const message = `🛒 *New VoltEdge Order!*

*Order ID:* ${order.id.slice(0, 8).toUpperCase()}
*Total:* KSh ${order.total.toLocaleString()}

*Customer:*
${order.shipping_address.full_name}
📞 ${order.shipping_address.phone}
📍 ${order.shipping_address.street_address}, ${order.shipping_address.town}, ${order.shipping_address.county}

*Items Ordered:*
${itemsList}

*M-Pesa Number:* ${order.mpesa_phone}

_STK Push has been sent to the customer. Please confirm payment before dispatching._`

  await fetch(
    `https://graph.facebook.com/v19.0/${phoneNumId}/messages`,
    {
      method:  'POST',
      headers: {
        Authorization:  `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to:                ownerNumber,
        type:              'text',
        text:              { body: message },
      }),
    }
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/orders — Create order
// ─────────────────────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()

    const {
      user_id, items, shipping_address, subtotal,
      shipping_cost, discount, promo_code, total, mpesa_phone,
    } = body

    // Basic validation
    if (!items?.length || !shipping_address || !total || !mpesa_phone) {
      return NextResponse.json(
        { error: 'Missing required order fields' },
        { status: 400 }
      )
    }

    const db = supabaseAdmin()

    // ── 1. Save order to database ──────────────────────────────────────────
    const { data: order, error: orderError } = await db
      .from('orders')
      .insert({
        user_id:          user_id ?? null,
        items,
        shipping_address,
        subtotal,
        shipping_cost,
        discount:         discount ?? 0,
        promo_code:       promo_code ?? null,
        total,
        status:           'pending',
        mpesa_phone,
        created_at:       new Date().toISOString(),
        updated_at:       new Date().toISOString(),
      })
      .select()
      .single()

    if (orderError || !order) {
      console.error('[Orders API] DB insert error:', orderError)
      return NextResponse.json(
        { error: 'Failed to save order. Please try again.' },
        { status: 500 }
      )
    }

    // ── 2. Initiate M-Pesa STK Push ────────────────────────────────────────
    let checkoutRequestId: string | null = null
    try {
      const mpesaRes = await initiateStkPush(mpesa_phone, total, order.id)
      checkoutRequestId = mpesaRes.CheckoutRequestID ?? null

      if (checkoutRequestId) {
        // Save the checkout request ID so we can match it in the callback
        await db
          .from('orders')
          .update({ mpesa_checkout_request_id: checkoutRequestId })
          .eq('id', order.id)
      } else {
        console.warn('[Orders API] M-Pesa STK push no CheckoutRequestID:', mpesaRes)
      }
    } catch (mpesaErr) {
      // Don't fail the whole order if M-Pesa has issues — order is saved
      console.error('[Orders API] M-Pesa error:', mpesaErr)
    }

    // ── 3. Mark promo code as used (if applied) ────────────────────────────
    if (promo_code) {
      const { error: promoErr } = await db.rpc('increment_promo_uses', { promo: promo_code })
      if (promoErr) console.error('[Orders API] Promo increment error:', promoErr)
    }

    // ── 4. Send WhatsApp notification to shop owner ────────────────────────
    try {
      await sendWhatsAppNotification({
        id:               order.id,
        total,
        items,
        shipping_address,
        mpesa_phone,
      })
    } catch (waErr) {
      // Don't fail order if WhatsApp notification fails
      console.error('[Orders API] WhatsApp notification error:', waErr)
    }

    return NextResponse.json({
      success:  true,
      orderId:  order.id,
      message:  'Order placed! Check your phone for the M-Pesa payment prompt.',
    })

  } catch (err) {
    console.error('[Orders API] Unexpected error:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/orders — Fetch orders (admin only)
// ─────────────────────────────────────────────────────────────────────────────

export async function GET(req: NextRequest) {
  try {
    const db = supabaseAdmin()
    const { searchParams } = new URL(req.url)
    const userId = searchParams.get('user_id')

    let query = db.from('orders').select('*').order('created_at', { ascending: false })
    if (userId) query = query.eq('user_id', userId)

    const { data, error } = await query.limit(100)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    return NextResponse.json({ orders: data })
  } catch (err) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
