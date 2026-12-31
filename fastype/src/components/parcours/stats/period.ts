import { addDays, average, startOfDay } from "../../../features/parcours/stats";
import { Session } from "../../../features/parcours/progress";
import { plural } from "./format";

export const ALL = 0;
export const PERIODS = [
  { days: 7, label: "7 jours" },
  { days: 30, label: "30 jours" },
  { days: ALL, label: "Tout" },
];

/** Les séances de la période choisie, et celles d'une période aussi longue juste avant. */
export const splitByPeriod = <T extends Session>(all: T[], days: number, now: number) => {
  if (days === ALL) return { sessions: all, before: [] as T[] };
  const from = startOfDay(addDays(now, 1 - days));
  const beforeStart = startOfDay(addDays(from, -days));
  return {
    sessions: all.filter((s) => s.date >= from),
    before: all.filter((s) => s.date >= beforeStart && s.date < from),
  };
};

export const compare = (
  now: number,
  before: Session[],
  value: "speed" | "accuracy",
  unit: string,
  days: number
) => {
  if (days === ALL) return "depuis le début";
  if (!before.length) return "pas encore de comparaison";
  const gap = now - average(before, value);
  const reference = `par rapport aux ${days} jours d'avant`;
  if (!gap) return `stable ${reference}`;
  return `${gap > 0 ? "+" : "−"}${unit === "point" ? plural(Math.abs(gap), unit) : `${Math.abs(gap)} ${unit}`} ${reference}`;
};
