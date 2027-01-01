import { ReactNode, useEffect, useRef, useState } from "react";
import { GameKind } from "../../../features/parcours/lessons";
import { gameStars } from "../../../features/parcours/progress";
import { skyOf } from "../../../features/parcours/scenery";
import Scene from "../Scene";
import { Balloon, Comet } from "./art";
import {
  balloonSpeed, createTally, GAME_INFO, GameProps, prefersStill, repeatShuffled, startingSpeed,
} from "./gameInfo";
import GameInput from "./GameInput";
import GameScreen from "./GameScreen";

const TARGET_WIDTH = 116;
const LANE_WIDTH = 130;
/** Durée, en ms, pendant laquelle une erreur reste signalée. */
const MISS_TIME = 300;

interface Target {
  id: number;
  word: string;
  lane: number;
  left: number;
  /** Lettres déjà tapées. */
  typed: number;
  /** 0 : vient d'apparaître, 1 : perdu. */
  progress: number;
  caught: boolean;
  element: HTMLDivElement | null;
}

/** Ce qui change entre les ballons et les étoiles. */
interface Rules {
  words: string[];
  atOnce: number;
  unit: string;
  /** Accélération après une cible attrapée tôt, et vitesse maximale. */
  faster: number;
  maxPace: number;
  /** Durée du trajet, en secondes. */
  duration: (word: string) => number;
  /** Hauteur dans le ciel, en pixels depuis le haut. */
  height: (progress: number, field: number) => number;
  draw: (id: number) => ReactNode;
}

const rulesFor = ({ kind, text, goal }: GameProps["lesson"]): Rules => {
  if (kind === "etoiles") {
    const speed = startingSpeed(goal);
    return {
      words: repeatShuffled(text.split(" "), 36),
      atOnce: 4,
      unit: "étoiles",
      faster: 1.03,
      maxPace: 1.4,
      duration: () => Math.max(2.4, 1.4 + (4 * 12) / speed),
      height: (progress, field) => -70 + progress * (field - 40),
      draw: () => <Comet />,
    };
  }
  const speed = balloonSpeed(goal);
  const atOnce = speed < 15 ? 3 : 4;
  return {
    words: repeatShuffled(text.split(" "), 20),
    atOnce,
    unit: "ballons",
    faster: 1.02,
    maxPace: 1.2,
    // Le temps de taper tous les mots visibles à ta vitesse.
    duration: (word) => Math.min(20, Math.max(3.5, 1.5 + (atOnce * (word.length + 0.5) * 12) / speed)),
    // Au départ, le haut du mot affleure déjà sous la nacelle.
    height: (progress, field) => field - 116 - progress * (field + 34),
    draw: (id) => <Balloon id={id} />,
  };
};

/**
 * Des mots qui bougent. Le premier visé reste visé jusqu'au bout.
 * Les positions sont écrites directement dans la page, 60 fois par seconde :
 * React ne redessine que quand une cible apparaît, change ou disparaît.
 */
