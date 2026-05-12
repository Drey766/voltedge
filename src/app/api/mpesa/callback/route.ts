import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import type { MpesaCallbackPayload } from '@/types'

/**
 * POST /api/mpesa/callback
 *
 * Safaricom calls this endpoint after the customer completes (or fails)
 * the M-Pesa STK Push payment. We use it to update the order status.
 *
 * IMPORTANT: This URL must be publicly accessible (not localhost).
 * Use ngrok during development: ngrok http 3000
 * Then set MPESA_CALLBACK_URL=https://xxxx.ngrok.io/api/mpesa/callback
 */
export async function POST(req: NextRequest) {
  try {
    const body: MpesaCallbackPayload = await req.json()
    const callback = body?.Body?.stkCallback

    if (!callback) {
      return NextResponse.json({ ResultCode: 0, ResultDesc: 'Accepted' })
    }

    const { CheckoutRequestID, ResultCode, ResultDesc, CallbackMetadata } = callback
    const db = supabaseAdmin()

    if (ResultCode === 0) {
      // ── Payment successful ─────────────────────────────────────────────
      // Extract receipt number from the callback metadata items
      const items    = CallbackMetadata?.Item ?? []
      const getValue = (name: string) => items.find((i) => i.Name === name)?.Value

      const receipt  = getValue('MpesaReceiptNumber') as string | undefined
      const amount   = getValue('Amount')             as number | undefined
      const phone    = getValue('PhoneNumber')        as string | undefined

      await db
        .from('orders')
        .update({
          status:        'paid',
          mpesa_receipt: receipt ?? null,
          paid_at:       new Date().toISOString(),
          updated_at:    new Date().toISOString(),
        })
        .eq('mpesa_checkout_request_id', CheckoutRequestID)

      console.log(`[M-Pesa Callback] Payment confirmed: ${receipt} | Amount: ${amount} | Phone: ${phone}`)
    } else {
      // ── Payment failed or cancelled ────────────────────────────────────
      console.warn(`[M-Pesa Callback] Payment failed: ${ResultDesc} (Code: ${ResultCode})`)

      // Update order status back to pending with a note
      await db
        .from('orders')
        .update({
          status:     'pending',
          updated_at: new Date().toISOString(),
        })
        .eq('mpesa_checkout_request_id', CheckoutRequestID)
    }

    // Always return success to Safaricom — they expect this
    return NextResponse.json({ ResultCode: 0, ResultDesc: 'Accepted' })

  } catch (err) {
    console.error('[M-Pesa Callback] Error:', err)
    // Still return 200 to Safaricom to prevent retries
    return NextResponse.json({ ResultCode: 0, ResultDesc: 'Accepted' })
  }
}
