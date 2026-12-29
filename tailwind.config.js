/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        noctra: {
          black: '#060305',
          surface: '#0C080B',
          card: '#110D10',
          elevated: '#171116',
          purple: '#A051A2',
          purpleHover: '#B462B6',
          purpleSoft: '#D78AD9',
          text: '#D2D2D2',
          muted: '#7E7980',
          teal: '#3CC2B8',
          tealDark: '#197B7D',
          green: '#38B56A',
          amber: '#F2B84B',
          danger: '#E03E3E',
        },
        abyss: {
          bg: '#060305',
          glass: 'rgba(12, 8, 11, 0.86)',
          cyan: '#3CC2B8',
          neon: '#A051A2',
        },
      },
      fontFamily: {
        sans: ['Figtree', 'Inter', 'Segoe UI', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
