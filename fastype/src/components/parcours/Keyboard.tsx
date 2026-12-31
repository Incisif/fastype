import { CSSProperties } from "react";
import { guideFor, ROWS, strokeFor } from "../../features/parcours/keyboardMap";

const CAPS: Record<string, string> = {
  "maj-g": "⇧", "maj-d": "⇧", ";": ". ;", ",": "? ,", ":": "/ :", ù: "% ù", "^": "¨ ^",
};
const capOf = (key: string, row: number, i: number) => {
  if (CAPS[key]) return CAPS[key];
  if (row === 0 && i < 10) return `${(i + 1) % 10} ${key}`;
  return key.length === 1 ? key.toUpperCase() : key;
};
const isWide = (key: string) => key !== "Espace" && (key.length > 1 || "⌫↵⇪".includes(key));

export interface KeyPaint {
  style?: CSSProperties;
  className?: string;
}

interface Props {
  /** Caractère à taper : sa touche s'allume. */
  char?: string;
  deadDone?: boolean;
  /** Touches déjà apprises : les autres sont estompées. */
  known?: string;
  /** Pour la page des progrès : colore chaque touche. */
  paint?: (key: string) => KeyPaint;
  onKeyHover?: (key: string) => void;
  label?: string;
}

const Keyboard = ({ char, deadDone, known, paint, onKeyHover, label }: Props) => {
  const lit = char === undefined ? [] : guideFor(char, deadDone).keys;
  const learnt = known === undefined ? null : new Set([...known].map((c) => strokeFor(c).key));
  if (learnt && [...(known ?? "")].some((c) => strokeFor(c).dead)) learnt.add("^");

  return (
    <div
      className={`kb ${paint ? "heat" : ""}`}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      {ROWS.map((row, r) => (
        <div key={r}>
          {row.map((key, i) => {
            const painted = paint?.(key);
            const classes = [
              key === "Espace" && "long",
              isWide(key) && "wide",
              learnt && !learnt.has(key) && !isWide(key) && "later",
              lit.includes(key) && "on",
              painted?.className,
            ];
            return (
              <span
                key={i}
                data-k={key}
                className={classes.filter(Boolean).join(" ")}
                onPointerEnter={onKeyHover && (() => onKeyHover(key))}
              >
                <span style={painted?.style}>{capOf(key, r, i)}</span>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export default Keyboard;
