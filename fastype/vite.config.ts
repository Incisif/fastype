import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { APP_PAGE, PUBLIC_PAGES, renderMeta, renderSitemap } from './src/seo';

const MARK = '<!-- balises de la page : voir src/seo.ts -->';

/** Écrit une page HTML par adresse publique, avec son titre, et le plan du site. */
const seo = (): Plugin => {
  let outDir = '';
  const home = renderMeta(PUBLIC_PAGES[0]);
  return {
    name: 'fastype-seo',
    configResolved: (config) => {
      outDir = resolve(config.root, config.build.outDir);
    },
    transformIndexHtml: (html) => {
      if (!html.includes(MARK)) throw new Error(`index.html doit contenir ${MARK}`);
      return html.replace(MARK, () => home);
    },
    writeBundle: () => {
      const html = readFileSync(resolve(outDir, 'index.html'), 'utf8');
      if (!html.includes(home)) throw new Error('Balises de page introuvables dans index.html');
      for (const page of [...PUBLIC_PAGES.slice(1), APP_PAGE]) {
        writeFileSync(resolve(outDir, page.file), html.replace(home, () => renderMeta(page)));
      }
      writeFileSync(resolve(outDir, 'sitemap.xml'), renderSitemap());
    },
  };
};

export default defineConfig({
  plugins: [react(), seo()],
});
