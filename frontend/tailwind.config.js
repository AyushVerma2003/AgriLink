/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // "Morning field" palette — deep crop green + harvest gold + soil brown
        field: {
          50: '#f3f6f2',
          100: '#e2e9df',
          200: '#c3d3bd',
          300: '#9ab591',
          400: '#6e9463',
          500: '#4d7443',
          600: '#385a31',
          700: '#2c4527',  // primary brand green
          800: '#243821',
          900: '#1e2e1c',
        },
        harvest: {
          50: '#fdf7e6',
          100: '#faecc0',
          200: '#f5d885',
          300: '#eec24d',
          400: '#e3a008',  // accent gold
          500: '#c88a06',
          600: '#a06f05',
        },
        soil: {
          100: '#efe6da',
          300: '#c9ac8a',
          500: '#8b5e34',
          700: '#5c3d20',
        },
        paper: '#f8f6f0',
      },
      fontFamily: {
        display: ['Fraunces', 'ui-serif', 'Georgia', 'serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
