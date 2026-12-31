// Mesure des visites : l'outil de Google n'est chargé qu'après un accord.
import { useSyncExternalStore } from "react";

const KEY = "fastype-mesure";
const GTM_ID = "GTM-PCZGBQFW";
/** On repose la question au bout de six mois. */
const VALID_FOR = 182 * 24 * 60 * 60 * 1000;

export type Choice = "oui" | "non";

interface State {
  choice?: Choice;
  /** Le visiteur a rouvert le bandeau pour changer d'avis. */
  reopened: boolean;
}

const read = (): Choice | undefined => {
  try {
    const { choice, date } = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    const recent = typeof date === "number" && Date.now() - date < VALID_FOR;
    return recent && (choice === "oui" || choice === "non") ? choice : undefined;
  } catch {
    return undefined;
  }
};

let state: State = { choice: read(), reopened: false };
const listeners = new Set<() => void>();

const update = (next: State) => {
  state = next;
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useConsent = () => useSyncExternalStore(subscribe, () => state);

const isLoaded = () => document.getElementById("gtm") !== null;

/** Charge l'outil de mesure, seulement si le visiteur a dit oui. */
export const startMeasure = () => {
  if (state.choice !== "oui" || isLoaded()) return;
  const page = window as unknown as { dataLayer?: object[] };
  page.dataLayer = page.dataLayer ?? [];
  page.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  const script = document.createElement("script");
  script.id = "gtm";
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
  document.head.append(script);
};

/** Efface les cookies que Google Analytics a pu poser sur ce site. */
const clearCookies = () => {
  const parts = location.hostname.split(".");
  const domains = parts.map((_, i) => parts.slice(i).join("."));
  document.cookie
    .split("; ")
    .map((cookie) => cookie.split("=")[0])
    .filter((name) => /^_(ga|gid|gat|gcl)/.test(name))
    .forEach((name) => {
      const expired = `${name}=; max-age=0; path=/`;
      document.cookie = expired;
      domains.forEach((domain) => (document.cookie = `${expired}; domain=${domain}`));
    });
};

export const choose = (choice: Choice) => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ choice, date: Date.now() }));
  } catch {
    // Stockage bloqué : le choix ne vaut que pour cette visite.
  }
  update({ choice, reopened: false });
  if (choice === "oui") {
    startMeasure();
    return;
  }
  clearCookies();
  // Un script déjà chargé ne s'arrête qu'en rechargeant la page.
  if (isLoaded()) location.reload();
};

export const reopenConsent = () => update({ ...state, reopened: true });
