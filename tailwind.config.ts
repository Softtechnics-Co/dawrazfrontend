import type { Config } from "tailwindcss"

const config = {
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        'dawraz-gold':       '#D2A123',
        'dawraz-gold-light': '#FFE082',
        'dawraz-gold-dark':  '#A18817',
        'dawraz-black':      '#000000',
        'dawraz-charcoal':   '#333333',
        'dawraz-cream':      '#FFFDF0',
        'dawraz-white':      '#FFFFFF',
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      keyframes: {
        marquee: {
          "0%":   { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
        fadeInUp: {
          "0%":   { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%":   { opacity: "0" },
          "100%": { opacity: "1" },
        },
        scaleIn: {
          "0%":   { opacity: "0", transform: "scale(0.95)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        slideInLeft: {
          "0%":   { opacity: "0", transform: "translateX(-30px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        slideInRight: {
          "0%":   { opacity: "0", transform: "translateX(30px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        pulseGold: {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(210,161,35,0.4)" },
          "50%":       { boxShadow: "0 0 0 8px rgba(210,161,35,0)" },
        },
        shimmer: {
          "0%":   { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        bounceIn: {
          "0%":   { opacity: "0", transform: "scale(0.3)" },
          "50%":  { opacity: "1", transform: "scale(1.05)" },
          "70%":  { transform: "scale(0.9)" },
          "100%": { transform: "scale(1)" },
        },
        expand: {
          "from": { width: "0" },
          "to":   { width: "120px" },
        },
        fadeUp: {
          "0%":   { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        bounceInLetter: {
          "0%":   { opacity: "0", transform: "translateY(-60px) rotateX(90deg)" },
          "60%":  { opacity: "1", transform: "translateY(8px) rotateX(-10deg)" },
          "100%": { opacity: "1", transform: "translateY(0) rotateX(0deg)" },
        },
      },
      animation: {
        'marquee':          'marquee 30s linear infinite',
        'fade-in':          'fadeIn 0.4s ease-out both',
        'fade-in-up':       'fadeInUp 0.5s ease-out both',
        'fade-in-up-slow':  'fadeInUp 0.8s ease-out both',
        'fade-in-up-200':   'fadeInUp 0.5s ease-out 0.2s both',
        'fade-in-up-400':   'fadeInUp 0.5s ease-out 0.4s both',
        'fade-in-up-600':   'fadeInUp 0.5s ease-out 0.6s both',
        'scale-in':         'scaleIn 0.3s ease-out both',
        'slide-in-left':    'slideInLeft 0.5s ease-out both',
        'slide-in-right':   'slideInRight 0.5s ease-out both',
        'pulse-gold':       'pulseGold 2s ease-in-out infinite',
        'shimmer':          'shimmer 1.5s linear infinite',
        'bounce-in':        'bounceIn 0.6s ease-out both',
        'expand':           'expand 0.8s ease-out forwards',
        'fade-up':          'fadeUp 0.6s ease-out both',
        'bounce-in-letter': 'bounceInLetter 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) both',
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config

export default config