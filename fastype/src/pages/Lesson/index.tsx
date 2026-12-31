import { useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import FlyingGame from "../../components/parcours/games/FlyingGame";
import MemoryGame from "../../components/parcours/games/MemoryGame";
import RaceGame from "../../components/parcours/games/RaceGame";
import LessonResultScreen from "../../components/parcours/LessonResultScreen";
import Page from "../../components/parcours/Page";
import TextLesson from "../../components/parcours/TextLesson";
import { knownKeys, Lesson as LessonData, LESSONS } from "../../features/parcours/lessons";
import {
  getProgress, isOpen, LessonResult, saveProgress, withResult,
} from "../../features/parcours/progress";

const GAMES = {
  ballons: FlyingGame,
  etoiles: FlyingGame,
  memoire: MemoryGame,
  course: RaceGame,
};

const LessonRunner = ({ lesson }: { lesson: LessonData }) => {
  const navigate = useNavigate();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<LessonResult | null>(null);

  const leave = () => navigate("/parcours");
  const restart = () => {
    setResult(null);
    setAttempt(attempt + 1);
  };
  const end = (value: LessonResult) => {
    saveProgress(withResult(getProgress(), lesson.index, value, Date.now()));
    setResult(value);
  };

  if (result) {
    return (
      <LessonResultScreen
        index={lesson.index}
        result={result}
        onRestart={restart}
        onNext={() => navigate(`/parcours/${lesson.index + 2}`)}
        onLeave={leave}
      />
    );
  }
  if (lesson.kind === "touches" || lesson.kind === "mots" || lesson.kind === "phrase") {
    return (
      <TextLesson
        key={attempt}
        title={`Leçon ${lesson.index + 1}. ${lesson.name}`}
        text={lesson.text}
        chapter={lesson.chapter}
        known={knownKeys(lesson.index)}
        onEnd={end}
        onBack={leave}
        onRestart={restart}
      />
    );
  }
  const Game = GAMES[lesson.kind];
  return <Game key={attempt} lesson={lesson} onEnd={end} onBack={leave} />;
};

/** Adresse : /parcours/12 pour la leçon 12. */
const Lesson = () => {
  const { number } = useParams();
  const lesson = LESSONS[Number(number) - 1];
  if (!lesson || !isOpen(getProgress(), lesson.index)) return <Navigate to="/parcours" replace />;
  return (
    <Page>
      <LessonRunner key={lesson.index} lesson={lesson} />
    </Page>
  );
};

export default Lesson;
