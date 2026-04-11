/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: '#1a2340',
        'navy-light': '#2d3a5c',
        success: '#16a34a',
        'success-light': '#dcfce7',
        warning: '#d97706',
        'warning-light': '#fef3c7',
        error: '#dc2626',
        'error-light': '#fee2e2',
        bg: '#F8F9FA',
        card: '#ffffff',
        border: '#e5e7eb',
        muted: '#6b7280',
        accent: '#3b82f6',
        'accent-light': '#dbeafe',
        purple: '#7c3aed',
        'purple-light': '#ede9fe',
      },
    },
  },
  plugins: [],
}
