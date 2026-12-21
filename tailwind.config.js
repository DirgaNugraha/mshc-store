/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1A1D24',
        surface: '#FFFFFF',
        canvas: '#F7F8FA',
        magenta: {
          DEFAULT: '#E11383',
          dark: '#C00E6E',
          soft: '#FDE7F3',
        },
        cyan: {
          brand: '#009FE3',
          soft: '#E3F4FC',
        },
      },
      fontFamily: {
        sans: ['Poppins', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(26,29,36,0.06), 0 4px 16px rgba(26,29,36,0.06)',
        'card-hover':
          '0 2px 4px rgba(26,29,36,0.08), 0 12px 28px rgba(26,29,36,0.12)',
      },
    },
  },
  plugins: [],
};
