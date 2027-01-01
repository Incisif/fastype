import { CSSProperties, useEffect, useRef, useState } from "react";
import { gameStars } from "../../../features/parcours/progress";
import { skyOf } from "../../../features/parcours/scenery";
import { shuffle } from "../../../features/parcours/stats";
import Scene from "../Scene";
import { clamp, lerp, n1, smooth } from "./catArt";
import { createTally, GAME_INFO, GameProps, prefersStill } from "./gameInfo";
import GameInput from "./GameInput";
import GameScreen from "./GameScreen";
import {
  BASE, drawBeach, drawCastle, drawCrab, drawFlood, drawWave, PIECES, REST, SEA_COLORS, TOUCH,
} from "./waveArt";

/** Part du chemin que la vague gagne à chaque faute. */
const SURGE = 0.22;
const FLOOD_TIME = 1.5;
const END_TIME = 1.8;

/** Comment taper une lettre à accent sur un clavier français. */
const KEY_FOR: Record<string, string> = {
  é: "touche 2", è: "touche 7", ç: "touche 9", à: "touche 0", ù: "à droite du M",
  ê: "^ puis E", â: "^ puis A", î: "^ puis I", ô: "^ puis O", û: "^ puis U",
  ë: "¨ puis E", ï: "¨ puis I",
};
const plain = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

const mistakeNote = (char: string) => {
  if (!KEY_FOR[char]) return "Raté, la vague avance\u00a0!";
  // Un téléphone n'a pas ces touches : on y garde le doigt sur la lettre.
  const touch = window.matchMedia?.("(pointer: coarse)").matches;
  if (touch) return `«\u00a0${char}\u00a0»\u00a0: garde le doigt sur ${plain(char).toUpperCase()}.`;
  return `«\u00a0${char}\u00a0»\u00a0: ${KEY_FOR[char]}. La vague avance\u00a0!`;
};

/** Temps donné pour un mot, en secondes : un peu plus par accent, un peu moins à chaque vague. */
const timeFor = (word: string, turn: number, goal: number) => {
  const accents = [...word].filter((char) => plain(char) !== char).length;
  return (2.1 + word.length * 0.62 + accents * 0.6) * 0.985 ** turn * (15 / goal);
};

/** Des mots au hasard, un par morceau du château, des plus courts aux plus longs. */
const pickWords = (text: string) =>
  shuffle(text.split(" ")).slice(0, PIECES.length).sort((a, b) => a.length - b.length);

/**
 * Un contre-la-montre par mot : la vague est le chrono. Chaque mot sauvé ajoute
 * un morceau au château du crabe. Comme pour le chat, la scène est redessinée
 * 60 fois par seconde sans React, qui ne s'occupe que du mot et des messages.
 */
