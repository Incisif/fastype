import { useEffect, useRef, useState } from "react";
import { SCENES, skyOf, SMALL_SCENES } from "../../../features/parcours/scenery";
import { clamp, lerp, n1 } from "./catArt";
import { createTally, GAME_INFO, GameProps, prefersStill, repeatShuffled } from "./gameInfo";
import GameInput from "./GameInput";
import GameScreen from "./GameScreen";
import {
  DOCK, drawBank, drawBuoy, drawDock, drawDrops, drawOtter, drawRing, drawStone, drawWater, LAKE, WATER,
} from "./lakeArt";

const HOPS = 16;
const STONES = 3;
/** Rythme demandé, en part de l'objectif du chapitre : au premier rebond, puis au dernier. */
const CALM = 0.68;
const TENSE = 1.06;
/** Une faute retire cette part du vol. */
const FAULT = 0.3;
/** Finir en avance rend une partie du temps au vol suivant, sans dépasser BONUS fois le vol. */
const KEEP = 0.55;
const BONUS = 0.6;
/** Durées, en secondes : plongeon d'une pierre dont le mot est fini, pierre qui coule, fin. */
const DIVE = 0.2;
const SINK = 1.7;
const END_TIME = 2.8;
/** Largeur d'un rebond, et place du lanceur, dans la scène. */
const HOP = 176;
const SHORE = 60;
/** L'eau du premier plan reprend les couleurs du lac de l'image. */
const LAKE_COLORS = [["0.0", "#56778e"], ["0.263", "#4d6b86"], ["0.526", "#42627e"], ["0.789", "#3a5774"], ["0.974", "#325270"]];

const starsFor = (best: number) => (best >= HOPS ? 3 : best >= 11 ? 2 : best >= 6 ? 1 : 0);
const pickWords = (text: string) => repeatShuffled(text.split(" "), HOPS).sort((a, b) => a.length - b.length);

interface Flight {
  time: number;
  age: number;
  /** Place et hauteur de départ, puis hauteur ajoutée par l'arc. */
  from: number;
  height: number;
  rise: number;
  /** Le mot est fini : la pierre plonge vers son rebond. */
  dive: boolean;
}

/**
 * Une loutre lance une pierre : chaque mot fini à temps la fait rebondir.
 * Comme pour le chat, la scène est redessinée 60 fois par seconde sans React,
 * qui ne s'occupe que du mot et des messages.
 */
