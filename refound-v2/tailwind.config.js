/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: '#16150F',
        paper: '#F8F5F0',
        mist: '#EDE9E3',
        moss: { DEFAULT: '#3D6B4F', light: '#EBF2ED', dark: '#2A4E38' },
        amber: { DEFAULT: '#C27B3A', light: '#FDF3E7' },
        clay: { DEFAULT: '#B85C4A', light: '#FAEAE7' },
      },
      borderRadius: { xl: '14px', '2xl': '20px', '3xl': '28px' },
      boxShadow: {
        soft: '0 2px 16px rgba(22,21,15,0.06)',
        card: '0 1px 4px rgba(22,21,15,0.07), 0 4px 20px rgba(22,21,15,0.04)',
        lifted: '0 8px 32px rgba(22,21,15,0.12)',
      },
      animation: {
        'fade-up': 'fadeUp 0.45s cubic-bezier(0.16,1,0.3,1) forwards',
        'fade-in': 'fadeIn 0.3s ease forwards',
        shimmer: 'shimmer 1.8s infinite',
      },
      keyframes: {
        fadeUp: { from: { opacity: 0, transform: 'translateY(18px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        shimmer: { '0%': { backgroundPosition: '-400px 0' }, '100%': { backgroundPosition: '400px 0' } },
      },
    },
  },
  plugins: [],
}
