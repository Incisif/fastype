// La progression du parcours, gardée dans ce navigateur (localStorage).
// Avec un compte, sync.ts en envoie une copie à l'API.
import { useSyncExternalStore } from "react";
import { LESSONS } from "./lessons";

const STORAGE_KEY = "fastype-parcours";
// Même limite dans l'API (functions/src/progress.ts).
const MAX_SESSIONS = 1500;

/** Pour chaque caractère : [justes du premier coup, ratés]. */
export type KeyCounts = Record<string, [number, number]>;

export interface TypingResult {
  seconds: number;
  accuracy: number;
  speed: number;
  keys: KeyCounts;
}

export interface LessonResult extends TypingResult {
  /** Rempli par les jeux, qui comptent eux-mêmes leurs étoiles. */
  game?: { stars: number; hit: number; count: number; unit: string; record?: number; castle?: number; falls?: number };
  race?: { won: boolean };
}

export interface Session {
  date: number;
  /** Numéro de la leçon à partir de 0, ou -1 pour un entraînement ciblé. */
  lesson: number;
  speed: number;
  accuracy: number;
  seconds: number;
  keys: KeyCounts;
  /** Vrai pour les jeux où l'on attend les cibles : leur vitesse ne compte pas. */
  game: boolean;
}

export interface Progress {
  stars: Record<number, number>;
  /** Leçon la plus avancée qui est ouverte. */
  open: number;
  /** Point de départ donné par le test de niveau. */
  from: number;
  /** Date de ce test : le plus récent compte. */
  fromDate: number;
  sessions: Session[];
}

export const TARGETED = -1;
export const EMPTY_PROGRESS: Progress = { stars: {}, open: 0, from: 0, fromDate: 0, sessions: [] };

export const starsFor = (index: number, result: LessonResult) => {
  if (index === TARGETED) return 0;
  if (result.game) return result.game.stars;
  if (result.race) return !result.race.won ? 1 : result.accuracy >= 95 ? 3 : 2;
  if (result.accuracy < 95) return 1;
  return result.speed < LESSONS[index].goal ? 2 : 3;
};

export const gameStars = (hit: number, count: number) => {
  const rate = hit / count;
  return rate >= 0.95 ? 3 : rate >= 0.8 ? 2 : rate >= 0.5 ? 1 : 0;
};

export const totalStars = (progress: Progress) =>
  Object.values(progress.stars).reduce((sum, n) => sum + n, 0);

export const isOpen = (progress: Progress, index: number) => index <= progress.open;

/** La prochaine leçon à faire. */
export const currentLesson = (progress: Progress) => {
  const next = LESSONS.findIndex((_, i) => !progress.stars[i] && i >= progress.from);
  return next < 0 ? LESSONS.length - 1 : next;
};

export const withResult = (
  progress: Progress,
  index: number,
  result: LessonResult,
  date: number
): Progress => {
  const session: Session = {
    date,
    lesson: index,
    speed: result.speed,
    accuracy: result.accuracy,
    seconds: Math.round(result.seconds),
    keys: result.keys,
    game: Boolean(result.game),
  };
  const next = { ...progress, sessions: [...progress.sessions, session].slice(-MAX_SESSIONS) };
  const stars = starsFor(index, result);
  if (!stars) return next;
  return {
    ...next,
    stars: { ...progress.stars, [index]: Math.max(progress.stars[index] ?? 0, stars) },
    open: Math.min(LESSONS.length - 1, Math.max(progress.open, index + 1)),
  };
};

export const withStart = (progress: Progress, index: number, date: number): Progress => ({
  ...progress,
  from: index,
  fromDate: date,
  open: Math.max(progress.open, index),
});

/** Chapitre conseillé après le test : assez précis d'abord, puis assez rapide. */
export const chapterForLevel = ({ speed, accuracy }: Pick<TypingResult, "speed" | "accuracy">) => {
  if (accuracy < 80 || speed < 10) return 0;
  if (speed < 16) return 2;
  if (speed < 24 || accuracy < 92) return 4;
  return speed < 35 ? 5 : 7;
};

export const sessionId = ({ date, lesson }: Session) => `${date}:${lesson}`;

/** Réunit deux progressions sans rien perdre : meilleures étoiles, toutes les séances. */
export const mergeProgress = (a: Progress, b: Progress): Progress => {
  const stars = { ...a.stars };
  Object.entries(b.stars).forEach(([lesson, count]) => {
    stars[Number(lesson)] = Math.max(stars[Number(lesson)] ?? 0, count);
  });
  const latest = b.fromDate >= a.fromDate ? b : a;
  const sessions = new Map([...a.sessions, ...b.sessions].map((s) => [sessionId(s), s]));
  return {
    stars,
    open: Math.max(a.open, b.open),
    from: latest.from,
    fromDate: latest.fromDate,
    sessions: [...sessions.values()].sort((x, y) => x.date - y.date).slice(-MAX_SESSIONS),
  };
};

/* ---------- Lecture et écriture ---------- */

/** Accepte aussi une progression enregistrée par une ancienne version. */
export const toProgress = (data: Partial<Progress> | null): Progress => {
  if (!data || typeof data !== "object") return EMPTY_PROGRESS;
  const { stars, open, from, fromDate, sessions } = data;
  return {
    stars: stars && typeof stars === "object" ? stars : {},
    open: Number.isInteger(open) ? (open as number) : 0,
    from: Number.isInteger(from) ? (from as number) : 0,
    fromDate: Number.isInteger(fromDate) ? (fromDate as number) : 0,
    sessions: Array.isArray(sessions) ? sessions : [],
  };
};

// Une case par compte : deux personnes sur le même ordinateur ne se mélangent pas.
let account: string | null = null;
const storageKey = () => (account ? `${STORAGE_KEY}:${account}` : STORAGE_KEY);

const read = (): Progress => {
  try {
    return toProgress(JSON.parse(localStorage.getItem(storageKey()) ?? "null"));
  } catch {
    return EMPTY_PROGRESS; // stockage bloqué ou illisible
  }
};

let current = read();
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

export const getProgress = () => current;

const write = () => {
  try {
    localStorage.setItem(storageKey(), JSON.stringify(current));
    return true;
  } catch {
    // Stockage plein ou bloqué : la progression reste valable jusqu'à la fermeture de l'onglet.
    return false;
  }
};

export const saveProgress = (next: Progress) => {
  current = next;
  write();
  notify();
};

/**
 * Passe à la progression d'un compte, ou à celle du visiteur (null).
 * Ce que le visiteur a fait avant de se connecter rejoint le compte.
 */
export const openAccount = (uid: string | null) => {
  if (uid === account) return;
  const visitor = account ? null : current;
  account = uid;
  current = read();
  if (visitor && (visitor.sessions.length || visitor.open)) {
    current = mergeProgress(current, visitor);
    if (write()) localStorage.removeItem(STORAGE_KEY);
  }
  notify();
};

/** Efface la copie d'un compte dans ce navigateur, une fois envoyée à l'API. */
export const forgetAccount = (uid: string) => {
  try {
    localStorage.removeItem(`${STORAGE_KEY}:${uid}`);
  } catch {
    // Stockage bloqué : il n'y a rien à effacer.
  }
};

// Un autre onglet a avancé : on reprend sa progression au lieu de l'écraser.
window.addEventListener("storage", (event) => {
  if (event.key !== storageKey() && event.key !== null) return;
  // Un autre onglet vient de déconnecter ce compte.
  if (account && event.newValue === null) return;
  current = read();
  notify();
});

export const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useProgress = () => useSyncExternalStore(subscribe, getProgress);
