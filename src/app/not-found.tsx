import Link from 'next/link'
import { Zap } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center">
      <div className="text-center px-4">
        {/* Glowing 404 */}
        <div className="relative inline-block mb-8">
          <p className="text-[8rem] md:text-[12rem] font-display font-black leading-none text-brand-border select-none">
            404
          </p>
          <div className="absolute inset-0 flex items-center justify-center">
            <Zap className="w-16 h-16 text-brand-accent animate-glow-pulse" fill="currentColor" />
          </div>
        </div>

        <h1 className="text-2xl md:text-3xl font-display font-black text-brand-text mb-3">
          Page Not Found
        </h1>
        <p className="text-brand-subtle max-w-md mx-auto mb-8 text-sm leading-relaxed">
          Looks like this page got unplugged. The link might be broken, or the page may have moved.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link href="/" className="btn-primary">
            Back to Home
          </Link>
          <Link href="/shop" className="btn-outline">
            Browse Shop
          </Link>
        </div>
      </div>
    </div>
  )
}
