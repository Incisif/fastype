export const dateText = (
  time: number,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }
) => new Date(time).toLocaleDateString("fr-FR", options);

export const longDate = (time: number) =>
  dateText(time, { weekday: "long", day: "numeric", month: "long" });

export const practiceTime = (seconds: number) => {
  if (seconds < 60) return `${Math.round(seconds)} s`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, "0")}`;
};

export const percent = (rate: number) => {
  const value = rate * 100;
  return `${value < 10 ? value.toFixed(1).replace(".", ",") : Math.round(value)} %`;
};

/** Longueur d'une barre d'erreur. Elle est pleine à 20 %, ou au pire taux de la liste s'il est plus haut. */
export const barSize = (rate: number, worst: number) => `${(rate / Math.max(0.2, worst)) * 100}%`;

export const plural = (count: number, word: string) => `${count} ${word}${count > 1 ? "s" : ""}`;