const WaveGame = ({ lesson, onEnd, onBack }: GameProps) => {
  const [words] = useState(() => pickWords(lesson.text));
  const [typed, setTyped] = useState({ word: 0, at: 0, missed: false });
  const [paused, setPaused] = useState(false);
  const [note, setNote] = useState({ text: "La vague attend ta première lettre.", bad: false });
  const [gone, setGone] = useState(false);
  const [over, setOver] = useState("");
  const shore = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const sandLayer = useRef<SVGGElement>(null);
  const castleLayer = useRef<SVGGElement>(null);
  const crabLayer = useRef<SVGGElement>(null);
  const seaLayer = useRef<SVGGElement>(null);
  const pausedRef = useRef(false);
  const press = useRef<(char: string) => void>(() => {});
  const end = useRef(onEnd);
  end.current = onEnd;
  const { scene } = GAME_INFO.vague;

  useEffect(() => {
    const still = prefersStill();
    const tally = createTally();
    // La partie. near : chemin fait par la vague, de 0 (au loin) à 1 (sur le mot).
    let state: "waiting" | "wave" | "flood" | "over" = "waiting";
    let word = 0, at = 0, missed = false, saved = 0, near = 0, pace = 1;
    let played = 0, clock = 0, since = 0;
    // Le château et le crabe.
    let built = 0, drop = 1, washed = false, fear = 0, joy = 0;
    // L'eau, et la scène : 440 de haut, plus ou moins large selon l'écran.
    let front = REST, high = 5, width = 900, size = "";
    let last = performance.now();
    let frame = 0;

    const refresh = () => setTyped({ word, at, missed });

    const fit = () => {
      const { clientWidth = 0, clientHeight = 0 } = shore.current ?? {};
      if (size === `${clientWidth}x${clientHeight}`) return;
      size = `${clientWidth}x${clientHeight}`;
      if (clientHeight) width = Math.round(Math.max(460, (440 * clientWidth) / clientHeight));
      svg.current?.setAttribute("viewBox", `0 0 ${width} 440`);
      if (sandLayer.current) sandLayer.current.innerHTML = drawBeach(width);
    };

    const nextWord = () => {
      at = 0;
      missed = false;
      near = 0;
      setGone(false);
      if (word + 1 === words.length) {
        state = "over";
        since = 0;
        setOver(saved ? "La mer se retire\u00a0!" : "Tout est parti…");
        return;
      }
      word++;
      state = "wave";
      refresh();
    };

    press.current = (char) => {
      if (state === "flood" || state === "over") return;
      if (state === "waiting") {
        state = "wave";
        setNote({ text: "", bad: false });
      }
      const expected = words[word][at];
      if (char !== expected) {
        // Une seule punition par lettre, même si on insiste.
        if (missed) return;
        missed = true;
        tally.miss(expected);
        near = Math.min(1, near + SURGE);
        setNote({ text: mistakeNote(expected), bad: true });
        return refresh();
      }
      if (!missed) tally.hit(char);
      missed = false;
      at++;
      if (at < words[word].length) return refresh();
      // Mot fini en avance : la vague suivante arrive plus vite.
      if (near < 0.5) pace = Math.max(0.45, pace * 0.9);
      saved++;
      built++;
      drop = 0;
      joy = 1;
      setNote({ text: "", bad: false });
      nextWord();
    };

    const moveWave = (dt: number) => {
      if (state === "wave") {
        played += dt;
        near += dt / (timeFor(words[word], word, lesson.goal) * pace);
        if (near >= 1) {
          state = "flood";
          since = 0;
          washed = false;
          pace = Math.min(1, pace * 1.2);
          setNote({ text: `Emporté\u00a0! ${built ? "Une tour en moins." : "Au mot suivant."}`, bad: true });
        }
      }
      if (state === "flood") {
        // La vague passe sur le mot, abîme le château, puis se retire.
        const k = since / FLOOD_TIME;
        const back = smooth((k - 0.5) / 0.5);
        front = lerp(TOUCH, 452, k < 0.38 ? smooth(k / 0.38) : 1 - back) - (TOUCH - REST) * back;
        high = lerp(92, 10, smooth(k / 0.45));
        if (k > 0.2) setGone(true);
        if (k > 0.38 && !washed) {
          washed = true;
          built = Math.max(0, built - 1);
          drop = 1;
        }
        if (k >= 1) nextWord();
        return;
      }
      // D'abord la mer se retire un peu, puis la vague grossit et arrive.
      const back = Math.sin(clamp(near / 0.3) * Math.PI) * 12;
      const fast = Math.min(1, dt * 10);
      front += (REST - back + (TOUCH - REST) * clamp((near - 0.2) / 0.8) ** 1.5 - front) * fast;
      high += (5 + 92 * clamp((near - 0.12) / 0.88) ** 1.35 - high) * fast;
    };

    const draw = (dt: number) => {
      const danger = state === "flood" ? 1 : state === "wave" ? smooth((near - 0.55) / 0.35) : 0;
      fear += (danger - fear) * Math.min(1, dt * 8);
      joy = state === "over" && saved ? 1 : Math.max(0, joy - dt * 1.5);
      drop = Math.min(1, drop + dt / 0.45);
      const big = width >= 860;
      const scale = big ? 1.25 : 0.83;
      const x = width * (big ? 0.815 : 0.77);
      if (seaLayer.current) {
        seaLayer.current.innerHTML =
          (state === "flood" ? drawFlood(width, front, high) : "") + drawWave(width, front, high, still ? 0 : clock * 1.6);
      }
      // Le sable commence sous l'eau, jusqu'à la hauteur du mot.
      sandLayer.current?.setAttribute("transform", `translate(0 ${n1(Math.max(0, Math.min(front, TOUCH) - 156))})`);
      if (castleLayer.current) {
        castleLayer.current.setAttribute("transform", `translate(${n1(x)} ${BASE}) scale(${scale})`);
        castleLayer.current.innerHTML = drawCastle(built, still ? 1 : drop);
      }
      if (crabLayer.current) {
        crabLayer.current.setAttribute(
          "transform", `translate(${n1(x - 128 * scale)} ${BASE + 2}) scale(${scale * 1.1})`
        );
        crabLayer.current.innerHTML = drawCrab({ fear: fear * (1 - joy), joy, t: still ? 0 : clock, look: 0.4 + 0.6 * fear });
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = now;
      fit();
      if (!pausedRef.current || state === "over") {
        clock += dt;
        since += dt;
        moveWave(dt);
        draw(dt);
      }
      if (state === "over" && since > END_TIME) {
        const count = words.length;
        return end.current({
          ...tally.result(played),
          game: { stars: gameStars(saved, count), hit: saved, count, unit: "mots sauvés", castle: built },
        });
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [words, lesson]);

  const { word, at, missed } = typed;
  const current = words[word];
  const look = (i: number) => (i < at ? "ok" : i > at ? "" : missed ? "here wrong" : "here");
  return (
    <GameScreen lesson={lesson} live={`${word + 1} / ${words.length}`} paused={paused && !over} onBack={onBack}>
      <div className="surf">
        <div className="shore" ref={shore} style={skyOf(scene)}>
          <Scene chapter={scene} />
          <svg ref={svg} viewBox="0 0 900 440" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
            <g dangerouslySetInnerHTML={{ __html: SEA_COLORS }} />
            <g ref={sandLayer} />
            <g ref={castleLayer} />
            <g ref={crabLayer} />
            <g ref={seaLayer} />
          </svg>
          <div
            className={`word ${gone ? "gone" : ""}`}
            style={{ "--letters": Math.max(8, current.length) } as CSSProperties}
          >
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

export default WaveGame;
