export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        'bg-subtle': 'var(--bg-subtle)',
        border: 'var(--border)',
        muted: 'var(--muted)',
        text: 'var(--text)',
        'text-strong': 'var(--text-strong)',
      },
    },
  },
  plugins: [],
};
