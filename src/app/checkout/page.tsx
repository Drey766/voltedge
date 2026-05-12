'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle, Loader2, Phone, MapPin, Package } from 'lucide-react'
import { useCart }  from '@/context/CartContext'
import { useAuth }  from '@/context/AuthContext'
import { formatPrice, getShippingCost, KENYA_COUNTIES } from '@/lib/utils'
import toast from 'react-hot-toast'

type Step = 'address' | 'payment' | 'confirming' | 'success'

export default function CheckoutPage() {
  const router = useRouter()
  const { items, subtotal, clearCart } = useCart()
  const { user } = useAuth()

  const [step, setStep] = useState<Step>('address')
  const [orderId, setOrderId] = useState<string | null>(null)

  // ── Address form state ────────────────────────────────────────────────────
  const [form, setForm] = useState({
    full_name:      user?.user_metadata?.full_name ?? '',
    email:          user?.email ?? '',
    phone:          '',
    county:         '',
    town:           '',
    street_address: '',
    notes:          '',
  })

  // ── Payment state ─────────────────────────────────────────────────────────
  const [mpesaPhone,   setMpesaPhone]   = useState('')
  const [promoCode,    setPromoCode]    = useState('')
  const [promoDiscount,setPromoDiscount]= useState(0)
  const [promoLoading, setPromoLoading] = useState(false)

  const shippingCost = form.county ? getShippingCost(form.county) : 0
  const total        = subtotal - promoDiscount + shippingCost

  const setField = (k: keyof typeof form) => (
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }))
  )

  // ── Validate & proceed to payment ─────────────────────────────────────────
  const handleAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.county) { toast.error('Please select your county'); return }
    setStep('payment')
  }

  // ── Apply promo code ──────────────────────────────────────────────────────
  const applyPromo = async () => {
    if (!promoCode.trim()) return
    setPromoLoading(true)
    try {
      const res  = await fetch(`/api/promo?code=${promoCode.trim()}`)
      const data = await res.json()
      if (data.discount) {
        setPromoDiscount(data.discount)
        toast.success(`Promo applied! You save ${formatPrice(data.discount)}`)
      } else {
        toast.error(data.error ?? 'Invalid promo code')
      }
    } catch {
      toast.error('Failed to apply promo code')
    } finally {
      setPromoLoading(false)
    }
  }

  // ── Place order + trigger M-Pesa STK Push ─────────────────────────────────
  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!mpesaPhone.trim()) { toast.error('Enter your M-Pesa phone number'); return }

    setStep('confirming')

    const orderPayload = {
      user_id:          user?.id ?? null,
      items:            items.map((i) => ({
        product_id:    i.product.id,
        product_name:  i.product.name,
        product_image: i.product.images[0] ?? '',
        price:         i.product.price,
        quantity:      i.quantity,
        variant:       i.variant ?? null,
      })),
      shipping_address: form,
      subtotal,
      shipping_cost:    shippingCost,
      discount:         promoDiscount,
      promo_code:       promoCode.trim() || null,
      total,
      mpesa_phone:      mpesaPhone.trim(),
    }

    try {
      const res  = await fetch('/api/orders', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(orderPayload),
      })
      const data = await res.json()

      if (!res.ok) {
        toast.error(data.error ?? 'Order failed. Please try again.')
        setStep('payment')
        return
      }

      setOrderId(data.orderId)
      clearCart()
      setStep('success')
    } catch {
      toast.error('Network error. Please try again.')
      setStep('payment')
    }
  }

  if (items.length === 0 && step !== 'success') {
    return (
      <div className="container-site section-padding text-center py-24">
        <p className="text-brand-subtle text-lg mb-4">Your cart is empty.</p>
        <button onClick={() => router.push('/shop')} className="btn-primary">Go Shopping</button>
      </div>
    )
  }

  // ── Success screen ─────────────────────────────────────────────────────────
  if (step === 'success') {
    return (
      <div className="container-site section-padding">
        <div className="max-w-lg mx-auto text-center py-16">
          <div className="w-20 h-20 bg-brand-success/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-brand-success" />
          </div>
          <h1 className="text-2xl font-display font-bold text-brand-text mb-3">Order Placed! 🎉</h1>
          <p className="text-brand-subtle mb-2">
            Check your M-Pesa for the payment prompt and enter your PIN to complete the purchase.
          </p>
          {orderId && <p className="text-xs text-brand-subtle mb-8">Order ID: <span className="font-mono text-brand-accent">{orderId}</span></p>}
          <button onClick={() => router.push('/shop')} className="btn-primary">Continue Shopping</button>
        </div>
      </div>
    )
  }

  // ── Confirming / loading screen ────────────────────────────────────────────
  if (step === 'confirming') {
    return (
      <div className="container-site section-padding text-center py-24">
        <Loader2 className="w-12 h-12 text-brand-accent animate-spin mx-auto mb-6" />
        <h2 className="text-xl font-display font-bold text-brand-text mb-2">Placing Your Order…</h2>
        <p className="text-brand-subtle text-sm">Initiating M-Pesa STK Push. Check your phone!</p>
      </div>
    )
  }

  return (
    <div className="container-site section-padding">
      <h1 className="text-display-md font-display font-black text-brand-text mb-8">Checkout</h1>

      {/* Step indicator */}
      <div className="flex items-center gap-3 mb-10">
        {[
          { s: 'address', icon: MapPin,  label: 'Delivery' },
          { s: 'payment', icon: Phone,   label: 'Payment'  },
        ].map(({ s, icon: Icon, label }, i) => (
          <React.Fragment key={s}>
            <div className={`flex items-center gap-2 text-sm font-medium ${step === s ? 'text-brand-accent' : 'text-brand-subtle'}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${step === s ? 'bg-brand-accent text-brand-dark' : 'bg-brand-muted text-brand-subtle'}`}>
                {i + 1}
              </div>
              <Icon className="w-4 h-4" /> {label}
            </div>
            {i < 1 && <div className="flex-1 h-px bg-brand-border" />}
          </React.Fragment>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2">

          {/* ── Step 1: Delivery address ─────────────────────────────── */}
          {step === 'address' && (
            <form onSubmit={handleAddressSubmit} className="card p-6 space-y-5">
              <h2 className="font-display font-bold text-brand-text text-lg flex items-center gap-2">
                <MapPin className="w-5 h-5 text-brand-accent" /> Delivery Address
              </h2>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Full Name</label>
                  <input type="text" value={form.full_name} onChange={setField('full_name')} className="input" required placeholder="Jane Doe" />
                </div>
                <div>
                  <label className="label">Phone Number</label>
                  <input type="tel" value={form.phone} onChange={setField('phone')} className="input" required placeholder="0712345678" />
                </div>
              </div>

              <div>
                <label className="label">Email Address</label>
                <input type="email" value={form.email} onChange={setField('email')} className="input" required placeholder="you@example.com" />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">County</label>
                  <select value={form.county} onChange={setField('county')} className="select" required>
                    <option value="">Select county…</option>
                    {KENYA_COUNTIES.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name} {c.shipping_zone === 'nairobi' ? '(KSh 200)' : '(KSh 400)'}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Town / Area</label>
                  <input type="text" value={form.town} onChange={setField('town')} className="input" required placeholder="e.g. Westlands" />
                </div>
              </div>

              <div>
                <label className="label">Street / Building / Estate</label>
                <input type="text" value={form.street_address} onChange={setField('street_address')} className="input" required placeholder="e.g. Sarit Centre, 2nd Floor" />
              </div>

              <div>
                <label className="label">Delivery Notes (Optional)</label>
                <textarea value={form.notes} onChange={setField('notes')} className="textarea" rows={3} placeholder="Any instructions for the delivery rider…" />
              </div>

              <button type="submit" className="btn-primary w-full">
                Continue to Payment →
              </button>
            </form>
          )}

          {/* ── Step 2: M-Pesa payment ───────────────────────────────── */}
          {step === 'payment' && (
            <form onSubmit={handlePlaceOrder} className="card p-6 space-y-6">
              <h2 className="font-display font-bold text-brand-text text-lg flex items-center gap-2">
                <Phone className="w-5 h-5 text-brand-accent" /> M-Pesa Payment
              </h2>

              <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-5">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center text-white font-black text-lg">M</div>
                  <div>
                    <p className="font-bold text-brand-text">Pay via M-Pesa STK Push</p>
                    <p className="text-xs text-brand-subtle">A payment prompt will be sent to your phone</p>
                  </div>
                </div>
                <ol className="text-xs text-brand-subtle space-y-1 ml-1">
                  <li>1. Enter your M-Pesa registered number below</li>
                  <li>2. Click &ldquo;Place Order&rdquo;</li>
                  <li>3. Check your phone for the M-Pesa prompt</li>
                  <li>4. Enter your M-Pesa PIN to complete payment</li>
                </ol>
              </div>

              <div>
                <label className="label">M-Pesa Phone Number</label>
                <input
                  type="tel"
                  value={mpesaPhone}
                  onChange={(e) => setMpesaPhone(e.target.value)}
                  className="input"
                  required
                  placeholder="e.g. 0712345678 or 254712345678"
                />
                <p className="input-error">Must be the number registered with M-Pesa</p>
              </div>

              {/* Promo code */}
              <div>
                <label className="label">Promo Code (Optional)</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                    className="input flex-1"
                    placeholder="e.g. LAUNCH20"
                  />
                  <button type="button" onClick={applyPromo} disabled={promoLoading} className="btn-outline px-5 whitespace-nowrap">
                    {promoLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Apply'}
                  </button>
                </div>
                {promoDiscount > 0 && (
                  <p className="text-xs text-brand-success mt-1">✓ Discount applied: -{formatPrice(promoDiscount)}</p>
                )}
              </div>

              <div className="flex gap-3">
                <button type="button" onClick={() => setStep('address')} className="btn-outline flex-1">← Edit Address</button>
                <button type="submit" className="btn-primary flex-1">
                  <Package className="w-4 h-4" /> Place Order — {formatPrice(total)}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* ── Order summary sidebar ──────────────────────────────────── */}
        <div className="lg:col-span-1">
          <div className="card p-5 sticky top-24 space-y-4">
            <h3 className="font-bold text-brand-text">Order Summary</h3>
            <div className="space-y-3 max-h-60 overflow-y-auto scrollbar-hide">
              {items.map((item) => (
                <div key={`summary-${item.product.id}-${item.variant}`} className="flex justify-between text-sm">
                  <span className="text-brand-subtle line-clamp-1 flex-1">{item.product.name} × {item.quantity}</span>
                  <span className="text-brand-text font-medium ml-2 flex-shrink-0">
                    {formatPrice(item.product.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="divider" />
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-brand-subtle">Subtotal</span>
                <span className="text-brand-text">{formatPrice(subtotal)}</span>
              </div>
              {promoDiscount > 0 && (
                <div className="flex justify-between text-brand-success">
                  <span>Promo ({promoCode})</span>
                  <span>-{formatPrice(promoDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-brand-subtle">Shipping ({form.county || 'TBD'})</span>
                <span className="text-brand-text">{form.county ? formatPrice(shippingCost) : '—'}</span>
              </div>
              <div className="divider" />
              <div className="flex justify-between font-bold">
                <span className="text-brand-text">Total</span>
                <span className="text-brand-accent text-lg">{formatPrice(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
