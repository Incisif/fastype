import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Page from "../../components/parcours/Page";
import SheetScreen from "../../components/parcours/SheetScreen";
import TextLesson from "../../components/parcours/TextLesson";
import { COURSE, LESSONS, TEST_TEXT } from "../../features/parcours/lessons";
import {
  chapterForLevel, getProgress, saveProgress, TypingResult, withStart,
} from "../../features/parcours/progress";

const CLIFFS = 4;

const Advice = ({ result }: { result: TypingResult }) => {
  const navigate = useNavigate();
  const main = useRef<HTMLButtonElement>(null);
  const chapter = chapterForLevel(result);
  const lesson = LESSONS.findIndex((l) => l.chapter === chapter) + 1;

  useEffect(() => {
    const timer = setTimeout(() => main.current?.focus({ preventScroll: true }), 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <SheetScreen chapter={chapter} className="result">
      <h1>Commence au chapitre {chapter + 1}</h1>
      <p className="tip" role="status">
        « {COURSE[chapter].name} ». Tu tapes à {result.speed} mots par minute avec {result.accuracy} %
        de précision. Les leçons d'avant restent ouvertes si tu veux les refaire.
      </p>
      <div className="cta">
        <button type="button" className="go" ref={main} onClick={() => navigate(`/parcours/${lesson}`)}>
          Aller à la leçon {lesson}
        </button>
        <button type="button" className="quiet" onClick={() => navigate("/parcours")}>
          Voir le parcours
        </button>
      </div>
    </SheetScreen>
  );
};

/** Test de niveau : un court texte donne le chapitre de départ. */
const Level = () => {
  const navigate = useNavigate();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<TypingResult | null>(null);

  const end = (value: TypingResult) => {
    const first = LESSONS.findIndex((l) => l.chapter === chapterForLevel(value));
    saveProgress(withStart(getProgress(), first, Date.now()));
    setResult(value);
  };

  return (
    <Page>
      {result ? (
        <Advice result={result} />
      ) : (
        <TextLesson
          key={attempt}
          title="Trouver mon niveau"
          text={TEST_TEXT}
          chapter={CLIFFS}
          onEnd={end}
          onBack={() => navigate("/parcours")}
          onRestart={() => setAttempt(attempt + 1)}
        />
      )}
    </Page>
  );
};

export default Level;
