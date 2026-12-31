// Calculs de la page « Mes progrès ». Aucune interface ici : tout est testable.
import { fingerOf, strokeFor } from "./keyboardMap";
import { isGame, knownKeys, LESSONS } from "./lessons";
import { KeyCounts, Session } from "./progress";

export const startOfDay = (time: number) => new Date(time).setHours(0, 0, 0, 0);

// setDate et non 24 h : certains jours durent 23 ou 25 h (changement d'heure).
export const addDays = (time: number, days: number) => {
  const date = new Date(time);
  return date.setDate(date.getDate() + days);
};

const charsOf = (session: Session) =>
  Object.values(session.keys).reduce((sum, [ok, bad]) => sum + ok + bad, 0) || 1;

/** Moyenne qui donne plus de poids aux textes longs. */
export const average = (sessions: Session[], value: "speed" | "accuracy") => {
  const total = sessions.reduce((sum, s) => sum + charsOf(s), 0);
  if (!total) return 0;
  return Math.round(sessions.reduce((sum, s) => sum + s[value] * charsOf(s), 0) / total);
};

export const typedChars = (sessions: Session[]) => sessions.reduce((sum, s) => sum + charsOf(s), 0);

/** Les textes seulement : dans un jeu, on attend parfois les cibles. */
export const textsOnly = (sessions: Session[]) => sessions.filter((s) => !s.game);

export interface Point {
  date: number;
  value: number;
}

export const byDay = (sessions: Session[], value: "speed" | "accuracy"): Point[] => {
  const days = new Map<number, Session[]>();
  sessions.forEach((s) => {
    const day = startOfDay(s.date);
    days.set(day, [...(days.get(day) ?? []), s]);
  });
  return [...days]
    .sort(([a], [b]) => a - b)
    .map(([date, list]) => ({ date, value: average(list, value) }));
};

/** Jours d'affilée. La série tient encore si la dernière séance date d'hier. */
export const streaks = (sessions: Session[], now: number) => {
  const days = [...new Set(sessions.map((s) => startOfDay(s.date)))].sort((a, b) => a - b);
  let best = 0;
  let run = 0;
  days.forEach((day, i) => {
    run = i > 0 && startOfDay(addDays(days[i - 1], 1)) === day ? run + 1 : 1;
    best = Math.max(best, run);
  });
  const last = days[days.length - 1];
  const today = startOfDay(now);
  const alive = last !== undefined && last >= startOfDay(addDays(today, -1));
  return { now: alive ? run : 0, best };
};

export const errorRate = ([ok, bad]: [number, number]) => (ok + bad ? bad / (ok + bad) : 0);

const add = (box: KeyCounts, id: string | number, [ok, bad]: [number, number]) => {
  const [a, b] = box[id] ?? [0, 0];
  box[id] = [a + ok, b + bad];
};

export const countKeys = (sessions: Session[]) => {
  const chars: KeyCounts = {};
  const physical: KeyCounts = {};
  const fingers: KeyCounts = {};
  sessions.forEach((s) => Object.entries(s.keys).forEach(([char, counts]) => add(chars, char, counts)));
  Object.entries(chars).forEach(([char, counts]) => {
    const { key } = strokeFor(char);
    if (fingerOf[key] === undefined) return;
    add(physical, key, counts);
    add(fingers, fingerOf[key], counts);
  });
  return { chars, physical, fingers };
};

/** Les 5 caractères les plus ratés, s'ils ont été assez tapés pour que ce soit parlant. */
export const weakKeys = (chars: KeyCounts) =>
  Object.entries(chars)
    .filter(([char, [ok, bad]]) => char !== " " && ok + bad >= 8 && bad >= 2)
    .sort(([, a], [, b]) => errorRate(b) - errorRate(a))
    .slice(0, 5)
    .map(([char, counts]) => ({ char, rate: errorRate(counts), finger: strokeFor(char).finger }));

export interface CalendarDay {
  date: number;
  seconds: number;
  /** 0 : pas de séance, 4 : plus de 12 minutes. */
  step: number;
}

/** 12 semaines, du lundi au dimanche, jusqu'à aujourd'hui. */
export const calendar = (sessions: Session[], now: number): CalendarDay[] => {
  const today = startOfDay(now);
  const weekday = (new Date(today).getDay() + 6) % 7;
  const start = addDays(today, -weekday - 11 * 7);
  const perDay = new Map<number, number>();
  sessions.forEach((s) => {
    const day = startOfDay(s.date);
    perDay.set(day, (perDay.get(day) ?? 0) + s.seconds);
  });
  return Array.from({ length: 77 + weekday + 1 }, (_, i) => {
    const date = startOfDay(addDays(start, i));
    const seconds = perDay.get(date) ?? 0;
    const step = !seconds ? 0 : seconds < 180 ? 1 : seconds < 420 ? 2 : seconds < 720 ? 3 : 4;
    return { date, seconds, step };
  });
};

export const shuffle = <T>(list: T[]): T[] =>
  list
    .map((value) => ({ value, order: Math.random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ value }) => value);

/** Un exercice de 14 mots qui contiennent les touches à retravailler. */
export const buildDrill = (chars: string[], openLesson: number) => {
  const known = new Set([...knownKeys(openLesson), ...chars]);
  const bank = [
    ...new Set(LESSONS.filter((l) => l.kind !== "touches").flatMap((l) => l.text.split(" "))),
  ].filter((word) => /^\p{Ll}{3,}$/u.test(word) && [...word].every((c) => known.has(c)));
  const words: string[] = [];
  for (let i = 0; words.length < 14; i++) {
    const char = chars[i % chars.length];
    const found = shuffle(bank.filter((word) => word.includes(char) && !words.includes(word)))[0];
    words.push(found ?? `${char}${char} ${char}`);
  }
  return words.join(" ");
};

/** Séances inventées, pour montrer la page à quelqu'un qui n'a pas encore commencé. */
export const exampleSessions = (now: number): Session[] => {
  let seed = 42;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const hard: Record<string, number> = { p: 0.14, z: 0.12, w: 0.17, ç: 0.19, b: 0.1, y: 0.11, é: 0.08, x: 0.1 };
  const sessions: Session[] = [];
  for (let day = 76; day >= 0; day--) {
    if (day > 6 && random() < 0.42) continue;
    const perDay = 1 + Math.floor(random() * 3);
    for (let i = 0; i < perDay; i++) {
      const progress = 1 - day / 76;
      const lesson = LESSONS[Math.min(66, Math.floor(sessions.length * 0.58))];
      const keys: KeyCounts = {};
      for (const char of lesson.text) {
        const missed = random() < (hard[char] ?? 0.025) * (1.35 - progress * 0.6);
        add(keys, char, missed ? [0, 1] : [1, 0]);
      }
      const [ok, bad] = Object.values(keys).reduce(([a, b], [c, d]) => [a + c, b + d], [0, 0]);
      sessions.push({
        date: startOfDay(addDays(now, -day)) + i * 60_000,
        lesson: lesson.index,
        speed: Math.round(9 + progress * 17 + random() * 5),
        accuracy: Math.floor((100 * ok) / (ok + bad)),
        seconds: Math.round(70 + random() * 190),
        keys,
        game: isGame(lesson.kind) && lesson.kind !== "course",
      });
    }
  }
  return sessions;
};
