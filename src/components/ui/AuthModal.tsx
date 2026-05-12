'use client'

import React, { useState } from 'react'
import { X, Eye, EyeOff, Zap, Loader2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import toast from 'react-hot-toast'
import { cn } from '@/lib/utils'

interface AuthModalProps {
  isOpen: boolean
  onClose: () => void
}

type Tab = 'signin' | 'register'

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const [tab,       setTab]       = useState<Tab>('signin')
  const [loading,   setLoading]   = useState(false)
  const [showPass,  setShowPass]  = useState(false)

  // Form fields
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [name,     setName]     = useState('')

  if (!isOpen) return null

  const resetForm = () => {
    setEmail(''); setPassword(''); setName(''); setShowPass(false)
  }

  const switchTab = (t: Tab) => { setTab(t); resetForm() }

  // ── Sign In ──────────────────────────────────────────────────────────────
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        toast.error(error.message)
      } else {
        toast.success('Welcome back!')
        onClose(); resetForm()
      }
    } finally {
      setLoading(false)
    }
  }

  // ── Register ─────────────────────────────────────────────────────────────
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password.length < 8) {
      toast.error('Password must be at least 8 characters')
      return
    }
    setLoading(true)
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: name } },
      })
      if (error) {
        toast.error(error.message)
      } else {
        toast.success('Account created! Please check your email to confirm.')
        onClose(); resetForm()
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="glass rounded-2xl shadow-dropdown w-full max-w-md">

          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-brand-border">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-brand-accent rounded-lg flex items-center justify-center">
                <Zap className="w-4 h-4 text-brand-dark" fill="currentColor" />
              </div>
              <span className="font-display font-black text-lg">
                Volt<span className="text-brand-accent">Edge</span>
              </span>
            </div>
            <button onClick={onClose} className="btn-ghost p-1.5 rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-brand-border">
            {(['signin', 'register'] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => switchTab(t)}
                className={cn(
                  'flex-1 py-3.5 text-sm font-semibold transition-all duration-200',
                  tab === t
                    ? 'text-brand-accent border-b-2 border-brand-accent'
                    : 'text-brand-subtle hover:text-brand-text'
                )}
              >
                {t === 'signin' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          {/* Form */}
          <div className="p-6">
            {tab === 'signin' ? (
              <form onSubmit={handleSignIn} className="space-y-4">
                <div>
                  <label className="label">Email Address</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                    className="input" placeholder="you@example.com" required />
                </div>
                <div>
                  <label className="label">Password</label>
                  <div className="relative">
                    <input type={showPass ? 'text' : 'password'} value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="input pr-10" placeholder="••••••••" required />
                    <button type="button" onClick={() => setShowPass(!showPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-subtle hover:text-brand-text">
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full">
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Sign In'}
                </button>
                <p className="text-center text-xs text-brand-subtle">
                  No account?{' '}
                  <button type="button" onClick={() => switchTab('register')} className="text-brand-accent hover:underline">
                    Create one free
                  </button>
                </p>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="label">Full Name</label>
                  <input type="text" value={name} onChange={(e) => setName(e.target.value)}
                    className="input" placeholder="Jane Doe" required />
                </div>
                <div>
                  <label className="label">Email Address</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                    className="input" placeholder="you@example.com" required />
                </div>
                <div>
                  <label className="label">Password</label>
                  <div className="relative">
                    <input type={showPass ? 'text' : 'password'} value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="input pr-10" placeholder="Min. 8 characters" required minLength={8} />
                    <button type="button" onClick={() => setShowPass(!showPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-subtle hover:text-brand-text">
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full">
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Account'}
                </button>
                <p className="text-center text-xs text-brand-subtle">
                  Already have an account?{' '}
                  <button type="button" onClick={() => switchTab('signin')} className="text-brand-accent hover:underline">
                    Sign in
                  </button>
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
