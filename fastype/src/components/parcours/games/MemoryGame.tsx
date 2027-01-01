import { CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import { gameStars } from "../../../features/parcours/progress";
import { skyOf } from "../../../features/parcours/scenery";
import { shuffle } from "../../../features/parcours/stats";
import Scene from "../Scene";
import { createTally, GAME_INFO, GameProps } from "./gameInfo";
import GameInput from "./GameInput";
import GameScreen from "./GameScreen";

const { scene } = GAME_INFO.memoire;
const NEXT_WORD_DELAY = 420;
const readingTime = (word: string) => 650 + word.length * 190;

const MemoryGame = ({ lesson, onEnd, onBack }: GameProps) => {
  const [words] = useState(() => shuffle(lesson.text.split(" ")));
  const [index, setIndex] = useState(0);
  const [at, setAt] = useState(0);
  const [hidden, setHidden] = useState(false);
  /** Une erreur montre la lettre attendue. */
  const [revealed, setRevealed] = useState(false);
  const [message, setMessage] = useState("Retiens ce mot");
  const [paused, setPaused] = useState(false);

  // Valeurs lues par la frappe : à jour même entre deux rendus.
  const game = useRef({ at: 0, clean: true, hits: 0, done: false, startedAt: performance.now(), pausedAt: 0 });
  const tally = useRef(createTally());
  const timer = useRef(0);
  const word = words[index];

  const hide = useCallback(() => {
    setHidden(true);
    setMessage("À toi, de mémoire");
  }, []);

  // Le mot reste visible un court instant. En pause, il attend.
  useEffect(() => {
    if (hidden || paused) return;
    const id = setTimeout(hide, readingTime(word));
    return () => clearTimeout(id);
  }, [word, index, hidden, paused, hide]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const nextWord = () => {
    const state = game.current;
    if (index + 1 === words.length) {
      const seconds = (performance.now() - state.startedAt) / 1000;
      onEnd({
        ...tally.current.result(seconds),
        game: {
          stars: gameStars(state.hits, words.length),
          hit: state.hits,
          count: words.length,
          unit: "mots sans erreur",
        },
      });
      return;
    }
    game.current = { ...state, at: 0, clean: true, done: false };
    setIndex(index + 1);
    setAt(0);
    setHidden(false);
    setRevealed(false);
    setMessage("Retiens ce mot");
  };

  const press = (char: string) => {
    const state = game.current;
    if (state.done) return;
    if (!hidden) hide();
    const expected = word[state.at];
    if (char !== expected) {
      tally.current.miss(expected);
      state.clean = false;
      setRevealed(true);
      setMessage("Regarde encore");
      return;
    }
    tally.current.hit(char);
    state.at++;
    setAt(state.at);
    setRevealed(false);
    if (state.at < word.length) return;
    state.done = true;
    if (state.clean) state.hits++;
    setMessage(state.clean ? "Bravo !" : "Trouvé");
    timer.current = window.setTimeout(nextWord, NEXT_WORD_DELAY);
  };

  const pause = (value: boolean) => {
    const state = game.current;
    if (value) state.pausedAt = performance.now();
    else if (state.pausedAt) {
      state.startedAt += performance.now() - state.pausedAt;
      state.pausedAt = 0;
    }
    setPaused(value);
  };

  const letterClass = (i: number) => {
    if (i < at) return "ok";
    if (!hidden || i > at) return "";
    return revealed ? "here wrong" : "here";
  };

  return (
    <GameScreen lesson={lesson} live={`${index + 1} / ${words.length}`} paused={paused} onBack={onBack}>
      <div className={`memo ${hidden ? "hidden" : ""}`} style={skyOf(scene)}>
        <Scene chapter={scene} />
        <p className="step" role="status">{message}</p>
        <div className="word" style={{ "--letters": word.length } as CSSProperties}>
          {[...word].map((char, i) => (
            <span key={i} className={letterClass(i)}>
              {!hidden || i < at || (revealed && i === at) ? char : "•"}
            </span>
          ))}
        </div>
        <div className="timer">
          <i
            key={index}
            style={{
              animation: `drain ${readingTime(word)}ms linear both`,
              animationPlayState: paused ? "paused" : "running",
            }}
          />
        </div>
        <GameInput onChar={press} onPause={pause} />
      </div>
    </GameScreen>
  );
};

export default MemoryGame;