const FlyingGame = ({ lesson, onEnd, onBack }: GameProps) => {
  const [rules] = useState(() => rulesFor(lesson));
  const [targets, setTargets] = useState<Target[]>([]);
  const [hits, setHits] = useState(0);
  const [paused, setPaused] = useState(false);
  const [missed, setMissed] = useState(false);
  const { scene } = GAME_INFO[lesson.kind as GameKind];
  const field = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const press = useRef<(char: string) => void>(() => {});
  const end = useRef(onEnd);
  end.current = onEnd;

  useEffect(() => {
    const { words, duration, height, unit, faster, maxPace } = rules;
    const still = prefersStill();
    const tally = createTally();
    const timers: number[] = [];
    let all: Target[] = [];
    let aimed: Target | null = null;
    let launched = 0;
    let hit = 0;
    let lost = 0;
    let pace = 1;
    let seconds = 0;
    let last = performance.now();
    let frame = 0;

    const flying = () => all.filter((target) => !target.caught);
    const refresh = () => setTargets([...all]);
    const laneCount = () => Math.max(3, Math.floor((field.current?.clientWidth ?? 0) / LANE_WIDTH));
    // Jamais plus de cibles que de colonnes : sur téléphone, elles se cacheraient.
    const atOnce = Math.min(rules.atOnce, laneCount());
    const fieldHeight = () => field.current?.clientHeight ?? 0;

    const launch = (progress: number) => {
      const width = field.current?.clientWidth ?? 0;
      const lanes = laneCount();
      const free = Array.from({ length: lanes }, (_, i) => i).filter(
        (lane) => !flying().some((target) => target.lane === lane)
      );
      const lane = free[Math.floor(Math.random() * free.length)] ?? 0;
      all.push({
        id: launched,
        word: words[launched],
        lane,
        left: (lane * width) / lanes + (width / lanes - TARGET_WIDTH) / 2,
        typed: 0,
        progress,
        caught: false,
        element: null,
      });
      launched++;
    };

    const finish = () => {
      cancelAnimationFrame(frame);
      const count = words.length;
      end.current({ ...tally.result(seconds), game: { stars: gameStars(hit, count), hit, count, unit } });
    };

    const remove = (target: Target, caught: boolean) => {
      if (aimed === target) aimed = null;
      if (caught) {
        hit++;
        setHits(hit);
        // Attrapé tôt : on a de l'avance, le jeu accélère.
        if (target.progress < 0.5) pace = Math.min(maxPace, pace * faster);
        target.caught = true;
        timers.push(
          window.setTimeout(() => {
            all = all.filter((other) => other !== target);
            refresh();
          }, still ? 0 : 260)
        );
      } else {
        lost++;
        pace = Math.max(0.7, pace * 0.8);
        tally.miss(target.word[target.typed]);
        all = all.filter((other) => other !== target);
      }
      if (hit + lost === words.length) return finish();
      while (flying().length < atOnce && launched < words.length) launch(still ? 0.45 : 0);
      refresh();
    };

    press.current = (char) => {
      if (hit + lost === words.length) return;
      const nearest = flying().sort((a, b) => b.progress - a.progress);
      aimed ??= nearest.find((target) => target.word[0] === char) ?? null;
      if (!aimed || aimed.word[aimed.typed] !== char) {
        const target = aimed ?? nearest[0];
        tally.miss(target?.word[target.typed]);
        setMissed(true);
        return;
      }
      tally.hit(char);
      aimed.typed++;
      if (aimed.typed === aimed.word.length) remove(aimed, true);
      else refresh();
    };

    const tick = (now: number) => {
      const elapsed = Math.max(0, (now - last) / 1000);
      last = now;
      if (!pausedRef.current) {
        seconds += Math.min(1, elapsed);
        if (!still) {
          const step = Math.min(0.05, elapsed) * pace;
          flying().forEach((target) => {
            target.progress += step / duration(target.word);
            if (target.element) {
              target.element.style.transform = `translateY(${height(target.progress, fieldHeight())}px)`;
            }
          });
          flying().filter((target) => target.progress >= 1).forEach((target) => remove(target, false));
        }
      }
      if (hit + lost < words.length) frame = requestAnimationFrame(tick);
    };

    // Plusieurs cibles sont déjà en vol au départ, à des hauteurs différentes.
    for (let i = 0; i < Math.min(atOnce, words.length); i++) {
      launch(still ? 0.45 : ((atOnce - 1 - i) / atOnce) * 0.5 + 0.06);
    }
    setHits(0);
    refresh();
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      timers.forEach(clearTimeout);
    };
  }, [rules]);

  useEffect(() => {
    if (!missed) return;
    const id = setTimeout(() => setMissed(false), MISS_TIME);
    return () => clearTimeout(id);
  }, [missed]);

  const place = (target: Target) => (element: HTMLDivElement | null) => {
    target.element = element;
    if (element && field.current) {
      element.style.transform = `translateY(${rules.height(target.progress, field.current.clientHeight)}px)`;
    }
  };

  return (
    <GameScreen lesson={lesson} live={`${hits} / ${rules.words.length}`} paused={paused} onBack={onBack}>
      <div
        ref={field}
        className={`field ${lesson.kind} ${targets.some((t) => t.typed && !t.caught) ? "aiming" : ""} ${missed ? "oops" : ""}`}
        style={skyOf(scene)}
      >
        <Scene chapter={scene} />
        {targets.map((target) => (
          <div
            key={target.id}
            ref={place(target)}
            className={`flying ${target.typed ? "aim" : ""} ${target.caught ? "caught" : ""}`}
            style={{ left: target.left }}
          >
            {rules.draw(target.id)}
            <span>
              <u>{target.word.slice(0, target.typed)}</u>
              {target.typed > 0 && <b>{target.word[target.typed]}</b>}
              {target.word.slice(target.typed && target.typed + 1)}
            </span>
          </div>
        ))}
        <GameInput
          onChar={(char) => press.current(char)}
          onPause={(value) => {
            pausedRef.current = value;
            setPaused(value);
          }}
        />
      </div>
    </GameScreen>
  );
};

export default FlyingGame;
