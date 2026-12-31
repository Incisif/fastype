import { ReactNode, useEffect, useState } from "react";
import { FINGER_NAMES, guideFor, labelFor } from "../../features/parcours/keyboardMap";
import { TypingResult } from "../../features/parcours/progress";
import { useLessonTyping } from "../../hooks/useLessonTyping";
import Hand from "./Hand";
import HiddenInput from "./HiddenInput";
import Keyboard from "./Keyboard";
import LessonHead from "./LessonHead";
import Phrase from "./Phrase";
import SheetScreen from "./SheetScreen";

interface Props {
  title: string;
  text: string;
  chapter: number;
  known?: string;
  onEnd: (result: TypingResult) => void;
  onBack: () => void;
  onRestart: () => void;
  /** Boutons en plus, sous le clavier. */
  tools?: ReactNode;
}

const TextLesson = ({ title, text, chapter, known, onEnd, onBack, onRestart, tools }: Props) => {
  const { state, over, focused, focus, inputProps } = useLessonTyping(text, onEnd);
  const [showHands, setShowHands] = useState(true);
  const { at, speed, dead, missed } = state;

  useEffect(focus, [focus]);

  const char = text[Math.min(at, text.length - 1)];
  const { finger, helper } = guideFor(char, dead);

  return (
    <SheetScreen chapter={chapter}>
      <LessonHead title={title} onBack={onBack}>
        {speed !== null && `${speed} mots/min`}
      </LessonHead>
      <div className="bar">
        <i style={{ width: `${(100 * at) / text.length}%` }} />
      </div>
      <Phrase text={text} state={state} onClick={focus} />
      <HiddenInput {...inputProps} aria-label={`Zone de frappe. Texte à recopier : ${text}`} />
      <div className={`hands ${showHands ? "" : "off"}`}>
        <Hand finger={finger} helper={helper} />
        {focused || over ? (
          <b>{labelFor(char)}</b>
        ) : (
          <b>
            <button type="button" className="resume" onClick={focus}>
              Clique ici pour reprendre
            </button>
          </b>
        )}
        <Hand right finger={finger} helper={helper} />
      </div>
      <Keyboard char={over ? undefined : char} deadDone={dead} known={known} />
      <div className="tools">
        <button
          type="button"
          onClick={() => {
            setShowHands(!showHands);
            focus();
          }}
        >
          {showHands ? "Masquer les mains" : "Afficher les mains"}
        </button>
        <button type="button" onClick={onRestart}>
          Recommencer
        </button>
        {tools}
      </div>
      <p className="sr" role="status">
        {missed.has(at) && "Erreur. "}
        {labelFor(char)}, {FINGER_NAMES[finger]}
      </p>
    </SheetScreen>
  );
};

export default TextLesson;
