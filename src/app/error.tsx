'use client'

import { useEffect } from 'react'
import { AlertTriangle } from 'lucide-react'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('[VoltEdge Error]', error)
  }, [error])

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 bg-brand-danger/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <AlertTriangle className="w-8 h-8 text-brand-danger" />
        </div>
        <h2 className="text-xl font-display font-bold text-brand-text mb-3">
          Something Went Wrong
        </h2>
        <p className="text-brand-subtle text-sm mb-6 leading-relaxed">
          An unexpected error occurred. Please try again — if the problem persists,
          contact our support team.
        </p>
        <button onClick={reset} className="btn-primary">
          Try Again
        </button>
      </div>
    </div>
  )
}
