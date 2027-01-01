import { GameKind, Lesson } from "../../../features/parcours/lessons";
import { getProgress, KeyCounts, LessonResult } from "../../../features/parcours/progress";
import { shuffle } from "../../../features/parcours/stats";

/** Le décor est propre à chaque jeu, quel que soit le chapitre. */
export const GAME_INFO: Record<GameKind, { title: string; rule: string; scene: number }> = {
  ballons: { title: "Montgolfières", rule: "Tape le mot d'un ballon avant qu'il ne s'envole.", scene: 1 },
  etoiles: { title: "Étoiles filantes", rule: "Tape chaque touche avant que son étoile ne touche le sol.", scene: 7 },
  memoire: { title: "Mémoire", rule: "Regarde le mot, il disparaît, puis tape-le.", scene: 0 },
  course: { title: "La course", rule: "Tape le texte pour pédaler. Arrive avant le lièvre !", scene: 2 },
  chat: { title: "À pas de chat", rule: "Chaque mot réveille un pigeon. Une faute fait foncer le chat !", scene: 6 },
  vague: { title: "Avant la vague", rule: "Tape chaque mot avant la vague. Une faute la fait avancer d'un coup !", scene: 4 },
  pont: { title: "Le pont de bois", rule: "Chaque mot pose une planche devant le hérisson. Une faute en casse une !", scene: 3 },
  fenetres: { title: "Les fenêtres du soir", rule: "Chaque mot allume une fenêtre avant la nuit. Une faute en éteint une !", scene: 5 },
  ricochets: { title: "Les ricochets", rule: "Finis chaque mot avant que la pierre ne touche l'eau. Tu as trois pierres.", scene: 7 },
};

export interface GameProps {
  lesson: Lesson;
  onEnd: (result: LessonResult) => void;
  onBack: () => void;
}

export const prefersStill = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

/** Vitesse de départ d'un jeu : celle des 5 derniers textes, au moins l'objectif du chapitre. */
export const startingSpeed = (goal: number) => {
  const last = getProgress().sessions.filter((s) => !s.game && s.accuracy >= 80).slice(-5);
  const mean = last.reduce((sum, s) => sum + s.speed, 0) / (last.length || 1);
  return Math.min(90, Math.max(goal, 0.9 * mean));
};

/**
 * Vitesse de départ des montgolfières. Elle reste sous ta vitesse habituelle, car il faut
 * aussi lire et choisir, et proche de l'objectif du chapitre : les premières leçons répètent
 * deux touches et donnent une vitesse trop flatteuse.
 */
export const balloonSpeed = (goal: number) =>
  Math.max(goal, Math.min(2.5 * goal, 0.8 * startingSpeed(goal)));

/** Mélange la liste et la répète jusqu'à la longueur voulue, sans doublon de suite. */
export const repeatShuffled = (list: string[], length: number) => {
  const out: string[] = [];
  while (out.length < length) {
    const next = shuffle(list);
    if (next.length > 1 && next[0] === out[out.length - 1]) next.push(next.shift() as string);
    out.push(...next);
  }
  return out.slice(0, length);
};

/** Compte les frappes justes et ratées d'un jeu. */
export const createTally = () => {
  const keys: KeyCounts = {};
  let ok = 0;
  let bad = 0;
  return {
    hit(char: string) {
      (keys[char] ??= [0, 0])[0]++;
      ok++;
    },
    miss(char: string | undefined) {
      if (char) (keys[char] ??= [0, 0])[1]++;
      bad++;
    },
    result: (seconds: number) => ({
      keys,
      seconds,
      accuracy: ok + bad ? Math.floor((100 * ok) / (ok + bad)) : 0,
      speed: Math.round((12 * ok) / Math.max(0.5, seconds)),
    }),
  };
};

/** Durée d'une partie de « À pas de chat », en secondes. */
export const CAT_TIME = 40;
const RECORD_KEY = "fastype-record-chat";

/** Garde le meilleur score dans ce navigateur et le renvoie. */
export const recordWith = (score: number) => {
  try {
    const best = Math.max(score, Number(localStorage.getItem(RECORD_KEY)) || 0);
    localStorage.setItem(RECORD_KEY, String(best));
    return best;
  } catch {
    return score;
  }
};

/** Nombre de mots à taper pour tenir la vitesse visée par le chapitre. */
export const pigeonGoal = (words: string[], goal: number) =>
  Math.round((goal * 5 * (CAT_TIME / 60) * words.length) / words.join("").length);

/** Découpe un texte en phrases, signe de fin compris. */
export const phrasesOf = (text: string) => (text.match(/[^.!?]+[.!?]/g) ?? [text]).map((phrase) => phrase.trim());
