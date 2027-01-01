import { readFileSync } from "node:fs";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import PageMeta from "./router/PageMeta";
import { metaFor, PUBLIC_PAGES, renderMeta, renderSitemap } from "./seo";

const routes = [...readFileSync("src/router/index.tsx", "utf8").matchAll(/path="(\/[^"]*)"/g)]
  .map(([, path]) => path.replace(":number", "7"));
const rules = [...readFileSync("public/.htaccess", "utf8").matchAll(/^RewriteRule (\S+) \/\S*\.html/gm)]
  .map(([, pattern]) => new RegExp(pattern));

test("chaque page du routeur est connue du serveur et a un titre", () => {
  expect(routes.length).toBeGreaterThan(8);
  for (const path of routes) {
    if (path !== "/") expect(rules.some((rule) => rule.test(path.slice(1)))).toBe(true);
    expect(metaFor(path).title).not.toContain("introuvable");
  }
});

test("le plan du site ne contient que des pages du routeur", () => {
  for (const { path } of PUBLIC_PAGES) {
    expect(routes).toContain(path.replace("/parcours/1", "/parcours/7"));
    expect(renderSitemap()).toContain(`<loc>https://fastype.desem.dev${path}</loc>`);
  }
});

test("les titres et descriptions sont tous différents et assez courts", () => {
  expect(new Set(PUBLIC_PAGES.map((page) => page.title)).size).toBe(PUBLIC_PAGES.length);
  expect(new Set(PUBLIC_PAGES.map((page) => page.description)).size).toBe(PUBLIC_PAGES.length);
  for (const { title, description } of PUBLIC_PAGES) {
    expect(title.length).toBeLessThanOrEqual(60);
    expect(description.length).toBeLessThanOrEqual(160);
  }
});

test("seules les pages publiques sont montrées aux moteurs de recherche", () => {
  expect(renderMeta(metaFor("/about"))).toContain('rel="canonical" href="https://fastype.desem.dev/about"');
  expect(renderMeta(metaFor("/compte"))).toContain("noindex");
  expect(renderMeta(metaFor("/nimporte"))).toContain("Page introuvable");
});

test("le titre et les balises suivent la page", () => {
  const show = (path: string) =>
    render(<MemoryRouter initialEntries={[path]}><PageMeta /></MemoryRouter>).unmount();
  show("/compte");
  expect(document.title).toBe("Mon compte | Fastype");
  expect(document.querySelector('meta[name="robots"]')).not.toBeNull();
  show("/niveau/");
  expect(document.title).toContain("trouve ton niveau");
  expect(document.querySelector('meta[name="robots"]')).toBeNull();
  expect(document.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe("https://fastype.desem.dev/niveau");
});

test("l'adresse en www renvoie vers l'adresse du site, sauf pour le certificat", () => {
  expect(readFileSync("public/.htaccess", "utf8")).toContain(
    [
      "RewriteCond %{HTTP_HOST} ^www\\. [NC]",
      "RewriteCond %{REQUEST_URI} !^/\\.well-known/",
      "RewriteRule ^ https://fastype.desem.dev%{REQUEST_URI} [R=301,L]",
    ].join("\n")
  );
});
