// Titres et descriptions des pages. Sert au site, et au build qui écrit une
// page HTML par adresse : les réseaux sociaux ne lisent pas le JavaScript.
export const SITE = "https://fastype.desem.dev";

export interface PageMeta {
  title: string;
  description: string;
  /** Adresse à montrer dans les moteurs de recherche. Absente : page à ne pas montrer. */
  path?: string;
  /** Fichier écrit par le build. */
  file: string;
  /** Composant de la page, à charger en même temps que le reste. */
  source?: string;
}

export const PUBLIC_PAGES: (PageMeta & { path: string; source: string })[] = [
  {
    path: "/",
    file: "index.html",
    source: "src/pages/Home/index.tsx",
    title: "Fastype : apprends à taper au clavier sans regarder",
    description:
      "Apprends à taper avec tes dix doigts sur un clavier AZERTY : 120 leçons et jeux gratuits, des deux premières touches aux longs textes, sans compte.",
  },
  {
    path: "/parcours",
    file: "parcours.html",
    source: "src/pages/Parcours/index.tsx",
    title: "Le parcours : 120 leçons de dactylographie | Fastype",
    description:
      "Huit chapitres pour apprendre le clavier AZERTY pas à pas : lettres, accents, majuscules, chiffres, puis vitesse. Avec des jeux pour changer de rythme.",
  },
  {
    path: "/parcours/1",
    file: "parcours-1.html",
    source: "src/pages/Lesson/index.tsx",
    title: "Leçon 1 : les touches F et J | Fastype",
    description:
      "Commence à taper sans regarder : pose tes index sur F et J, puis suis le clavier et les mains à l'écran. Gratuit et sans compte.",
  },
  {
    path: "/niveau",
    file: "niveau.html",
    source: "src/pages/Level/index.tsx",
    title: "Test de frappe : trouve ton niveau | Fastype",
    description:
      "Tape un court texte pour connaître ta vitesse en mots par minute et la leçon qui te convient. Gratuit et sans compte.",
  },
  {
    path: "/about",
    file: "about.html",
    source: "src/pages/About/index.tsx",
    title: "À propos de Fastype",
    description:
      "Comment fonctionne Fastype, ce que le site garde de tes données, et qui l'a créé.",
  },
  {
    path: "/contact",
    file: "contact.html",
    source: "src/pages/Contact/index.tsx",
    title: "Contact | Fastype",
    description: "Pose une question, signale un bug ou propose une idée pour Fastype.",
  },
  {
    path: "/confidentialite",
    file: "confidentialite.html",
    source: "src/pages/Privacy/index.tsx",
    title: "Données personnelles | Fastype",
    description: "Ce que Fastype garde de tes données, pourquoi, pendant combien de temps, et comment tout effacer.",
  },
];

/** Page servie pour toutes les autres adresses, et pour celles qui n'existent pas. */
export const APP_PAGE: PageMeta = {
  file: "app.html",
  title: "Fastype",
  description: PUBLIC_PAGES[0].description,
};

const PRIVATE_TITLES: Record<string, string> = {
  "/progres": "Mes progrès",
  "/training": "Entraînement libre",
  "/results": "Mes entraînements",
  "/compte": "Mon compte",
};

export const metaFor = (pathname: string): PageMeta => {
  const path = pathname.replace(/\/+$/, "") || "/";
  const page = PUBLIC_PAGES.find((candidate) => candidate.path === path);
  if (page) return page;
  const lesson = path.match(/^\/parcours\/(\d+)$/);
  const title = lesson ? `Leçon ${lesson[1]}` : PRIVATE_TITLES[path] ?? "Page introuvable";
  return { ...APP_PAGE, title: `${title} | Fastype` };
};

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** Les balises d'une page, écrites dans son HTML. */
export const renderMeta = ({ title, description, path }: PageMeta) =>
  [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}" />`,
    path ? `<link rel="canonical" href="${SITE}${path}" />` : `<meta name="robots" content="noindex" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Fastype" />`,
    `<meta property="og:locale" content="fr_FR" />`,
    `<meta property="og:title" content="${escape(title)}" />`,
    `<meta property="og:description" content="${escape(description)}" />`,
    `<meta property="og:url" content="${SITE}${path ?? "/"}" />`,
    `<meta property="og:image" content="${SITE}/partage.jpg" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="Fastype, apprendre à taper au clavier sans regarder ses mains" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ].join("\n    ");

export const renderSitemap = () =>
  [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...PUBLIC_PAGES.map(({ path }) => `  <url><loc>${SITE}${path}</loc></url>`),
    `</urlset>`,
    "",
  ].join("\n");
