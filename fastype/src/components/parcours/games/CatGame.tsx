import { CSSProperties, useEffect, useRef, useState } from "react";
import { gameStars } from "../../../features/parcours/progress";
import { skyOf } from "../../../features/parcours/scenery";
import Scene from "../Scene";
import {
  clamp, drawCat, drawCrack, drawFeather, drawPigeon, drawRoof, lerp, n1, RIDGE, smooth,
} from "./catArt";
import {
  CAT_TIME as TIME, createTally, GAME_INFO, GameProps, pigeonGoal, prefersStill, recordWith, repeatShuffled,
} from "./gameInfo";
import GameInput from "./GameInput";
import GameScreen from "./GameScreen";

/** Temps perdu à chaque faute, en secondes. */
const COST = 2;
/** Le chat s'arrête après 5 mots de suite sans faute, 3 fois au plus : sinon la partie n'aurait pas de fin. */
const STREAK = 5;
const BREAKS = 3;
const BREAK_TIME = 2;
/** Part du temps après laquelle le chat est en place, prêt à bondir. */
const READY = 0.66;
const END_TIME = 2.9;
const PIGEON_GAP = 58;

interface Pigeon {
  wake: number;
  /** Moins de 1 : il arrive en volant. */
  land: number;
  seed: number;
}

const newPigeon = (land: number): Pigeon => ({ wake: 0, land, seed: Math.random() * 6 });

/**
 * Contre la montre : le chat est le chrono. Il approche des pigeons endormis,
 * et chaque mot tapé en réveille un. La scène est redessinée 60 fois par
 * seconde sans React, qui ne s'occupe que du mot et des messages.
 */
