import { Zap } from 'lucide-react'

// Next.js automatically uses this as the loading UI for the route segment
export default function Loading() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 bg-brand-accent/10 rounded-full flex items-center justify-center animate-glow-pulse">
          <Zap className="w-6 h-6 text-brand-accent" fill="currentColor" />
        </div>
        <p className="text-brand-subtle text-sm">Loading…</p>
      </div>
    </div>
  )
}
