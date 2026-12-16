/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif']
      },
      colors: {
        primary: '#1B4332',
        'primary-hover': '#143326',
        accent: '#E07A5F',
        surface: '#FFFFFF',
        page: '#E7EBEA',
        soft: '#EDF2F0',
        'ink-primary': '#000000',
        'ink-secondary': '#64748B'
      }
    }
  },
  plugins: []
};
