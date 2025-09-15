/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#f9fafb',   // define bg color used in @apply
        foreground: '#111827',   // define text color used in @apply
        border: '#e5e7eb',       // optional if used as border-border
      },
    },
  },
  plugins: [],
};
