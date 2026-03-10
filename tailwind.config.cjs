/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        gujarati: ['Noto Sans Gujarati', 'system-ui', 'sans-serif']
      },
      colors: {
        brand: {
          DEFAULT: '#0f766e',
          light: '#14b8a6',
          dark: '#0f3f3a'
        }
      },
      padding: {
        safe: 'env(safe-area-inset-bottom)',
        'safe-top': 'env(safe-area-inset-top)'
      },
      margin: {
        'safe-bottom': 'env(safe-area-inset-bottom)'
      },
      touchAction: {
        manipulation: 'manipulation'
      }
    }
  },
  plugins: []
};

