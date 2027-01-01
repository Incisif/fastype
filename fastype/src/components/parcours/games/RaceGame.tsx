import { useEffect, useRef, useState } from "react";
import { useLessonTyping } from "../../../hooks/useLessonTyping";
import HiddenInput from "../HiddenInput";
import Phrase from "../Phrase";
import { Bike, Hare } from "../Racers";
import Scene from "../Scene";
import { Horizon } from "./art";
import { GAME_INFO, GameProps } from "./gameInfo";
import GameScreen from "./GameScreen";

/** Largeur d'un coureur, plus la ligne d'arrivée. */
const RACER_WIDTH = 104;

const RaceGame = ({ lesson, onEnd, onBack }: GameProps) => {
  const { text, goal } = lesson;
  // Le lièvre roule à la vitesse visée du chapitre.
  const hareTime = (text.length * 12) / goal;
  const { state, over, focused, focus, inputProps } = useLessonTyping(text, (result) =>
    onEnd({ ...result, race: { won: result.seconds <= hareTime } })
  );
  const track = useRef<HTMLDivElement>(null);
  const [length, setLength] = useState(0);
  const [hare, setHare] = useState(0);
  const { at, startedAt } = state;
  const me = at / text.length;

  useEffect(focus, [focus]);

  useEffect(() => {
    const measure = () => setLength(Math.max(0, (track.current?.clientWidth ?? 0) - RACER_WIDTH));
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // Il part à la première frappe.
  useEffect(() => {
    if (!startedAt || over || !focused) return;
    let frame = 0;
    const tick = () => {
      const progress = Math.min(1, (performance.now() - startedAt) / 1000 / hareTime);
      setHare(progress);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [startedAt, over, focused, hareTime]);

  const live = !startedAt ? "" : me >= hare ? "Tu es devant" : "Le lièvre est devant";
  const turn = { "--turn": `${at * 40}deg` } as React.CSSProperties;

  return (
    <GameScreen lesson={lesson} live={live} paused={!focused && !over} onBack={onBack}>
      <div className="track" ref={track} onClick={focus}>
        {/* Le paysage sert sur téléphone, l'horizon sur grand écran. Un seul est affiché et chargé. */}
        <Scene chapter={GAME_INFO.course.scene} lazy />
        <Horizon />
        <i className="flag" />
        <div className="racer hare" style={{ transform: `translateX(${hare * length}px)` }}>
          <Hare />
        </div>
        <div className="racer me" style={{ transform: `translateX(${me * length}px)`, ...turn }}>
          <Bike />
        </div>
      </div>
      <Phrase text={text} state={state} onClick={focus} />
      <HiddenInput {...inputProps} aria-label={`Zone de frappe. Texte à recopier : ${text}`} />
    </GameScreen>
  );
};

export default RaceGame;
