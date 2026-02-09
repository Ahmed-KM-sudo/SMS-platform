/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Outfit', 'sans-serif'],
      },
      colors: {
        // Vibrant Violet/Fuchsia Palette (Premium SaaS Feel)
        primary: {
          50: '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6', // Violet Main
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
          950: '#2e1065',
        },
        // Secondary/Accent (Fuchsia for gradients)
        accent: {
          500: '#d946ef',
          600: '#c026d3',
        },
        gray: {
          50: '#f8fafc', // Slate-ish gray for better contrast
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a',
          950: '#020617',
        }
      },
      spacing: {
        'content': '1.5rem',
        'section': '2rem',
        'page': '2.5rem',
        'sidebar': '17rem', // Fixed variable but used in specific class
        'card': '1.5rem',
        'form': '1rem',
      },
      maxWidth: {
        'content': '1400px', // Wider content area
        'form': '600px',
      },
      boxShadow: {
        'premium': '0 4px 20px -2px rgba(139, 92, 246, 0.1), 0 2px 8px -2px rgba(139, 92, 246, 0.05)',
        'premium-hover': '0 10px 30px -4px rgba(139, 92, 246, 0.2), 0 4px 12px -2px rgba(139, 92, 246, 0.1)',
        'glow': '0 0 20px rgba(139, 92, 246, 0.5)',
        'glow-sm': '0 0 10px rgba(139, 92, 246, 0.3)',
        'inner-light': 'inset 0 1px 0 0 rgba(255, 255, 255, 0.1)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out forwards',
        'slide-up': 'slideUp 0.5s ease-out forwards',
        'scale-in': 'scaleIn 0.2s ease-out forwards',
        'blob': 'blob 7s infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        blob: {
          '0%': { transform: 'translate(0px, 0px) scale(1)' },
          '33%': { transform: 'translate(30px, -50px) scale(1.1)' },
          '66%': { transform: 'translate(-20px, 20px) scale(0.9)' },
          '100%': { transform: 'translate(0px, 0px) scale(1)' },
        }
      }
    },
  },
  plugins: [],
}
