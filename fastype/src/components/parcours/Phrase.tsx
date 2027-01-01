import { useEffect, useRef } from "react";
import { TypingState } from "../../hooks/useLessonTyping";

interface Props {
  text: string;
  state: TypingState;
  onClick: () => void;
}

const HEADER_HEIGHT = 70;
// Au-delà, le texte défile dans une fenêtre pour que le clavier reste visible.
const WINDOWED_FROM = 330;

const Phrase = ({ text, state, onClick }: Props) => {
  const box = useRef<HTMLDivElement>(null);
  const current = useRef<HTMLSpanElement>(null);
  const { at, missed } = state;

  // Sur mobile, le clavier cache le bas de l'écran : on garde la lettre visible.
  useEffect(() => {
    if (!at || !current.current) return;
    // La ligne en cours reste la deuxième de la fenêtre.
    if (box.current) box.current.scrollTop = current.current.offsetTop - 1.1 * current.current.offsetHeight;
    const { top, bottom } = current.current.getBoundingClientRect();
    const height = window.visualViewport?.height ?? window.innerHeight;
    if (bottom > height - 10 || top < HEADER_HEIGHT) current.current.scrollIntoView?.({ block: "center" });
  }, [at]);

  const classFor = (i: number) => {
    // Un espace garde la même largeur avant, pendant et après la frappe : sinon les mots changent de ligne.
    const base = text[i] === " " ? "c space" : "c";
    if (i < at) return `${base} ${missed.has(i) ? "fixed" : "done"}`;
    if (i > at) return base;
    return `${base} now ${missed.has(i) ? "wrong" : ""}`;
  };

  // Un mot et l'espace qui le suit restent sur la même ligne.
  const words = text.match(/[^ ]+ ?| /g) ?? [];
  let index = 0;
  return (
    <div
      ref={box}
      className={`phrase ${text.length > 110 ? "long" : ""} ${text.length > WINDOWED_FROM ? "windowed" : ""}`}
      aria-hidden="true"
      onClick={onClick}
    >
      {words.map((word, w) => (
        <span key={w} className="w">
          {[...word].map((char) => {
            const i = index++;
            return (
              <span key={i} ref={i === at ? current : undefined} className={classFor(i)}>
                {char}
              </span>
            );
          })}
        </span>
      ))}
    </div>
  );
};

export default Phrase;
