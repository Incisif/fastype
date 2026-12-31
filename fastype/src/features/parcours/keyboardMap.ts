// Clavier AZERTY : quelle touche, quel doigt, pour chaque caractère.
export const ROWS: string[][] = [
  ["&", "é", '"', "'", "(", "-", "è", "_", "ç", "à", ")", "=", "⌫"],
  ["Tab", ..."azertyuiop", "^", "$"],
  ["⇪", ..."qsdfghjklm", "ù", "*", "↵"],
  ["maj-g", "<", ..."wxcvbn", ",", ";", ":", "!", "maj-d"],
  ["Ctrl", "Alt", "Espace", "Alt Gr", "Ctrl"],
];

// 0 à 4 : auriculaire à pouce gauches ; 5 à 9 : pouce à auriculaire droits.
export const FINGER_NAMES = [
  "auriculaire gauche", "annulaire gauche", "majeur gauche", "index gauche", "pouce gauche",
  "pouce droit", "index droit", "majeur droit", "annulaire droit", "auriculaire droit",
];
const LEFT_PINKY = 0;
const RIGHT_THUMB = 5;
const RIGHT_PINKY = 9;

const FINGERS = [
  [0, 0, 1, 2, 3, 3, 6, 7, 8, 9, 9, 9],
  [0, 1, 2, 3, 3, 6, 6, 7, 8, 9, 9, 9],
  [0, 1, 2, 3, 3, 6, 6, 7, 8, 9, 9, 9],
  [0, 0, 1, 2, 3, 3, 6, 6, 7, 8, 9],
];

export const fingerOf: Record<string, number> = { Espace: RIGHT_THUMB };
FINGERS.forEach((fingers, r) => {
  const keys = r === 0 ? ROWS[r] : ROWS[r].slice(1);
  fingers.forEach((finger, i) => (fingerOf[keys[i]] = finger));
});

const SHIFTED: Record<string, string> = { ".": ";", "?": ",", "/": ":", "%": "ù", "+": "=" };
const ALT_GR: Record<string, string> = { "€": "e", "@": "à" };
const CIRCUMFLEX: Record<string, string> = { ê: "e", â: "a", î: "i", ô: "o", û: "u" };
const DIAERESIS: Record<string, string> = { ë: "e", ï: "i", ü: "u" };

export interface Stroke {
  key: string;
  /** Touche à garder enfoncée. */
  hold: "" | "Maj" | "Alt Gr";
  /** Accent à taper avant la lettre. */
  dead: "" | "^" | "¨";
  finger: number;
}

export const strokeFor = (char: string): Stroke => {
  const stroke = (key: string, hold: Stroke["hold"] = "", dead: Stroke["dead"] = ""): Stroke => ({
    key, hold, dead, finger: fingerOf[key],
  });
  if (char === " ") return stroke("Espace");
  if (/[0-9]/.test(char)) return stroke(ROWS[0][(Number(char) + 9) % 10], "Maj");
  if (SHIFTED[char]) return stroke(SHIFTED[char], "Maj");
  if (ALT_GR[char]) return stroke(ALT_GR[char], "Alt Gr");
  if (CIRCUMFLEX[char]) return stroke(CIRCUMFLEX[char], "", "^");
  if (DIAERESIS[char]) return stroke(DIAERESIS[char], "", "¨");
  if (/[A-Z]/.test(char)) return stroke(char.toLowerCase(), "Maj");
  return stroke(char);
};

export const keyName = (key: string) =>
  key.length === 1 && !/[éèçàù]/.test(key) ? key.toUpperCase() : key;

/** Ce qu'il faut faire pour taper ce caractère, par exemple « Maj + A ». */
export const labelFor = (char: string) => {
  const { key, hold, dead } = strokeFor(char);
  if (dead) return `${dead} puis ${keyName(key)}`;
  if (!hold) return keyName(key);
  return `${hold} + ${char}`;
};

export interface Guide {
  /** Touches à allumer. */
  keys: string[];
  /** Doigt qui tape. */
  finger: number;
  /** Doigt qui tient Maj ou Alt Gr. */
  helper: number | null;
}

/** deadDone : l'accent (^ ou ¨) vient d'être tapé, il reste la lettre. */
export const guideFor = (char: string, deadDone = false): Guide => {
  const { key, hold, dead, finger } = strokeFor(char);
  if (dead && !deadDone) {
    return dead === "¨"
      ? { keys: ["^", "maj-g"], finger: RIGHT_PINKY, helper: LEFT_PINKY }
      : { keys: ["^"], finger: RIGHT_PINKY, helper: null };
  }
  // On tient Maj avec la main qui ne tape pas.
  if (hold === "Maj") {
    return finger < RIGHT_THUMB
      ? { keys: [key, "maj-d"], finger, helper: RIGHT_PINKY }
      : { keys: [key, "maj-g"], finger, helper: LEFT_PINKY };
  }
  if (hold === "Alt Gr") return { keys: [key, "Alt Gr"], finger, helper: RIGHT_THUMB };
  return { keys: [key], finger, helper: null };
};
