import { CompositionEvent, FormEvent, KeyboardEvent, useCallback, useRef, useState } from "react";
import { KeyCounts, TypingResult } from "../features/parcours/progress";

export interface TypingState {
  /** Position de la lettre à taper. */
  at: number;
  /** Positions ratées au moins une fois. */
  missed: ReadonlySet<number>;
  /** L'accent (^ ou ¨) vient d'être tapé. */
  dead: boolean;
  /** Heure de la première frappe, 0 avant. */
  startedAt: number;
  /** Vitesse en direct, après deux secondes. */
  speed: number | null;
}

const START: TypingState = { at: 0, missed: new Set(), dead: false, startedAt: 0, speed: null };

/** Lit les caractères d'un champ invisible, puis le vide. Les accents composés arrivent entiers. */
export const readChars = (input: HTMLInputElement) => {
  const chars = [...input.value.normalize("NFC")].map((c) => (c === "’" ? "'" : c));
  input.value = "";
  return chars;
};

/**
 * Moteur de frappe des leçons.
 * Une mauvaise touche ne fait pas avancer : on cherche la bonne.
 * La précision compte les lettres justes du premier coup.
 */
export const useLessonTyping = (text: string, onEnd: (result: TypingResult) => void) => {
  const inputRef = useRef<HTMLInputElement>(null);
  // La référence est toujours à jour, même si deux touches arrivent avant le rendu suivant.
  const live = useRef(START);
  const keys = useRef<KeyCounts>({});
  const [state, setState] = useState(START);
  const [focused, setFocused] = useState(false);
  const pausedAt = useRef(0);
  const over = state.at >= text.length;

  const update = (next: TypingState) => {
    live.current = next;
    setState(next);
  };

  const press = (char: string) => {
    const { at, missed, startedAt } = live.current;
    if (at >= text.length) return;
    const expected = text[at];
    const now = performance.now();
    const next = { ...live.current, dead: false, startedAt: startedAt || now };
    const firstTry = !missed.has(at);
    const [ok, bad] = keys.current[expected] ?? [0, 0];

    if (char !== expected) {
      if (firstTry) {
        keys.current[expected] = [ok, bad + 1];
        next.missed = new Set(missed).add(at);
      }
      update(next);
      return;
    }

    if (firstTry) keys.current[expected] = [ok + 1, bad];
    next.at = at + 1;
    const elapsed = (now - next.startedAt) / 1000;
    if (elapsed > 2) next.speed = Math.round((12 * next.at) / elapsed);
    update(next);
    if (next.at === text.length) {
      const seconds = Math.max(0.5, (now - next.startedAt) / 1000);
      onEnd({
        seconds,
        accuracy: Math.floor((100 * (text.length - missed.size)) / text.length),
        speed: Math.round((12 * text.length) / seconds),
        keys: keys.current,
      });
    }
  };

  const focus = useCallback(() => inputRef.current?.focus({ preventScroll: true }), []);

  const inputProps = {
    ref: inputRef,
    onInput: (event: FormEvent<HTMLInputElement>) => {
      if (!(event.nativeEvent as InputEvent).isComposing) readChars(event.currentTarget).forEach(press);
    },
    onCompositionEnd: (event: CompositionEvent<HTMLInputElement>) =>
      readChars(event.currentTarget).forEach(press),
    onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "Dead") update({ ...live.current, dead: true });
      if (event.key === "Escape") event.currentTarget.blur();
    },
    // Quand on quitte la page, le chronomètre s'arrête.
    onFocus: () => {
      const { startedAt } = live.current;
      if (pausedAt.current && startedAt) {
        update({ ...live.current, startedAt: startedAt + performance.now() - pausedAt.current });
      }
      pausedAt.current = 0;
      setFocused(true);
    },
    onBlur: () => {
      pausedAt.current = performance.now();
      setFocused(false);
    },
  };

  return { state, over, focused, focus, inputProps };
};