const CatGame = ({ lesson, onEnd, onBack }: GameProps) => {
  const [words] = useState(() => repeatShuffled(lesson.text.split(" "), 300));
  const [typed, setTyped] = useState({ word: 0, at: 0, missed: false });
  const [seconds, setSeconds] = useState(TIME);
  const [paused, setPaused] = useState(false);
  const [note, setNote] = useState({ text: "Le chat attend ta première lettre.", bad: false });
  const [over, setOver] = useState<"" | "Il bondit !" | "Raté !">("");
  const roofs = useRef<HTMLDivElement>(null);
  const dusk = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const roofLayer = useRef<SVGGElement>(null);
  const birdLayer = useRef<SVGGElement>(null);
  const catLayer = useRef<SVGGElement>(null);
  const frontLayer = useRef<SVGGElement>(null);
  const pausedRef = useRef(false);
  const press = useRef<(char: string) => void>(() => {});
  const end = useRef(onEnd);
  end.current = onEnd;
  const { scene } = GAME_INFO.chat;

  useEffect(() => {
    const still = prefersStill();
    const tally = createTally();
    // La partie.
    let word = 0, at = 0, missed = false, streak = 0, breaks = 0;
    let started = false, left = TIME, played = 0, clock = 0, wash = 0, noteLeft = 0;
    let overFor = 0, scattered = false, landed = false;
    // Le chat.
    let x: number | null = null, walk = 0, crouch = 0, washing = 0;
    let crack = 0, crackX = 0;
    // Les pigeons.
    const pigeons = Array.from({ length: window.innerWidth < 600 ? 4 : 6 }, () => newPigeon(1));
    let flying: { x: number; age: number; seed: number }[] = [];
    // La scène : 440 de haut, plus ou moins large selon l'écran.
    let width = 900, size = "";
    let last = performance.now();
    let frame = 0;

    const say = (text: string, bad = false, time = 0) => {
      setNote({ text, bad });
      noteLeft = time;
    };
    const pigeonX = (i: number) => width - 44 - (pigeons.length - 1 - i) * PIGEON_GAP;
    const refresh = () => setTyped({ word, at, missed });

    const fit = () => {
      const { clientWidth = 0, clientHeight = 0 } = roofs.current ?? {};
      if (size === `${clientWidth}x${clientHeight}`) return;
      size = `${clientWidth}x${clientHeight}`;
      if (clientHeight) width = Math.round(Math.max(600, (440 * clientWidth) / clientHeight));
      svg.current?.setAttribute("viewBox", `0 0 ${width} 440`);
      if (roofLayer.current) roofLayer.current.innerHTML = drawRoof(width);
    };

    press.current = (char) => {
      if (overFor) return;
      if (!started) {
        started = true;
        say("");
      }
      const expected = words[word][at];
      if (char !== expected) {
        // Une seule punition par lettre, même si on insiste.
        if (missed) return;
        missed = true;
        streak = 0;
        wash = 0;
        tally.miss(expected);
        left = Math.max(0, left - COST);
        crack = 1;
        crackX = (x ?? 0) + 45;
        say(`Une tuile craque\u00a0! ${COST} secondes en moins.`, true, 1.3);
        return refresh();
      }
      if (!missed) tally.hit(char);
      else streak = -1;
      missed = false;
      at++;
      if (at === words[word].length) {
        word++;
        at = 0;
        streak++;
        const i = Math.max(0, pigeons.findIndex((pigeon) => pigeon.land >= 1));
        flying.push({ x: pigeonX(i), age: 0, seed: Math.random() });
        pigeons[i] = newPigeon(-0.35);
        if (wash > 0 || breaks >= BREAKS) streak = Math.min(streak, 0);
        if (streak === STREAK) {
          streak = 0;
          breaks++;
          wash = BREAK_TIME;
          say("Sans faute ! Le chat fait sa toilette.", false, BREAK_TIME);
        }
      }
      refresh();
    };

    const finish = () => {
      const count = pigeonGoal(lesson.text.split(" "), lesson.goal);
      end.current({
        ...tally.result(played),
        game: { stars: gameStars(word, count), hit: word, count, unit: "pigeons sauvés", record: recordWith(word) },
      });
    };

    const passTime = (dt: number) => {
      clock += dt;
      if (overFor) overFor += dt;
      if (!started || overFor) return;
      played += dt;
      if (noteLeft > 0) {
        noteLeft -= dt;
        if (noteLeft <= 0) say("");
      }
      if (wash > 0) wash -= dt;
      else left -= dt;
      if (left <= 0) {
        left = 0;
        overFor = dt;
        say("");
        setOver("Il bondit !");
      }
      setSeconds(Math.ceil(left));
    };

    const moveCat = (dt: number) => {
      const spent = 1 - left / TIME;
      const goal = pigeonX(0) - 150;
      // Il avance par petits pas, puis se fige : c'est là que naît le suspense.
      const steps = Math.round(TIME / 2.6);
      const raw = Math.min(1, spent / READY) * steps;
      const aim = lerp(20, goal, Math.min(1, (Math.floor(raw) + smooth((raw % 1) / 0.62)) / steps));
      const next = x === null ? aim : x + (aim - x) * Math.min(1, dt * 11);
      walk += (next - (x ?? next)) * 0.16;
      x = next;
      washing += ((wash > 0 ? 1 : 0) - washing) * Math.min(1, dt * 9);
      const tense = smooth((spent - 0.42) / 0.24);
      // En place, il remue l'arrière-train par moments, puis sans arrêt à la fin.
      const soon = left < 3;
      const eager = !overFor && wash <= 0 && spent > READY && (soon || clock % 2.6 < 1.1);
      crouch += ((tense * 0.8 + (eager ? 0.2 : 0)) * (1 - washing) - crouch) * Math.min(1, dt * 5);

      let catX = x, lift = 0, leap = 0, tilt = 0, low = crouch;
      if (overFor) {
        const k = clamp(overFor / 0.75);
        catX = lerp(goal, pigeonX(2), smooth(k));
        leap = Math.sin(k * Math.PI);
        lift = -120 * leap;
        tilt = lerp(-22, 20, k) * leap;
        low = k < 1 ? 0 : 0.5 * clamp(1.6 - overFor);
        if (k > 0.3 && !scattered) {
          scattered = true;
          pigeons.forEach((pigeon, i) => {
            if (pigeon.land >= 0) flying.push({ x: pigeonX(i), age: -0.04 * i, seed: Math.random() });
            pigeon.land = -99;
          });
        }
        if (k === 1 && !landed) {
          landed = true;
          setOver("Raté !");
        }
      }
      const wiggle = eager && !still ? Math.sin(clock * (soon ? 24 : 17)) * (soon ? 1 : 0.6) : 0;
      if (catLayer.current) {
        catLayer.current.setAttribute(
          "transform", `translate(${n1(catX)} ${n1(RIDGE + lift)}) rotate(${n1(tilt)} 0 -40) scale(1.12)`
        );
        catLayer.current.innerHTML = drawCat({ walk, crouch: low, wash: washing, leap, t: still ? 0 : clock, wiggle });
      }
      if (dusk.current) dusk.current.style.opacity = (tense * 0.34).toFixed(2);
    };

    const movePigeons = (dt: number) => {
      const next = pigeons.findIndex((pigeon) => pigeon.land >= 1);
      const part = overFor ? 0 : at / words[word].length;
      const perched = pigeons.map((pigeon, i) => {
        if (pigeon.land < 1) pigeon.land = Math.min(1, pigeon.land + dt * 1.7);
        if (pigeon.land < 0) return "";
        // Celui du mot en cours ouvre l'œil peu à peu.
        pigeon.wake += ((i === next ? part : 0) - pigeon.wake) * Math.min(1, dt * 14);
        const high = 1 - smooth(pigeon.land);
        const drawing = pigeon.land < 1
          ? drawPigeon(1, clock, Math.sin(clock * 26))
          : drawPigeon(pigeon.wake, clock + pigeon.seed);
        return `<g transform="translate(${n1(pigeonX(i) + 120 * high)} ${n1(RIDGE - 190 * high)}) scale(1.05)">${drawing}</g>`;
      });
      flying.forEach((bird) => (bird.age += dt));
      flying = flying.filter((bird) => bird.age < 1.5);
      const gone = flying.map((bird) => {
        const a = Math.max(0, bird.age);
        return `<g transform="translate(${n1(bird.x + (70 + 190 * bird.seed) * a)} ${n1(RIDGE - 40 * a - 300 * a * a)}) rotate(${n1(8 * a)}) scale(-1.05 1.05)">${drawPigeon(1, clock, Math.sin(a * 30))}</g>`;
      });
      crack = Math.max(0, crack - dt * 0.85);
      if (crack) gone.push(drawCrack(crackX, 1 - crack, COST));
      if (overFor > 0.6) gone.push(drawFeather(pigeonX(2) + 66, clamp((overFor - 0.6) / 1.7)));
      if (birdLayer.current) birdLayer.current.innerHTML = perched.join("");
      if (frontLayer.current) frontLayer.current.innerHTML = gone.join("");
    };

    const tick = (now: number) => {
      const dt = Math.min(0.25, Math.max(0, (now - last) / 1000));
      last = now;
      fit();
      if (!pausedRef.current || overFor) {
        passTime(dt);
        moveCat(dt);
        movePigeons(dt);
      }
      if (overFor > END_TIME) return finish();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [words, lesson]);

  const { word, at, missed } = typed;
  const current = words[word];
  return (
    <GameScreen lesson={lesson} live={`${seconds} s`} paused={paused && !over} onBack={onBack}>
      <div className="rooftops">
        <div className="roofs" ref={roofs} style={skyOf(scene)}>
          <Scene chapter={scene} />
          <div className="dusk" ref={dusk} />
          <svg ref={svg} viewBox="0 0 900 440" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
            <g ref={birdLayer} />
            <g ref={catLayer} />
            <g ref={roofLayer} />
            <g ref={frontLayer} />
          </svg>
          <p className="saved">
            <b>{word}</b> {word > 1 ? "pigeons sauvés" : "pigeon sauvé"}
          </p>
        </div>
        <div className="target" style={{ "--letters": Math.max(8, current.length) } as CSSProperties}>
          {over ? (
            <b>{over}</b>
          ) : (
            [...current].map((char, i) => (
              <span key={i} className={i < at ? "ok" : i > at ? "" : missed ? "here wrong" : "here"}>
                {char}
              </span>
            ))
          )}
        </div>
        <p className="ahead">
          {!over && [words[word + 1], words[word + 2]].map((next, i) => <span key={i}>{next}</span>)}
        </p>
        <p className={`note ${note.bad ? "bad" : ""}`} role="status">{note.text}</p>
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

export default CatGame;
