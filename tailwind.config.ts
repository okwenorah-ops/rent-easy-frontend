import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Sora', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
      colors: {
        primary: { DEFAULT: '#356B68', dark: '#2A5654', soft: '#E9F0EE' },
        sage: { DEFAULT: '#A7BDB4', soft: '#DCE6E1' },
        canvas: '#F7F9F8',
        ink: '#253331',
        muted: '#788581',
        line: '#E4EBE7',
        accent: { DEFAULT: '#849DA6', soft: '#E7EDEF' },
      },
      boxShadow: {
        card: '0 1px 2px rgba(37,51,49,0.04), 0 4px 16px rgba(37,51,49,0.05)',
        lift: '0 2px 4px rgba(37,51,49,0.05), 0 12px 32px rgba(37,51,49,0.10)',
      },
      borderRadius: { xl2: '1.25rem' },
    },
  },
  plugins: [],
};

export default config;
