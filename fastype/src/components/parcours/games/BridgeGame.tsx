import { CSSProperties, useEffect, useRef, useState } from "react";
import { skyOf } from "../../../features/parcours/scenery";
import { shuffle } from "../../../features/parcours/stats";
import Scene from "../Scene";
import {
  DECK, drawBank, drawCamp, drawHedgehog, drawPine, drawPlank, drawPost, drawRiver, drawRope, drawSplash,
  drawWaterline, SPAN, WATER,
} from "./bridgeArt";
import { clamp, lerp, n1 } from "./catArt";
import { createTally, GAME_INFO, GameProps, prefersStill, repeatShuffled } from "./gameInfo";
import GameInput from "./GameInput";
import GameScreen from "./GameScreen";

const PLANKS = 14;
/** Le troisième plongeon arrête la partie. */
const FALLS = 3;
/** Secondes par planche, au début puis à la fin, pour un objectif de 14 mots par minute. */
const SLOW = 7;
const FAST = 5.2;
/** Avance, en planches, à partir de laquelle il presse le pas : au début, puis à la fin. */
const CALM = 1.8;
const TENSE = 1.2;
/** Temps qu'il passe à vaciller au bord, puis à remonter sur le pont. */
const WOBBLE = 2;
const SWIM = 2;
const END_TIME = 2.2;

/** Des mots courts aux plus longs, puis d'autres pour remplacer les planches cassées. */
const pickWords = (text: string) => {
  const words = text.split(" ");
  return [
    ...shuffle(words).slice(0, PLANKS).sort((a, b) => a.length - b.length),
    ...repeatShuffled(words, 300),
  ];
};

/**
 * Le hérisson avance sans regarder : chaque mot pose une planche devant lui.
 * Comme pour le chat, la scène est redessinée 60 fois par seconde sans React,
 * qui ne s'occupe que du mot et des messages.
 */
