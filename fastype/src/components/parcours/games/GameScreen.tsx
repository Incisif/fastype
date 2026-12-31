import { ReactNode } from "react";
import { isGame, Lesson } from "../../../features/parcours/lessons";
import LessonHead from "../LessonHead";
import SheetScreen from "../SheetScreen";
import { GAME_INFO } from "./gameInfo";

interface Props {
  lesson: Lesson;
  live: string;
  paused: boolean;
  onBack: () => void;
  children: ReactNode;
}

const GameScreen = ({ lesson, live, paused, onBack, children }: Props) => {
  if (!isGame(lesson.kind)) return null;
  const { title, rule } = GAME_INFO[lesson.kind];
  return (
    <SheetScreen chapter={lesson.chapter} className="game">
      <LessonHead title={`Leçon ${lesson.index + 1}. ${title}`} onBack={onBack}>
        {live}
      </LessonHead>
      <p className="rule">{paused ? "En pause. Clique sur le jeu pour reprendre." : rule}</p>
      {children}
    </SheetScreen>
  );
};

export default GameScreen;
