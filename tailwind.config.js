/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f0f4fa', 100: '#dce6f2', 200: '#c0d4e8', 300: '#94b7d8',
          400: '#6194c5', 500: '#3e76ab', 600: '#2e5c8f', 700: '#274a74',
          800: '#233f60', 900: '#16253c', 950: '#0e1828',
        },
        brand: {
          50: '#f3f1fd', 100: '#e9e4fb', 200: '#d5ccf6', 300: '#b7a6ee',
          400: '#9478e2', 500: '#7751d4', 600: '#633ac2', 700: '#522fa0',
          800: '#432a81', 900: '#382668', 950: '#22123f',
        },
        accent: {
          50: '#edfdf5', 100: '#d3f9e6', 200: '#aaf1d0', 300: '#71e3b4',
          400: '#38ce93', 500: '#17b678', 600: '#0c9361', 700: '#0a754f',
          800: '#0a5d40', 900: '#094d36', 950: '#032b1e',
        },
        success: {
          50: '#edfdf5', 100: '#d3f9e6', 500: '#17b678', 600: '#0c9361', 700: '#0a754f',
        },
        warning: {
          50: '#fffaeb', 100: '#fdf0c8', 500: '#eab308', 600: '#ca9a04', 700: '#a37c03',
        },
        error: {
          50: '#fef2f2', 100: '#fee2e2', 500: '#ef4444', 600: '#dc2626', 700: '#b91c1c',
        },
      },
      fontFamily: {
        sans: ['Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Sora', 'Manrope', 'ui-sans-serif', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(14,24,40,.06), 0 8px 24px -8px rgba(14,24,40,.12)',
        'card-hover': '0 2px 4px rgba(14,24,40,.08), 0 16px 40px -12px rgba(83,48,193,.18)',
      },
    },
  },
  plugins: [],
};
