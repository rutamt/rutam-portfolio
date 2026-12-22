// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { codeFrame } from './src/lib/code-frame.ts';

// github-light's red, comment gray, orange and green on the light theme's --surface
const shikiLightFixes = [
  ['#D73A49', '#b31d28'],
  ['#6A737D', '#57606a'],
  ['#E36209', '#a04100'],
  ['#22863A', '#1a6e2e'],
];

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
      // colors that fall short of 4.5:1 on our code background, swapped for darker
      // (light) or lighter (dark) shades of the same hue
      transformers: [
        {
          span(node) {
            let style = String(node.properties.style).replace('--shiki-dark:#768390', '--shiki-dark:#a0a9bc');
            for (const [from, to] of shikiLightFixes) style = style.replace(new RegExp(`--shiki-light:${from}`, 'i'), `--shiki-light:${to}`);
            node.properties.style = style;
          },
        },
        codeFrame,
      ],
    },
  },
});
