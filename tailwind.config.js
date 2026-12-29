export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        espresso: { 800: '#eee9e8', 900: '#ffffff', 950: '#f7f5f4' },
        gold: { 300: '#6f1515', 400: '#6f1515', 500: '#8a3a3a' },
        amber: { 50: '#1f1a1a', 100: '#4a3f3f' },
      },
    },
  },
};