import type { Config } from 'tailwindcss';
export default { content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'], theme: { extend: { colors: { brand: '#0f5132', gold: '#c9a227' } } }, plugins: [] } satisfies Config;
