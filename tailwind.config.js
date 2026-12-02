/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        pahadi: {
          pine: '#0D332B',
          deepPine: '#071F1A',
          terra: '#C2410C',
        },
      },
      fontFamily: {
        serif: ['Cinzel', 'Playfair Display', 'Merriweather', 'serif'],
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
