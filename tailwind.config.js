/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Noto Sans JP"', 'system-ui', 'sans-serif'],
        jp: ['"Noto Sans JP"', '"Hiragino Kaku Gothic ProN"', '"Yu Gothic"', 'sans-serif'],
        display: ['"Space Grotesk"', '"Noto Sans JP"', 'sans-serif'],
      },
      colors: {
        washi: {
          50: '#FDFBF7',
          100: '#F7F3EA',
          200: '#EDE5D5',
          300: '#DFD2B8',
        },
        ink: {
          900: '#1A1B26',
          800: '#24273A',
          700: '#363A4F',
        },
        vermilion: {
          500: '#E54D2E',
          600: '#CF3E22',
        },
        matcha: {
          500: '#30A46C',
          600: '#268757',
        },
        indigojp: {
          500: '#3E63DD',
          600: '#3352B8',
        },
      },
      boxShadow: {
        stationery: '0 2px 0 0 rgba(26, 27, 38, 0.08), 0 8px 24px -8px rgba(26, 27, 38, 0.08)',
        arcade: '0 4px 0 0 rgba(26, 27, 38, 0.16)',
      },
    },
  },
  plugins: [],
};
