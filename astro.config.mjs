// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// `site` enables canonical and absolute Open Graph URLs. Update it if a custom domain is added.
export default defineConfig({
  site: 'https://anmolraj-portfolio.vercel.app',
  trailingSlash: 'ignore',
  integrations: [react()],
  vite: { plugins: [tailwindcss()] },
});
