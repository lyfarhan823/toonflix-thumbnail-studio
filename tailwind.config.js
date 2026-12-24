/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Oswald', 'Bebas Neue', 'Poppins', 'sans-serif'],
      },
      colors: {
        studio: {
          950: '#07090e',
          900: '#0b0e16',
          850: '#101521',
          800: '#151c2c',
          700: '#1e273c',
          600: '#2a3652',
          line: 'rgba(148, 163, 184, 0.14)',
        },
        accent: {
          DEFAULT: '#06b6d4',
          soft: 'rgba(6, 182, 212, 0.14)',
          strong: '#22d3ee',
        },
      },
      boxShadow: {
        panel: '0 24px 60px -20px rgba(0, 0, 0, 0.75)',
        glow: '0 0 28px -4px rgba(6, 182, 212, 0.45)',
      },
    },
  },
  plugins: [],
};
