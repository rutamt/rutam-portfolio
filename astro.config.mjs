// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { codeFrame } from './src/lib/code-frame.ts';

export default defineConfig({
  site: process.env.SITE_URL ?? 'https://rutam.app',
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [mdx(), sitemap()],
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark-dimmed' },
      defaultColor: false,
      // the theme's comment gray is only 3.5:1 on our code background; use --muted's value
      transformers: [
        {
          span(node) {
            node.properties.style = String(node.properties.style).replace('--shiki-dark:#768390', '--shiki-dark:#a0a9bc');
          },
        },
        codeFrame,
      ],
    },
  },
});
