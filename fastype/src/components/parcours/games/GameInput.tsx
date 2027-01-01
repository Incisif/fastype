import { useEffect, useRef } from "react";
import { readChars } from "../../../hooks/useLessonTyping";
import HiddenInput from "../HiddenInput";

interface Props {
  onChar: (char: string) => void;
  onPause: (paused: boolean) => void;
  /** Le jeu fait taper des phrases : les espaces comptent. */
  spaces?: boolean;
}

/** Champ de frappe d'un jeu. Un clic sur la zone du jeu (son parent) lui rend le focus. */
const GameInput = ({ onChar, onPause, spaces = false }: Props) => {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const input = ref.current;
    const area = input?.parentElement;
    const focus = () => input?.focus({ preventScroll: true });
    focus();
    area?.addEventListener("click", focus);
    return () => area?.removeEventListener("click", focus);
  }, []);

  const flush = (input: HTMLInputElement) =>
    readChars(input).filter((char) => spaces || char !== " ").forEach(onChar);

  return (
    <HiddenInput
      ref={ref}
      aria-label="Zone de frappe du jeu"
      onInput={(event) => {
        if (!(event.nativeEvent as InputEvent).isComposing) flush(event.currentTarget);
      }}
      onCompositionEnd={(event) => flush(event.currentTarget)}
      onKeyDown={(event) => event.key === "Escape" && event.currentTarget.blur()}
      onFocus={() => onPause(false)}
      onBlur={() => onPause(true)}
    />
  );
};

export default GameInput;
