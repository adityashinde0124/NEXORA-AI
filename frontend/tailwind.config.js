/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        nexora: {
          black: '#08090D',
          charcoal: '#11131A',
          surface: '#181B25',
          surfaceHover: '#202432',
          surfaceBorder: 'rgba(155, 109, 255, 0.15)',
          violet: '#9B6DFF',
          violetDark: '#7928CA',
          cyan: '#4DD9FF',
          cyanDark: '#0070F3',
          highlight: '#F5F3FF',
          muted: '#9295A5',
          subtle: '#2A2E3D',
        }
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'Fira Code', 'monospace']
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow-pulse': 'glowPulse 3s ease-in-out infinite alternate',
        'float': 'float 6s ease-in-out infinite',
        'spin-slow': 'spin 20s linear infinite',
      },
      keyframes: {
        glowPulse: {
          '0%': { filter: 'drop-shadow(0 0 15px rgba(155, 109, 255, 0.3))' },
          '100%': { filter: 'drop-shadow(0 0 30px rgba(77, 217, 255, 0.5))' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      },
      backgroundImage: {
        'nexora-gradient': 'linear-gradient(135deg, #9B6DFF 0%, #4DD9FF 100%)',
        'radial-gradient-glow': 'radial-gradient(circle at center, rgba(155,109,255,0.15) 0%, rgba(77,217,255,0.05) 45%, transparent 70%)',
        'surface-gradient': 'linear-gradient(180deg, rgba(24, 27, 37, 0.7) 0%, rgba(17, 19, 26, 0.8) 100%)',
      }
    },
  },
  plugins: [],
}