const BridgeGame = ({ lesson, onEnd, onBack }: GameProps) => {
  const [words] = useState(() => pickWords(lesson.text));
  const [typed, setTyped] = useState({ word: 0, at: 0, missed: false, planks: 0 });
  const [paused, setPaused] = useState(false);
  const [note, setNote] = useState({ text: "Il attend ta première lettre.", bad: false });
  const [over, setOver] = useState("");
  const river = useRef<HTMLDivElement>(null);
  const far = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const backLayer = useRef<SVGGElement>(null);
  const bridgeLayer = useRef<SVGGElement>(null);
  const walkerLayer = useRef<SVGGElement>(null);
  const frontLayer = useRef<SVGGElement>(null);
  const pausedRef = useRef(false);
  const press = useRef<(char: string) => void>(() => {});
  const end = useRef(onEnd);
  end.current = onEnd;
  const { scene } = GAME_INFO.pont;

  useEffect(() => {
    const still = prefersStill();
    const tally = createTally();
    // La partie. planks : une valeur par planche posée, de 0 (elle tombe du ciel) à 1 (en place).
    let state: "waiting" | "walking" | "edge" | "swimming" | "over" = "waiting";
    let word = 0, at = 0, missed = false, falls = 0;
    let planks: number[] = [];
    let broken: { index: number; age: number }[] = [];
    // Le hérisson : sa place, en planches depuis la rive.
    let x = -1.3, walk = 0, wobble = 0, joy = 0;
    let played = 0, clock = 0, since = 0;
    // La scène : 440 de haut, plus ou moins large selon l'écran.
    let width = 900, size = "", spare = 0, camera: number | null = null;
    let last = performance.now();
    let frame = 0;

    const say = (text: string, bad = false) => setNote({ text, bad });
    const refresh = () => setTyped({ word, at, missed, planks: planks.length });
    const go = (next: typeof state) => {
      state = next;
      since = 0;
    };

    const fit = () => {
      const { clientWidth = 0, clientHeight = 0 } = river.current ?? {};
      if (size === `${clientWidth}x${clientHeight}`) return;
      size = `${clientWidth}x${clientHeight}`;
      if (clientHeight) width = Math.round(Math.max(460, (440 * clientWidth) / clientHeight));
      svg.current?.setAttribute("viewBox", `0 0 ${width} 440`);
      if (!far.current) return;
      // Le paysage est plus large que la scène : il couvre tout le ciel et glisse doucement.
      const wide = Math.max(width * 1.12, 1300);
      spare = (100 * (wide - width)) / wide;
      far.current.style.width = `${n1((100 * wide) / width)}%`;
      far.current.style.top = `${n1((345 - 0.595 * 0.45 * wide) / 4.4)}%`;
    };

    press.current = (char) => {
      if (state === "over" || planks.length === PLANKS) return;
      if (state === "waiting") {
        go("walking");
        say("");
      }
      const expected = words[word][at];
      if (char !== expected) {
        // Une seule punition par lettre, même si on insiste.
        if (missed) return;
        missed = true;
        tally.miss(expected);
        // Une planche ne casse jamais sous ses pattes.
        if (planks.length - 1 > x + 0.15) {
          planks.pop();
          broken.push({ index: planks.length, age: 0 });
          say("Crac\u00a0! La planche tombe à l'eau.", true);
        } else {
          say("Attention, il est tout au bord\u00a0!", true);
        }
        return refresh();
      }
      if (!missed) tally.hit(char);
      missed = false;
      at++;
      if (at === words[word].length) {
        word++;
        at = 0;
        planks.push(0);
        if (state === "edge") {
          go("walking");
          joy = 0.6;
          say("Ouf, juste à temps\u00a0!");
        } else {
          say("");
        }
        if (planks.length === PLANKS) setOver("Le pont est fini\u00a0!");
      }
      refresh();
    };

    const moveHedgehog = (dt: number) => {
      const done = planks.length === PLANKS;
      if (state !== "waiting" && state !== "over") played += dt;
      if (state === "walking") {
        const way = clamp(x / PLANKS);
        const base = lesson.goal / 14 / lerp(SLOW, FAST, way);
        const hurry = 1 + 3 * Math.max(0, planks.length - x - lerp(CALM, TENSE, way));
        const limit = done ? PLANKS + 1.15 : planks.length - 0.2;
        const step = Math.min((done ? Math.max(1.1, base * 4) : base * hurry) * dt, Math.max(0, limit - x));
        x += step;
        walk += step * 15;
        if (x < limit - 0.001) return;
        if (done) {
          go("over");
          say("Il est arrivé au camp\u00a0!");
          setOver("Traversée réussie\u00a0!");
        } else {
          go("edge");
          say("Vite, une planche\u00a0!", true);
        }
      } else if (state === "edge" && since > WOBBLE) {
        go("swimming");
        falls++;
        say(["", "Plouf\u00a0! Premier plongeon.", "Plouf\u00a0! Deuxième plongeon.", "Troisième plongeon\u00a0!"][falls], true);
      } else if (state === "swimming" && since > SWIM) {
        if (falls === FALLS) {
          go("over");
          setOver("Il rentre se sécher");
        } else {
          go("walking");
          x = Math.max(-1, Math.min(x, planks.length) - 1.5);
          say("Il remonte, un peu mouillé.");
        }
      }
    };

    const draw = (dt: number) => {
      const t = still ? 0 : clock;
      const lost = state === "over" && falls === FALLS;
      // La caméra suit sans à-coup.
      const aim = x * SPAN - width * 0.3;
      camera = camera === null ? aim : camera + (aim - camera) * Math.min(1, dt * 3);
      const cam = camera;
      const place = (index: number) => index * SPAN - cam;
      const start = place(0), finish = place(PLANKS);
      if (far.current) {
        far.current.style.transform = `translateX(${(-spare * clamp((x + 1.3) / (PLANKS + 2.5))).toFixed(3)}%)`;
      }
      if (backLayer.current) {
        backLayer.current.innerHTML = drawRiver(cam, width, t)
          + (start > -60 ? drawPine(start - 190, 190) + drawPine(start - 262, 150) + drawBank(start, -1) : "")
          + (finish < width + 80
            ? drawPine(finish + 385, 150) + drawPine(finish + 440, 120) + drawCamp(finish + 170, t) + drawBank(finish, 1)
            : "");
      }

      planks = planks.map((k) => Math.min(1, k + dt / 0.38));
      let posts = start > -20 ? drawPost(start - 3) : "", deck = "";
      planks.forEach((k, i) => {
        const left = place(i);
        if (left < -SPAN || left > width + SPAN) return;
        const landed = k >= 0.65;
        const high = still ? 0 : landed ? -6 * Math.sin(((k - 0.65) / 0.35) * Math.PI) : -120 * (1 - (k / 0.65) ** 2);
        if (landed) posts += drawPost(left + SPAN - 3) + drawRope(left - 3);
        deck += drawPlank(left, DECK + high, landed ? 0 : -8 * (1 - k / 0.65));
      });
      if (bridgeLayer.current) bridgeLayer.current.innerHTML = posts + deck;

      broken.forEach((drop) => (drop.age += dt));
      broken = broken.filter((drop) => drop.age < 1.3);
      const front = broken.map(({ index, age }) => {
        const y = DECK + 330 * age ** 2;
        return y < WATER + 12
          ? drawPlank(place(index), y, 46 * age, true)
          : drawSplash(place(index) + SPAN / 2, clamp((age - 0.42) / 0.85));
      });
      if (state === "swimming" && since > 0.38 && since < 1.3) {
        front.push(drawSplash(place(x + 0.35), clamp((since - 0.38) / 0.9)));
      }
      if (frontLayer.current) frontLayer.current.innerHTML = front.join("");

      joy = state === "over" && !lost ? 1 : Math.max(0, joy - dt);
      wobble += ((state === "edge" ? 1 : 0) - wobble) * Math.min(1, dt * 9);
      let left = place(x), y = DECK - 2, turn = wobble * (9 + Math.sin(t * 13) * 7);
      const wet = state === "swimming" || lost;
      if (wet) {
        // Il bascule, puis il flotte.
        const time = lost ? SWIM + since : since;
        const k = clamp(time / 0.42);
        left = place(x + 0.42 * k);
        y = k < 1
          ? DECK - 2 - 46 * Math.sin((k * Math.PI) / 2) * (1 - k) + (WATER + 16 - DECK) * k * k
          : WATER + 16 + Math.sin(t * 5) * 3;
        turn = k < 1 ? 60 * k : Math.sin(t * 4) * 6 - 4;
      }
      if (walkerLayer.current) {
        const pose = wet ? { wobble: 1, t, swim: 1 } : { walk, wobble: state === "edge" ? 1 : 0, joy, t };
        walkerLayer.current.innerHTML =
          `<g transform="translate(${n1(left)} ${n1(y)}) rotate(${n1(turn)}) scale(1.12)">${drawHedgehog(pose)}</g>`
          + (wet && y > WATER ? drawWaterline(left) : "");
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = now;
      fit();
      if (!pausedRef.current || state === "over") {
        clock += dt;
        since += dt;
        moveHedgehog(dt);
        draw(dt);
      }
      if (state === "over" && since > END_TIME) {
        return end.current({
          ...tally.result(played),
          game: { stars: FALLS - falls, hit: planks.length, count: PLANKS, unit: "planches posées", falls },
        });
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [words, lesson]);

  const { word, at, missed, planks } = typed;
  const current = words[word];
  const look = (i: number) => (i < at ? "ok" : i > at ? "" : missed ? "here wrong" : "here");
  return (
    <GameScreen lesson={lesson} live={`${planks} / ${PLANKS}`} paused={paused && !over} onBack={onBack}>
      <div className="surf">
        <div className="crossing" ref={river} style={skyOf(scene)}>
          <div className="far" ref={far}>
            <Scene chapter={scene} />
          </div>
          <svg ref={svg} viewBox="0 0 900 440" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
            <g ref={backLayer} />
            <g ref={bridgeLayer} />
            <g ref={walkerLayer} />
            <g ref={frontLayer} />
          </svg>
          <div className="sign" style={{ "--letters": Math.max(8, current.length) } as CSSProperties}>
            {over ? (
              <b>{over}</b>
            ) : (
              [...current].map((char, i) => (
                <span key={i} className={`${look(i)} ${/[mw]/.test(char) ? "large" : ""}`}>{char}</span>
              ))
            )}
          </div>
        </div>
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

export default BridgeGame;
