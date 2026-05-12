import type { Config } from 'tailwindcss'

const config: Config = {
  // Scan all these file types for class names
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      // ─── Brand Colour Palette ───────────────────────────────────────
      // Use these as: bg-brand-dark, text-brand-accent, border-brand-border, etc.
      colors: {
        brand: {
          dark:    '#0A0A0F', // Deepest background — near-black with a blue tint
          surface: '#13131A', // Card and panel backgrounds
          elevated:'#1A1A24', // Slightly lifted surfaces (dropdowns, modals)
          border:  '#1E1E2E', // Subtle borders between elements
          muted:   '#2A2A3E', // Muted fills, disabled states, dividers
          text:    '#E2E8F0', // Primary text — off-white for readability
          subtle:  '#94A3B8', // Secondary text — muted grey-blue
          accent:  '#06B6D4', // Cyan accent — primary CTA colour (cyan-500)
          'accent-hover': '#0891B2', // Darker cyan for hover states (cyan-600)
          'accent-glow':  '#06B6D433', // Translucent cyan for glows and shadows
          blue:    '#3B82F6', // Secondary accent — electric blue (blue-500)
          success: '#10B981', // Green for success states
          warning: '#F59E0B', // Amber for warnings / low stock
          danger:  '#EF4444', // Red for errors and destructive actions
        },
      },

      // ─── Typography ─────────────────────────────────────────────────
      fontFamily: {
        // These match the @import in globals.css — no next/font needed
        display: ['"DM Sans"', 'system-ui', 'sans-serif'],
        body:    ['"Inter"',   'system-ui', 'sans-serif'],
        mono:    ['"JetBrains Mono"', '"Courier New"', 'monospace'],
      },

      // ─── Font Sizes ─────────────────────────────────────────────────
      fontSize: {
        'display-xl': ['4.5rem', { lineHeight: '1.05', letterSpacing: '-0.03em' }],
        'display-lg': ['3.5rem', { lineHeight: '1.1',  letterSpacing: '-0.025em' }],
        'display-md': ['2.5rem', { lineHeight: '1.15', letterSpacing: '-0.02em' }],
      },

      // ─── Spacing & Layout ────────────────────────────────────────────
      maxWidth: {
        site: '80rem', // 1280px — matches container-site component
      },

      // ─── Animations ──────────────────────────────────────────────────
      keyframes: {
        // Smooth fade in with upward drift — used on page load and reveals
        'fade-up': {
          '0%':   { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        // Horizontal marquee scroll — product/brand strip
        marquee: {
          '0%':   { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        // Cyan pulse glow — used on accent buttons and badges
        'glow-pulse': {
          '0%, 100%': { boxShadow: '0 0 12px #06B6D433' },
          '50%':      { boxShadow: '0 0 28px #06B6D466' },
        },
        // Shimmer skeleton loader sweep
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'fade-up':    'fade-up 0.5s ease forwards',
        'marquee':    'marquee 30s linear infinite',
        'glow-pulse': 'glow-pulse 2.5s ease-in-out infinite',
        'shimmer':    'shimmer 1.8s linear infinite',
      },

      // ─── Box Shadows ─────────────────────────────────────────────────
      boxShadow: {
        'accent':     '0 0 20px #06B6D433',        // Cyan ambient glow
        'accent-lg':  '0 0 40px #06B6D455',        // Larger glow for focused elements
        'card':       '0 4px 24px rgba(0,0,0,0.4)',// Deep card shadow
        'dropdown':   '0 8px 32px rgba(0,0,0,0.6)',// Floating panel shadow
      },

      // ─── Border Radius ───────────────────────────────────────────────
      borderRadius: {
        'xl':  '0.75rem',
        '2xl': '1rem',
        '3xl': '1.5rem',
      },

      // ─── Background sizes for shimmer ────────────────────────────────
      backgroundSize: {
        'shimmer': '400% 100%',
      },
    },
  },
  plugins: [],
}

export default config
