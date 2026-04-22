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
        rhino: {
          50: '#e8e8f0',
          100: '#c5c5d9',
          200: '#9f9fc0',
          300: '#7878a7',
          400: '#5b5b93',
          500: '#3e3e80',
          600: '#2B2B5F',
          700: '#222250',
          800: '#1a1a3e',
          900: '#12122d',
          950: '#0a0a1c',
        },
        whiterock: {
          50: '#fdfcfa',
          100: '#f7f3ec',
          200: '#EAE0D3',
          300: '#ddd0bd',
          400: '#c9b89d',
          500: '#b5a080',
          600: '#9a8466',
          700: '#7a6950',
          800: '#5c4f3d',
          900: '#3d352a',
        },
        accent: {
          DEFAULT: '#6C63FF',
          light: '#8B84FF',
          dark: '#4D45DB',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
      },
      backdropBlur: {
        xs: '2px',
        '2xl': '40px',
        '3xl': '64px',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'float-slow': 'float 8s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'slide-up': 'slideUp 0.5s ease-out',
        'fade-in': 'fadeIn 0.6s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(108, 99, 255, 0.3)' },
          '100%': { boxShadow: '0 0 20px rgba(108, 99, 255, 0.6)' },
        },
        slideUp: {
          '0%': { transform: 'translateY(30px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
