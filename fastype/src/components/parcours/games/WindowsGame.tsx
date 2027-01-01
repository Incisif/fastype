import { useEffect, useRef, useState } from "react";
import { SCENES, skyOf, SMALL_SCENES } from "../../../features/parcours/scenery";
import { clamp, n1, smooth } from "./catArt";
import { createTally, GAME_INFO, GameProps, phrasesOf, prefersStill, repeatShuffled } from "./gameInfo";
import GameInput from "./GameInput";
import GameScreen from "./GameScreen";
import { drawFirefly, drawGlow, drawPane, drawSmoke, drawStreet, HOUSES, LOT, paneAt, PANES } from "./villageArt";

const ALL = HOUSES * PANES;
/** Le soleil laisse un peu plus de temps que l'objectif du chapitre. */
const EASE = 1.15;
const END_TIME = 3.4;
/** Le soleil de l'image, redessiné pour qu'il descende, et la ligne des montagnes qui le cache. */
const SUN = { x: 1656, y: 326, drop: 178 };
const SKYLINE = "M1000 0H2000V488L1800 427L1700 454L1600 421L1500 443L1400 444L1300 431L1000 490z";
const STARS = Array.from({ length: 34 }, (_, i) => [(i * 197) % 1400, 8 + ((i * 71) % 190), 1 + (i % 3) * 0.6]);

const starsFor = (lit: number) => (lit >= 20 ? 3 : lit >= 17 ? 2 : lit >= 13 ? 1 : 0);

/** Rang du mot en cours. Le « ! » et le « ? », précédés d'un espace, vont avec le mot d'avant. */
const wordAt = (typed: string) => Math.min(PANES, typed.replace(/ [!?]?$/, "").split(" ").length) - 1;

/**
 * Chaque mot allume une fenêtre, et le soleil qui se couche sert de chronomètre.
 * Comme pour le chat, la scène est redessinée 60 fois par seconde sans React,
 * qui ne s'occupe que de la phrase et des messages.
 */
