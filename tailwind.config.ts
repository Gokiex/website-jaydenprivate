import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#05070d',
        card: '#0d121f',
        muted: '#94a3b8',
        accent: '#6366f1'
      },
      boxShadow: {
        premium: '0 20px 50px -20px rgba(99, 102, 241, 0.35)'
      }
    }
  },
  plugins: []
};

export default config;
