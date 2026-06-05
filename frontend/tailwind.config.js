/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  safelist: [
    { pattern: /bg-brown\/(5|6|8|10|14|15|20|30|40|50|60|70|80|90)/ },
    { pattern: /text-brown\/(40|50|60|70|80|90)/ },
    { pattern: /border-brown\/(6|8|10|12|20)/ },
    { pattern: /divide-brown\/(6|8|10)/ },
    { pattern: /bg-cream-200\/(50|80)/ },
    { pattern: /bg-mustard\/(8|10|15|20|30)/ },
    { pattern: /border-mustard\/(20)/ },
    { pattern: /text-mustard-600/ },
    { pattern: /bg-serenity\/(10)/ },
    { pattern: /text-cream\/(70|80)/ },
    { pattern: /border-cream\/(20)/ },
    { pattern: /bg-cream\/(95)/ },
    { pattern: /bg-white\/(80)/ },
  ],
  theme: {
    extend: {
      colors: {
        cream:    { DEFAULT: '#FDFBF7', 50: '#FEFEFE', 100: '#FDFBF7', 200: '#F5F0E8' },
        brown:    { DEFAULT: '#3E2723', 700: '#4E342E', 800: '#3E2723', 900: '#2C1A17' },
        mustard:  { DEFAULT: '#FFB300', 300: '#FFD54F', 400: '#FFCA28', 500: '#FFB300', 600: '#FF8F00' },
        serenity: { DEFAULT: '#4A90E2', 300: '#7EB3ED', 400: '#5FA3E8', 500: '#4A90E2', 600: '#2C7DD6' },
      },
      fontFamily: {
        serif: ['Playfair Display', 'Merriweather', 'Georgia', 'serif'],
        sans:  ['Inter', 'Roboto', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in':  'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'shimmer':  'shimmer 1.5s infinite',
      },
      keyframes: {
        fadeIn:  { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp: { from: { opacity: '0', transform: 'translateY(16px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        shimmer: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
      },
      boxShadow: {
        'card':       '0 2px 8px rgba(62,39,35,0.08)',
        'card-hover': '0 8px 24px rgba(62,39,35,0.14)',
        'modal':      '0 20px 60px rgba(62,39,35,0.2)',
      },
    },
  },
  plugins: [],
}
