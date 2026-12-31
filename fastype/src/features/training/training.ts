// Entraînement libre : les textes et les résultats sont dans l'API, liés au compte.
import { ApiError, apiFetch } from "../../api/client";
import { fingerOf, strokeFor } from "../parcours/keyboardMap";
import { Session, TypingResult } from "../parcours/progress";

export type LevelId = "easy" | "medium" | "hard";

export interface Level {
  id: LevelId;
  name: string;
  details: string;
  /** Décor, pris dans les chapitres du parcours. */
  chapter: number;
}

export const LEVELS: Level[] = [
  { id: "easy", name: "Débutant", details: "Des mots, sans accents ni majuscules", chapter: 1 },
  { id: "medium", name: "Intermédiaire", details: "Des phrases, avec la ponctuation", chapter: 4 },
  { id: "hard", name: "Expert", details: "Des textes longs, avec chiffres et symboles", chapter: 6 },
];

export const levelName = (id?: string) => LEVELS.find((level) => level.id === id)?.name;

export interface TrainingText {
  title: string;
  content: string;
  difficulty: string;
}

/** Un résultat, tel que l'API le garde. */
export interface TrainingSession {
  date: string;
  wpm: number;
  accuracy: number;
  timeInSecond: number;
  totalChars: number;
  correctChars: number;
  level?: string;
  textTitle?: string;
}

const isTypable = (char: string) => fingerOf[strokeFor(char).key] !== undefined;

const REPLACED: Record<string, string> = { œ: "oe", Œ: "Oe", æ: "ae", "«": '"', "»": '"', "“": '"', "”": '"', "’": "'", "–": "-", "—": "-", "…": "..." };

/** Remplace ce qu'un clavier AZERTY ne tape pas directement, comme œ ou É. */
export const cleanText = (text: string) =>
  [...text.normalize("NFC")]
    .map((char) => REPLACED[char] ?? char)
    .map((char) => (/\s/.test(char) ? " " : char))
    .map((char) => ([...char].every(isTypable) ? char : char.normalize("NFD")[0]))
    .filter((char) => [...char].every(isTypable))
    .join("")
    .replace(/ +/g, " ")
    .trim();

export const loadTexts = async (): Promise<TrainingText[]> => {
  const response = await apiFetch("/texte/getAllTexts");
  const texts: TrainingText[] = await response.json();
  return texts
    .map(({ title, content, difficulty }) => ({
      title: title.trim(),
      content: cleanText(content),
      difficulty: (difficulty ?? "").trim(),
    }))
    .filter(({ content }) => content);
};

export const textsOf = (texts: TrainingText[], level: LevelId) =>
  texts.filter(({ difficulty }) => difficulty === level);

/** Un texte au hasard, différent du précédent quand c'est possible. */
export const pickText = (texts: TrainingText[], previous?: TrainingText) => {
  const others = texts.filter((text) => text !== previous);
  const choices = others.length ? others : texts;
  return choices[Math.floor(Math.random() * choices.length)];
};

export const toTrainingSession = (
  text: TrainingText,
  result: TypingResult,
  date: Date
): TrainingSession => {
  const counts = Object.values(result.keys);
  const correctChars = counts.reduce((sum, [ok]) => sum + ok, 0);
  return {
    date: date.toISOString(),
    wpm: result.speed,
    accuracy: result.accuracy,
    timeInSecond: result.seconds,
    totalChars: correctChars + counts.reduce((sum, [, bad]) => sum + bad, 0),
    correctChars,
    level: text.difficulty,
    textTitle: text.title,
  };
};

export const saveTraining = (uid: string, sessionStats: TrainingSession) =>
  apiFetch(`/user/updateSessionStats/${encodeURIComponent(uid)}`, {
    method: "PUT",
    body: { sessionStats },
    authenticated: true,
  });

export const loadTrainings = async (uid: string): Promise<TrainingSession[]> => {
  try {
    const response = await apiFetch(`/user/getSessionStats/${encodeURIComponent(uid)}`, {
      authenticated: true,
    });
    return await response.json();
  } catch (error) {
    // L'API répond 404 tant qu'aucun texte n'a été terminé.
    if (error instanceof ApiError && error.status === 404) return [];
    throw error;
  }
};

/** Même forme que les séances du parcours, pour partager les calculs et les courbes. */
export const toSession = (training: TrainingSession): Session => ({
  date: new Date(training.date).getTime(),
  lesson: -1,
  speed: training.wpm,
  accuracy: training.accuracy,
  seconds: training.timeInSecond,
  keys: {},
  game: false,
});