const BounceGame = ({ lesson, onEnd, onBack }: GameProps) => {
  const [first] = useState(() => pickWords(lesson.text));
  const [typed, setTyped] = useState({ word: first[0], next: first[1], at: 0, missed: false, hops: 0 });
  const [paused, setPaused] = useState(false);
  const [note, setNote] = useState({ text: "La loutre attend ta première lettre.", bad: false });
  const [sign, setSign] = useState("");
  const [over, setOver] = useState(false);
  const lake = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const landscape = useRef<SVGGElement>(null);
  const front = useRef<SVGGElement>(null);
  const pausedRef = useRef(false);
  const press = useRef<(char: string) => void>(() => {});
  const end = useRef(onEnd);
  end.current = onEnd;
  const { scene } = GAME_INFO.ricochets;

  useEffect(() => {
    const still = prefersStill();
    const tally = createTally();
    // La partie. word : le mot à taper. hops : les rebonds déjà faits, word peut avoir de l'avance.
    let state: "waiting" | "flying" | "sunk" | "over" = "waiting";
    let words = first;
    let stone = 1, best = 0, word = 0, at = 0, missed = false, hops = 0, won = false;
    // La pierre : sa place, en rebonds depuis la rive, et sa hauteur.
    let flight: Flight | null = null;
    let x = 0, height = 0, spare = 0;
    // La vitesse du joueur, en mots par minute, mesurée mot après mot.
    let speed = 0, wordStart = 0;
    let played = 0, clock = 0, since = 0;
    // La scène : 440 de haut, plus ou moins large selon l'écran.
    let width = 900, wide = 1215, size = "", camera: number | null = null;
    let arm = 0, joy = 0;
    let rings: { x: number; age: number; big: number }[] = [];
    let alert = false;
    let last = performance.now();
    let frame = 0;

    const say = (text: string, bad = false) => {
      alert = bad;
      setNote({ text, bad });
    };
    const refresh = () =>
      setTyped({ word: words[word] ?? "", next: words[word + 1] ?? "", at, missed, hops });
    const go = (next: typeof state) => {
      state = next;
      since = 0;
    };
    const fit = () => {
      const { clientWidth = 0, clientHeight = 0 } = lake.current ?? {};
      if (size === `${clientWidth}x${clientHeight}`) return;
      size = `${clientWidth}x${clientHeight}`;
      if (clientHeight) width = Math.round(Math.max(460, (440 * clientWidth) / clientHeight));
      wide = Math.max(width * 1.35, 1100);
      svg.current?.setAttribute("viewBox", `0 0 ${width} 440`);
    };

    /** Un vol, de l'endroit où est la pierre jusqu'au prochain rebond. */
    const fly = (time: number, rise: number, dive = false) => {
      flight = { time, rise, dive, from: x, height, age: 0 };
    };
    const launch = () => {
      // Le mot suivant a déjà été fini pendant le plongeon.
      if (word > hops) return fly(DIVE, 30, true);
      const way = hops / (HOPS - 1);
      // Le rythme monte au fil du lancer, et suit un peu le joueur s'il va plus vite que l'objectif.
      const pace = Math.max(lesson.goal * lerp(CALM, TENSE, way), speed * lerp(0.6, 0.88, way));
      const letters = Math.max(3, words[word].length - at);
      const time = Math.max(0.6, (letters * 12) / pace + spare + (hops ? 0 : 0.8));
      spare = 0;
      fly(time, Math.min(165, 46 + 34 * time));
    };

    press.current = (char) => {
      if (state === "sunk" || state === "over" || word === HOPS) return;
      const expected = words[word][at];
      if (state === "waiting") {
        // Avant le lancer, rien ne presse : une mauvaise touche ne compte pas.
        if (char !== expected) return;
        go("flying");
        x = 0.12;
        height = 44;
        wordStart = played;
        say("");
        launch();
      }
      if (!flight) return;
      if (char !== expected) {
        // Une seule punition par lettre, même si on insiste.
        if (missed) return;
        missed = true;
        tally.miss(expected);
        // Pendant un plongeon, c'est le vol suivant qui raccourcit.
        if (flight.dive) spare -= 0.5;
        else fly(Math.max(0.12, flight.time - flight.age - Math.max(0.45, flight.time * FAULT)), 0);
        say("Faute\u00a0: la pierre retombe\u00a0!", true);
        return refresh();
      }
      if (!missed) tally.hit(char);
      missed = false;
      at++;
      if (at === words[word].length) {
        const now = (12 * at) / Math.max(0.3, played - wordStart);
        speed = speed ? lerp(speed, now, 0.4) : now;
        wordStart = played;
        word++;
        at = 0;
        if (!flight.dive) {
          const left = flight.time - flight.age;
          spare += Math.min(BONUS * flight.time, left * KEEP);
          fly(Math.min(DIVE, left), 0, true);
        }
        if (alert) say("");
        if (word === HOPS) setSign("Dernier rebond\u00a0!");
      }
      refresh();
    };

    const touch = () => {
      const target = hops + 1;
      x = target;
      height = 0;
      if (word < target) {
        // Le mot n'est pas fini : elle coule.
        go("sunk");
        flight = null;
        missed = false;
        rings.push({ x, age: 0, big: 1.7 });
        const record = stone > 1 && hops > best;
        best = Math.max(best, hops);
        setSign(`${hops} rebond${hops > 1 ? "s" : ""}`);
        say(
          stone === STONES ? "Plouf\u00a0! C'était ta dernière pierre."
            : record ? "Plouf\u00a0! Mais c'est ton record." : "Plouf\u00a0!",
          true
        );
        return;
      }
      hops = target;
      if (hops === HOPS) {
        best = HOPS;
        won = true;
        flight = null;
        go("over");
        setOver(true);
        setSign("L'autre rive\u00a0!");
        say("");
      } else {
        rings.push({ x, age: 0, big: 1 });
        if (best && hops === best + 1) say("Record battu\u00a0!");
        launch();
      }
      refresh();
    };

    const nextStone = () => {
      stone++;
      go("waiting");
      words = pickWords(lesson.text);
      word = at = hops = x = height = spare = 0;
      rings = [];
      setSign("");
      say(`Pierre ${stone} sur ${STONES}. ${best ? `À battre\u00a0: ${best}.` : "On recommence\u00a0!"}`);
      refresh();
    };

    const moveStone = (dt: number) => {
      if (!flight) return;
      played += dt;
      flight.age += dt;
      const p = clamp(flight.age / flight.time);
      const arrival = word === HOPS && hops === HOPS - 1 ? DOCK * p : 0;
      x = lerp(flight.from, hops + 1, p);
      height = Math.max(arrival, flight.height * (1 - p * p) + flight.rise * 4 * p * (1 - p));
      if (p === 1) touch();
    };

    const draw = (dt: number) => {
      const t = still ? 0 : clock;
      const near = (rate: number) => Math.min(1, dt * rate);
      const thrown = state === "flying" || state === "sunk" || won;
      // La caméra garde la pierre au tiers gauche : on voit venir la suite.
      const left = -width * 0.2;
      const right = SHORE + HOPS * HOP + 330 - width;
      const aim = Math.max(left, Math.min(right, SHORE + (thrown ? x : 0) * HOP - width * 0.36));
      camera = camera === null ? aim : camera + (aim - camera) * near(6);
      const cam = camera;
      const place = (spot: number) => SHORE + spot * HOP - cam;
      // Le décor est retourné : la lune est au départ, la cabane à l'arrivée.
      const slide = lerp(0.1, 1, clamp((cam - left) / (right - left))) * (wide - width);
      landscape.current?.setAttribute(
        "transform",
        `translate(${n1(wide - slide)} ${n1(286 - 0.284 * wide)}) scale(${-wide / 2000} ${wide / 2000})`
      );

      const start = place(0), finish = place(HOPS);
      let out = drawWater(cam, width);
      if (start > -140) out += drawBank(start - 18);
      if (finish < width + 80) out += drawDock(finish);
      if (best && best < HOPS) out += drawBuoy(place(best) + 30, t);
      rings.forEach((ring) => {
        ring.age += dt;
        out += drawRing(place(ring.x), clamp(ring.age / 1.5), ring.big)
          + drawDrops(place(ring.x), clamp(ring.age / 0.6), ring.big * 0.8);
      });
      rings = rings.filter((ring) => ring.age < 1.5);
      arm += ((thrown ? 1 : 0) - arm) * near(thrown ? 16 : 5);
      joy += ((won ? 1 : 0) - joy) * near(6);
      if (start > -140) {
        out += `<g transform="translate(${n1(start - 62)} 362)">${drawOtter(arm, t, 0, !thrown, "#eca075")}</g>`;
      }
      if (finish < width + 120) {
        out += `<g transform="translate(${n1(finish + 70)} ${WATER - DOCK}) scale(-.74 .74)">${drawOtter(0.9, t + 1, joy, false, "#f4cb83")}</g>`;
      }
      if (won) out += drawStone(finish, WATER - DOCK - 6, 0);
      if (state === "flying") {
        out += `<ellipse cx="${n1(place(x))}" cy="${WATER + 4}" rx="${n1(17 - height * 0.045)}" ry="3.5" fill="#14263c" opacity=".4"/>`
          + drawStone(place(x), WATER - height, Math.sin(t * 22) * 9 - 6);
      }
      // Les pierres qui restent à lancer.
      for (let i = 0; i < STONES - stone; i++) out += drawStone(30 + i * 40, 422, 0);
      if (front.current) front.current.innerHTML = out;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = now;
      fit();
      if (!pausedRef.current || state === "over") {
        clock += dt;
        since += dt;
        if (state === "flying") moveStone(dt);
        if (state === "sunk" && since > SINK) {
          if (stone < STONES) nextStone();
          else {
            go("over");
            since = END_TIME;
          }
        }
        draw(dt);
      }
      if (state === "over" && since >= END_TIME) {
        return end.current({
          ...tally.result(played),
          game: { stars: starsFor(best), hit: best, count: HOPS, unit: "rebonds" },
        });
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [first, lesson]);

  const { word, next, at, missed, hops } = typed;
  const look = (i: number) => (i < at ? "ok" : i > at ? "" : missed ? "here wrong" : "here");
  const image = (window.innerWidth <= 600 ? SMALL_SCENES : SCENES)[scene];
  return (
    <GameScreen lesson={lesson} live={`${hops} / ${HOPS}`} paused={paused && !over} onBack={onBack}>
      <div className="surf">
        <div className="lake" ref={lake} style={skyOf(scene)}>
          <svg ref={svg} viewBox="0 0 900 440" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
            <linearGradient id="lake" gradientUnits="userSpaceOnUse" x1="0" y1={LAKE} x2="0" y2={LAKE + 80}>
              {LAKE_COLORS.map(([offset, color]) => (
                <stop key={offset} offset={offset} stopColor={color} />
              ))}
            </linearGradient>
            <g ref={landscape}>
              <image href={image} width="2000" height="900" />
            </g>
            <g ref={front} />
          </svg>
          <div className="panel">
            <p className="word">
              {sign || [...word].map((char, i) => <span key={i} className={look(i)}>{char}</span>)}
            </p>
            {!sign && <p className="next">{next ? `puis ${next}` : "et c'est la rive\u00a0!"}</p>}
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

export default BounceGame;
