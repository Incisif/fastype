import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { metaFor, SITE } from "../seo";

/** Trouve la balise, ou la crée. */
const tag = (name: "meta" | "link", key: "name" | "rel", value: string) => {
  const found = document.head.querySelector(`${name}[${key}="${value}"]`);
  if (found) return found;
  const created = document.createElement(name);
  created.setAttribute(key, value);
  return document.head.appendChild(created);
};

/** Garde le titre et les balises à jour quand on change de page. */
const PageMeta = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    const { title, description, path } = metaFor(pathname);
    document.title = title;
    tag("meta", "name", "description").setAttribute("content", description);
    if (path) {
      tag("link", "rel", "canonical").setAttribute("href", SITE + path);
      document.head.querySelector('meta[name="robots"]')?.remove();
    } else {
      tag("meta", "name", "robots").setAttribute("content", "noindex");
      document.head.querySelector('link[rel="canonical"]')?.remove();
    }
  }, [pathname]);
  return null;
};

export default PageMeta;
