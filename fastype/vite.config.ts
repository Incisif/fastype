import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { APP_PAGE, PUBLIC_PAGES, renderMeta, renderSitemap } from './src/seo.ts';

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
    writeBundle: (_, bundle) => {
      // La page demandée se charge avec le reste, sans attendre le script principal.
      const preload = (source?: string) => {
        const chunk = Object.values(bundle).find(
          (item) => item.type === 'chunk' && source && item.facadeModuleId?.endsWith(source)
        );
        if (!chunk || chunk.type !== 'chunk') {
          if (source) throw new Error(`Page introuvable dans le build : ${source}`);
          return '';
        }
        return [chunk.fileName, ...chunk.imports]
          .filter((file) => !(bundle[file]?.type === 'chunk' && (bundle[file] as { isEntry: boolean }).isEntry))
          .map((file) => `\n    <link rel="modulepreload" crossorigin href="/${file}">`)
          .join('');
      };
      const html = readFileSync(resolve(outDir, 'index.html'), 'utf8');
      if (!html.includes(home)) throw new Error('Balises de page introuvables dans index.html');
      for (const page of [...PUBLIC_PAGES, APP_PAGE]) {
        writeFileSync(resolve(outDir, page.file), html.replace(home, () => renderMeta(page) + preload(page.source)));
      }
      writeFileSync(resolve(outDir, 'sitemap.xml'), renderSitemap());
    },
  };
};

export default defineConfig({
  plugins: [react(), seo()],
  build: {
    // Les navigateurs d'avant Vite 5 : le réglage d'origine écarte les vieux téléphones.
    target: ['es2020', 'edge88', 'firefox78', 'chrome87', 'safari14'],
    // Le cache du .htaccess et le script de mise en ligne reconnaissent ces noms : 8 signes, 0-9 et a-f.
    rolldownOptions: { output: { hashCharacters: 'hex' } },
  },
});
