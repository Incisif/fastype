// La progression du parcours, gardée dans ce navigateur (localStorage).
import { useSyncExternalStore } from "react";
import { LESSONS } from "./lessons";

const STORAGE_KEY = "fastype-parcours";
const MAX_SESSIONS = 5000;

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
  game?: { stars: number; hit: number; count: number; unit: string };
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
  sessions: Session[];
}

export const TARGETED = -1;
export const EMPTY_PROGRESS: Progress = { stars: {}, open: 0, from: 0, sessions: [] };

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

export const withStart = (progress: Progress, index: number): Progress => ({
  ...progress,
  from: index,
  open: Math.max(progress.open, index),
});

/** Chapitre conseillé après le test : assez précis d'abord, puis assez rapide. */
export const chapterForLevel = ({ speed, accuracy }: Pick<TypingResult, "speed" | "accuracy">) => {
  if (accuracy < 80 || speed < 10) return 0;
  if (speed < 16) return 2;
  if (speed < 24 || accuracy < 92) return 4;
  return speed < 35 ? 5 : 7;
};

/* ---------- Lecture et écriture ---------- */

const read = (): Progress => {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (!data || typeof data !== "object") return EMPTY_PROGRESS;
    return {
      stars: data.stars && typeof data.stars === "object" ? data.stars : {},
      open: Number.isInteger(data.open) ? data.open : 0,
      from: Number.isInteger(data.from) ? data.from : 0,
      sessions: Array.isArray(data.sessions) ? data.sessions : [],
    };
  } catch {
    return EMPTY_PROGRESS; // stockage bloqué ou illisible
  }
};

let current = read();
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

export const getProgress = () => current;

export const saveProgress = (next: Progress) => {
  current = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Stockage plein ou bloqué : la progression reste valable jusqu'à la fermeture de l'onglet.
  }
  notify();
};

// Un autre onglet a avancé : on reprend sa progression au lieu de l'écraser.
window.addEventListener("storage", (event) => {
  if (event.key !== STORAGE_KEY && event.key !== null) return;
  current = read();
  notify();
});

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useProgress = () => useSyncExternalStore(subscribe, getProgress);