const WindowsGame = ({ lesson, onEnd, onBack }: GameProps) => {
  const [phrases] = useState(() =>
    repeatShuffled(phrasesOf(lesson.text), HOUSES).sort((a, b) => a.length - b.length)
  );
  const [typed, setTyped] = useState({ phrase: 0, at: 0, missed: false, lit: 0 });
  const [paused, setPaused] = useState(false);
  const [note, setNote] = useState({ text: "Le soleil attend ta première lettre.", bad: false });
  const [over, setOver] = useState("");
  const evening = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const landscape = useRef<SVGGElement>(null);
  const sunDisc = useRef<SVGCircleElement>(null);
  const town = useRef<SVGGElement>(null);
  const shade = useRef<SVGRectElement>(null);
  const starLayer = useRef<SVGGElement>(null);
  const lights = useRef<SVGGElement>(null);
  const fly = useRef<SVGGElement>(null);
  const pausedRef = useRef(false);
  const press = useRef<(char: string) => void>(() => {});
  const end = useRef(onEnd);
  end.current = onEnd;
  const { scene } = GAME_INFO.fenetres;

  useEffect(() => {
    const still = prefersStill();
    const tally = createTally();
    const total = phrases.join("").length;
    // La partie. sun : de 0 (haut dans le ciel) à 1 (couché).
    let state: "waiting" | "playing" | "over" = "waiting";
    let phrase = 0, at = 0, missed = false, clean = true, done = 0, sun = 0;
    let won = false, warned = false, alert = false;
    const lit: boolean[] = Array(ALL).fill(false);
    let puffs: { index: number; age: number }[] = [];
    let played = 0, clock = 0, since = 0;
    // La scène : 440 de haut, plus ou moins large selon l'écran.
    let width = 900, size = "", camera: number | null = null;
    let low = 0, night = 0, joy = 0, fear = 0;
    let insect: { x: number; y: number } | null = null;
    let last = performance.now();
    let frame = 0;

    const say = (text: string, bad = false) => {
      alert = bad;
      setNote({ text, bad });
    };
    const score = () => lit.filter(Boolean).length;
    const refresh = () => setTyped({ phrase, at, missed, lit: score() });
    const stop = (success: boolean) => {
      state = "over";
      won = success;
      since = 0;
      say("");
      setOver(
        !won ? "La nuit est tombée" : score() === ALL ? "Tout est éclairé\u00a0!" : "Le village est éclairé\u00a0!"
      );
    };

    const fit = () => {
      const { clientWidth = 0, clientHeight = 0 } = evening.current ?? {};
      if (size === `${clientWidth}x${clientHeight}`) return;
      size = `${clientWidth}x${clientHeight}`;
      if (clientHeight) width = Math.round(Math.max(460, (440 * clientWidth) / clientHeight));
      svg.current?.setAttribute("viewBox", `0 0 ${width} 440`);
      // Le paysage est cadré pour que son soleil tombe à droite de la scène.
      const wide = Math.max(width * 1.1, 1080);
      const left = -Math.max(0, Math.min(wide - width, wide * 0.828 - width * 0.84));
      const top = Math.min(0, 176 - 0.362 * 0.45 * wide);
      landscape.current?.setAttribute("transform", `translate(${n1(left)} ${n1(top)}) scale(${wide / 2000})`);
    };
    if (town.current) town.current.innerHTML = drawStreet(-900, 1900);

    press.current = (key) => {
      const char = key === "\u00a0" ? " " : key;
      if (state === "over") return;
      if (state === "waiting") {
        if (char === " ") return;
        state = "playing";
        say("");
      }
      const text = phrases[phrase];
      const expected = text[at];
      if (char !== expected) {
        // Une seule punition par lettre, même si on insiste.
        if (missed) return;
        missed = true;
        clean = false;
        tally.miss(expected);
        const index = lit.lastIndexOf(true);
        if (index >= 0) {
          lit[index] = false;
          puffs.push({ index, age: 0 });
        }
        const space = expected === " " ? "Il fallait un espace. " : "";
        say(space + (index >= 0 ? "Une fenêtre s'éteint." : space ? "" : "Raté\u00a0!"), true);
        return refresh();
      }
      if (!missed) tally.hit(char);
      missed = false;
      at++;
      done++;
      const rest = text.slice(at);
      if (!rest || /^ [^!?]/.test(rest)) {
        lit[phrase * PANES + wordAt(text.slice(0, at))] = true;
        if (alert) say("");
      }
      if (!rest) {
        const dark = lit.slice(0, phrase * PANES).indexOf(false);
        if (clean && dark >= 0) {
          lit[dark] = true;
          say("Sans faute\u00a0: une fenêtre se rallume\u00a0!");
        }
        joy = 1;
        clean = true;
        if (phrase === HOUSES - 1) stop(true);
        else {
          phrase++;
          at = 0;
        }
      }
      refresh();
    };

    const moveSun = (dt: number) => {
      played += dt;
      // Avec de l'avance, le soleil descend plus vite : la fin reste serrée pour tout le monde.
      const ahead = done / total - sun;
      sun += (dt / ((total * 12 * EASE) / lesson.goal)) * (1 + 20 * Math.max(0, ahead - 0.06));
      if (sun > 0.8 && !warned) {
        warned = true;
        say("Vite, le soleil disparaît\u00a0!", true);
      }
      if (sun >= 1) {
        sun = 1;
        stop(false);
      }
    };

    const draw = (dt: number) => {
      const t = still ? 0 : clock;
      const finished = state === "over";
      const near = (speed: number) => Math.min(1, dt * speed);
      low += ((finished ? Math.max(sun, clamp(since / 1.2)) : sun) - low) * near(5);
      night += ((finished ? 1 : 0.85 * smooth((sun - 0.1) / 0.9)) - night) * near(finished ? 1.8 : 6);
      sunDisc.current?.setAttribute("cy", n1(SUN.y + SUN.drop * low));
      sunDisc.current?.setAttribute("fill", low > 0.6 ? "#ffcf7d" : "#ffe8a3");
      shade.current?.setAttribute("opacity", (0.7 * night).toFixed(3));
      if (starLayer.current) {
        starLayer.current.setAttribute("opacity", clamp((night - 0.45) / 0.5).toFixed(2));
        starLayer.current.innerHTML = night < 0.45 ? "" : STARS.map(([x, y, r], i) =>
          `<circle cx="${x}" cy="${y}" r="${n1(r + (still ? 0 : 0.35 * Math.sin(t * 2 + i)))}"/>`).join("");
      }

      // Sur un petit écran, la rue avance d'une maison à la fois.
      const street = HOUSES * LOT;
      const focus = (finished ? HOUSES / 2 : phrase + 0.5) * LOT - width * 0.46;
      const aim = width >= street ? (street - width) / 2 : Math.max(-14, Math.min(street - width + 14, focus));
      camera = camera === null ? aim : camera + (aim - camera) * near(3);
      const shift = `translate(${n1(-camera)} 0)`;
      [town, lights, fly].forEach((layer) => layer.current?.setAttribute("transform", shift));

      puffs.forEach((puff) => (puff.age += dt / 1.2));
      puffs = puffs.filter((puff) => puff.age < 1);
      let glow = "", panes = "";
      for (let house = 0; house < HOUSES; house++) {
        const count = lit.slice(house * PANES, (house + 1) * PANES).filter(Boolean).length;
        if (count) glow += drawGlow(house, count);
      }
      lit.forEach((on, i) => {
        if (on) panes += drawPane(Math.floor(i / PANES), i % PANES, true);
      });
      puffs.forEach(({ index, age }) => {
        const [x, y] = paneAt(Math.floor(index / PANES), index % PANES);
        panes += drawSmoke(x, y, age);
      });
      if (lights.current) lights.current.innerHTML = glow + panes;

      // La luciole attend sous la fenêtre du mot en cours, ou à côté de celle du toit.
      const word = wordAt(phrases[phrase].slice(0, at));
      const [x, y] = paneAt(phrase, word);
      const target = finished
        ? { x: street / 2, y: 218 }
        : word < PANES - 1 ? { x, y: y + 31 } : { x: x - 36, y: y - 6 };
      insect ??= { x: target.x - 60, y: target.y - 50 };
      insect.x += (target.x - insect.x) * near(5);
      insect.y += (target.y - insect.y) * near(5);
      joy = finished && won ? 1 : Math.max(0, joy - dt * 1.6);
      fear += ((state === "playing" ? smooth((sun - 0.72) / 0.15) : 0) - fear) * near(6);
      if (fly.current) {
        fly.current.innerHTML =
          `<g transform="translate(${n1(insect.x)} ${n1(insect.y)}) scale(.68)">${drawFirefly(t, fear, joy)}</g>`;
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = now;
      fit();
      if (!pausedRef.current || state === "over") {
        clock += dt;
        since += dt;
        if (state === "playing") moveSun(dt);
        draw(dt);
      }
      if (state === "over" && since > END_TIME) {
        const hit = score();
        return end.current({
          ...tally.result(played),
          game: { stars: starsFor(hit), hit, count: ALL, unit: "fenêtres allumées" },
        });
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [phrases, lesson]);

  const { phrase, at, missed, lit } = typed;
  const look = (i: number) => (i < at ? "ok" : i > at ? "" : missed ? "here wrong" : "here");
  const image = (window.innerWidth <= 600 ? SMALL_SCENES : SCENES)[scene];
  return (
    <GameScreen lesson={lesson} live={`${lit} / ${ALL}`} paused={paused && !over} onBack={onBack}>
      <div className="surf">
        <div className="evening" ref={evening} style={skyOf(scene)}>
          <svg ref={svg} viewBox="0 0 900 440" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
            <clipPath id="skyline">
              <path d={SKYLINE} />
            </clipPath>
            <g ref={landscape}>
              <image href={image} width="2000" height="900" />
              <circle cx={SUN.x} cy={SUN.y} r="58" fill="#ffb56f" />
              <g clipPath="url(#skyline)">
                <circle ref={sunDisc} cx={SUN.x} cy={SUN.y} r="54" fill="#ffe8a3" />
              </g>
            </g>
            <g ref={town} />
            <rect ref={shade} x="-5" y="-5" width="3000" height="450" fill="#161b45" opacity="0" />
            <g ref={starLayer} fill="#fff6d8" />
            <g ref={lights} />
            <g ref={fly} />
          </svg>
          <div className="phrase">
            {over ||
              [...phrases[phrase]].map((char, i) => (
                <span key={i} className={`${look(i)} ${char === " " ? "space" : ""}`}>{char}</span>
              ))}
          </div>
        </div>
        <p className={`note ${note.bad ? "bad" : ""}`} role="status">{note.text}</p>
        <GameInput
          spaces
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

export default WindowsGame;
