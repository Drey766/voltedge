'use client'

import React, { useState } from 'react'
import { Phone, Mail, MapPin, MessageCircle, Send, Loader2, Clock } from 'lucide-react'
import toast from 'react-hot-toast'

const WHATSAPP_NUMBER = '254700000000' // Replace with real number

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [sending, setSending] = useState(false)

  const setField = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSending(true)
    // Simulate sending (wire up to email service of choice)
    await new Promise((r) => setTimeout(r, 1200))
    toast.success("Message sent! We'll get back to you within 24 hours.")
    setForm({ name: '', email: '', subject: '', message: '' })
    setSending(false)
  }

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=Hi VoltEdge, I have a question about...`

  return (
    <div className="container-site section-padding">
      {/* Header */}
      <div className="text-center mb-14">
        <div className="section-tag justify-center mb-3">Get In Touch</div>
        <h1 className="text-display-md font-display font-black text-brand-text mb-3">
          We&apos;re Here to Help
        </h1>
        <p className="text-brand-subtle max-w-lg mx-auto">
          Have a question about a product, your order, or delivery? Reach out and we&apos;ll respond promptly.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-10">

        {/* ── Contact Info ─────────────────────────────────────────── */}
        <div className="space-y-5">

          {/* WhatsApp — primary support channel */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-start gap-4 p-5 card-hover group"
          >
            <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
              <MessageCircle className="w-6 h-6 text-green-400" />
            </div>
            <div>
              <p className="font-semibold text-brand-text group-hover:text-brand-accent transition-colors">WhatsApp Chat</p>
              <p className="text-sm text-brand-subtle mt-0.5">Fastest response — usually under 30 minutes</p>
              <p className="text-sm text-green-400 font-medium mt-1">+254 700 000 000</p>
            </div>
          </a>

          <a href="tel:+254700000000" className="flex items-start gap-4 p-5 card-hover group">
            <div className="w-12 h-12 bg-brand-accent/10 rounded-xl flex items-center justify-center flex-shrink-0">
              <Phone className="w-6 h-6 text-brand-accent" />
            </div>
            <div>
              <p className="font-semibold text-brand-text group-hover:text-brand-accent transition-colors">Call Us</p>
              <p className="text-sm text-brand-subtle mt-0.5">Mon–Sat, 8am – 6pm EAT</p>
              <p className="text-sm text-brand-accent font-medium mt-1">+254 700 000 000</p>
            </div>
          </a>

          <a href="mailto:hello@voltedge.co.ke" className="flex items-start gap-4 p-5 card-hover group">
            <div className="w-12 h-12 bg-brand-accent/10 rounded-xl flex items-center justify-center flex-shrink-0">
              <Mail className="w-6 h-6 text-brand-accent" />
            </div>
            <div>
              <p className="font-semibold text-brand-text group-hover:text-brand-accent transition-colors">Email</p>
              <p className="text-sm text-brand-subtle mt-0.5">We reply within 24 hours</p>
              <p className="text-sm text-brand-accent font-medium mt-1">hello@voltedge.co.ke</p>
            </div>
          </a>

          <div className="flex items-start gap-4 p-5 card">
            <div className="w-12 h-12 bg-brand-accent/10 rounded-xl flex items-center justify-center flex-shrink-0">
              <MapPin className="w-6 h-6 text-brand-accent" />
            </div>
            <div>
              <p className="font-semibold text-brand-text">Visit Us</p>
              <p className="text-sm text-brand-subtle mt-0.5 leading-relaxed">
                Westlands Square, Ground Floor<br />
                Waiyaki Way, Westlands<br />
                Nairobi, Kenya
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 p-5 card">
            <div className="w-12 h-12 bg-brand-accent/10 rounded-xl flex items-center justify-center flex-shrink-0">
              <Clock className="w-6 h-6 text-brand-accent" />
            </div>
            <div>
              <p className="font-semibold text-brand-text mb-2">Opening Hours</p>
              <div className="text-sm text-brand-subtle space-y-1">
                <div className="flex justify-between gap-6">
                  <span>Monday – Friday</span><span className="text-brand-text">8:00am – 6:00pm</span>
                </div>
                <div className="flex justify-between gap-6">
                  <span>Saturday</span><span className="text-brand-text">9:00am – 4:00pm</span>
                </div>
                <div className="flex justify-between gap-6">
                  <span>Sunday</span><span className="text-brand-subtle">Closed</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Contact Form ──────────────────────────────────────────── */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="card p-8 space-y-5">
            <h2 className="font-display font-bold text-brand-text text-xl mb-2">Send a Message</h2>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Your Name</label>
                <input type="text" value={form.name} onChange={setField('name')} className="input" required placeholder="Jane Doe" />
              </div>
              <div>
                <label className="label">Email Address</label>
                <input type="email" value={form.email} onChange={setField('email')} className="input" required placeholder="jane@example.com" />
              </div>
            </div>

            <div>
              <label className="label">Subject</label>
              <select value={form.subject} onChange={setField('subject')} className="select" required>
                <option value="">Select a topic…</option>
                <option>Product Inquiry</option>
                <option>Order Status</option>
                <option>Delivery Question</option>
                <option>Return / Warranty</option>
                <option>Technical Support</option>
                <option>Other</option>
              </select>
            </div>

            <div>
              <label className="label">Message</label>
              <textarea
                value={form.message}
                onChange={setField('message')}
                className="textarea"
                rows={6}
                required
                placeholder="Tell us how we can help you…"
              />
            </div>

            <button type="submit" disabled={sending} className="btn-primary w-full">
              {sending
                ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending…</>
                : <><Send className="w-4 h-4" /> Send Message</>
              }
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
