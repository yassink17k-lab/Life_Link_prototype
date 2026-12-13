/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: '#102A43',
        teal: {
          DEFAULT: '#2CBFAE',
          50: '#EFFAF8',
          100: '#D7F2EE',
          200: '#B0E5DE',
          300: '#7DD4CA',
          400: '#4CC8BB',
          500: '#2CBFAE',
          600: '#24A294',
          700: '#1D827A',
          800: '#18655F',
          900: '#134A46',
        },
        skyblue: {
          DEFAULT: '#72B7E5',
          light: '#F3F8FC',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(16, 42, 67, 0.08), 0 4px 16px rgba(16, 42, 67, 0.06)',
      },
    },
  },
  plugins: [],
};
