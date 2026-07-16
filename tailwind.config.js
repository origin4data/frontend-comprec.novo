/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        comprec: {
          50: '#e8f7f7',
          100: '#d1efee',
          200: '#a3dfdd',
          300: '#75cfcc',
          400: '#48BAB8',
          500: '#3aa09e',
          600: '#2d8583',
          700: '#206b69',
          800: '#14504f',
          900: '#0a3635',
          950: '#051c1b',
        },
        forest: {
          50: '#e6f2f0',
          100: '#cce5e0',
          200: '#99ccc1',
          300: '#66b2a2',
          400: '#339983',
          500: '#0d6b5e',
          600: '#0B5348',
          700: '#0a4a40',
          800: '#083d35',
          900: '#06302a',
          950: '#041f1b',
        },
        slate: {
          850: '#1a2332',
          925: '#0d1520',
        },
        gold: {
          50:  '#FDF8EE',
          100: '#FAF0D5',
          200: '#F4DFA3',
          300: '#EDCA6A',
          400: '#D4AF55',
          500: '#C4973A',
          600: '#A67C2A',
          700: '#86611F',
          800: '#6A4C18',
          900: '#4E3812',
          950: '#2C1F08',
        },
      },
      fontFamily: {
        display: ['var(--font-display)'],
        body: ['var(--font-body)'],
      },
      fontSize: {
        '2xs': ['0.625rem', { lineHeight: '1rem' }],
      },
      letterSpacing: {
        'extra-wide': '0.2em',
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-out forwards',
        'fade-up': 'fadeUp 0.7s ease-out forwards',
        'slide-in-left': 'slideInLeft 0.8s ease-out forwards',
        'slide-in-right': 'slideInRight 0.8s ease-out forwards',
        'pulse-soft': 'pulseSoft 3s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInLeft: {
          '0%': { opacity: '0', transform: 'translateX(-40px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(40px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        pulseSoft: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.03)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
    },
  },
  plugins: [],
};
