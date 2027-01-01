import { CSSProperties, ReactNode, useEffect } from "react";
import { isGame, Lesson } from "../../../features/parcours/lessons";
import { useVisibleHeight } from "../../../hooks/useVisibleHeight";
import LessonHead from "../LessonHead";
import { GAME_INFO } from "./gameInfo";

interface Props {
  lesson: Lesson;
  live: string;
  paused: boolean;
  onBack: () => void;
  children: ReactNode;
}

const GameScreen = ({ lesson, live, paused, onBack, children }: Props) => {
  // Clavier du téléphone ouvert : le jeu se resserre dans la partie encore visible.
  const visible = useVisibleHeight();
  const tight = visible !== null;

  useEffect(() => {
    if (tight) window.scrollTo(0, 0);
  }, [tight]);

  if (!isGame(lesson.kind)) return null;
  const { title, rule } = GAME_INFO[lesson.kind];
  const head = (
    <>
      <small>Leçon {lesson.index + 1}</small> {title}
    </>
  );
  return (
    <section
      className={`lesson game ${tight ? "tight" : ""}`}
      style={tight ? ({ "--visible": `${visible}px` } as CSSProperties) : undefined}
    >
      <div className="wrap">
        <LessonHead title={head} onBack={onBack}>
          {live}
        </LessonHead>
        <p className="rule">{paused ? "En pause. Clique sur le jeu pour reprendre." : rule}</p>
        {children}
      </div>
    </section>
  );
};

export default GameScreen;
