import { useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import BounceGame from "../../components/parcours/games/BounceGame";
import BridgeGame from "../../components/parcours/games/BridgeGame";
import CatGame from "../../components/parcours/games/CatGame";
import FlyingGame from "../../components/parcours/games/FlyingGame";
import MemoryGame from "../../components/parcours/games/MemoryGame";
import RaceGame from "../../components/parcours/games/RaceGame";
import WaveGame from "../../components/parcours/games/WaveGame";
import WindowsGame from "../../components/parcours/games/WindowsGame";
import LessonResultScreen from "../../components/parcours/LessonResultScreen";
import Page from "../../components/parcours/Page";
import TextLesson from "../../components/parcours/TextLesson";
import { knownKeys, Lesson as LessonData, LESSONS } from "../../features/parcours/lessons";
import {
  getProgress, isOpen, LessonResult, saveProgress, withResult,
} from "../../features/parcours/progress";
import { NoticeState } from "../../hooks/useRedirectNotice";

const GAMES = {
  ballons: FlyingGame,
  etoiles: FlyingGame,
  memoire: MemoryGame,
  course: RaceGame,
  chat: CatGame,
  vague: WaveGame,
  pont: BridgeGame,
  fenetres: WindowsGame,
  ricochets: BounceGame,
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

const closedNotice = (lesson: LessonData | undefined, open: number): NoticeState => ({
  notice: lesson
    ? `La leçon ${lesson.index + 1} est encore verrouillée. Termine d'abord la leçon ${open + 1}.`
    : `Cette leçon n'existe pas. Le parcours en compte ${LESSONS.length}.`,
});

/** Adresse : /parcours/12 pour la leçon 12. */
const Lesson = () => {
  const { number } = useParams();
  const lesson: LessonData | undefined = LESSONS[Number(number) - 1];
  const progress = getProgress();
  if (!lesson || !isOpen(progress, lesson.index)) {
    return <Navigate to="/parcours" replace state={closedNotice(lesson, progress.open)} />;
  }
  return (
    <Page>
      <LessonRunner key={lesson.index} lesson={lesson} />
    </Page>
  );
};

export default Lesson;
