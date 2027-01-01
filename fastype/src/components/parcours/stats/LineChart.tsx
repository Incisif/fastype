import { KeyboardEvent, PointerEvent, useEffect, useRef, useState } from "react";
import { Point } from "../../../features/parcours/stats";
import { dateText, longDate } from "./format";

interface Props {
  points: Point[];
  label: string;
  unit: string;
  color: string;
  min: number;
  max: number;
  goal?: number;
}

const HEIGHT = 230;
const LEFT = 40;
const RIGHT = 62;
const TOP = 16;
const BOTTOM = 30;

/** Une seule mesure par courbe. La valeur de chaque jour se lit au survol ou avec les flèches. */
const LineChart = ({ points, label, unit, color, min, max, goal }: Props) => {
  const host = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(480);
  const [active, setActive] = useState<number | null>(null);
  const last = points.length - 1;

  useEffect(() => {
    const measure = () => setWidth(Math.max(260, host.current?.clientWidth ?? 480));
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const plot = width - LEFT - RIGHT;
  const x = (i: number) =>
    last === 0
      ? LEFT + plot / 2
      : LEFT + ((points[i].date - points[0].date) / (points[last].date - points[0].date)) * plot;
  const y = (value: number) => TOP + (1 - (value - min) / (max - min)) * (HEIGHT - TOP - BOTTOM);

  const follow = (event: PointerEvent<SVGSVGElement>) => {
    const pointer = event.clientX - event.currentTarget.getBoundingClientRect().left;
    const distance = (i: number) => Math.abs(x(i) - pointer);
    setActive(points.reduce((best, _, i) => (distance(i) < distance(best) ? i : best), 0));
  };
  const step = (event: KeyboardEvent) => {
    const move = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!move) return;
    event.preventDefault();
    setActive(Math.max(0, Math.min(last, (active ?? last) + move)));
  };

  const shown = active === null ? null : points[Math.min(active, last)];
  const shownX = active === null ? 0 : x(Math.min(active, last));

  const line = points
    .map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(p.value).toFixed(1)}`)
    .join("");
  // La surface n'a de sens que si l'échelle part de zéro, les points que s'ils ont la place.
  const showArea = min === 0 && last > 0;
  const showDots = last > 0 && plot / last >= 14;
  const showGoal = goal !== undefined && goal <= max;
  return (
    <div className="chart" ref={host}>
      <svg
        width={width}
        height={HEIGHT}
        viewBox={`0 0 ${width} ${HEIGHT}`}
        role="img"
        tabIndex={0}
        aria-label={`${label}, de ${points[0].value} à ${points[last].value} ${unit}. Flèches gauche et droite pour lire chaque jour.`}
        onPointerMove={follow}
        onPointerLeave={() => setActive(null)}
        onFocus={() => setActive((i) => i ?? last)}
        onBlur={() => setActive(null)}
        onKeyDown={step}
      >
        {[min, (min + max) / 2, max].map((tick) => (
          <g key={tick}>
            <path d={`M${LEFT} ${y(tick)}H${width - RIGHT}`} stroke="#d4e3e9" />
            <text x={LEFT - 8} y={y(tick) + 4} textAnchor="end">{Math.round(tick)}</text>
          </g>
        ))}
        {showGoal && (
          <path d={`M${LEFT} ${y(goal)}H${width - RIGHT}`} stroke="#5f7486" strokeDasharray="4 5" />
        )}
        {showArea && (
          <path d={`${line}V${y(min)}H${LEFT}Z`} fill={color} opacity=".13" />
        )}
        <path
          d={line}
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {showGoal && <text className="goal" x={LEFT + 4} y={y(goal) + 17}>objectif {goal}</text>}
        {showDots && points.map((p, i) => (
          <circle key={p.date} cx={x(i)} cy={y(p.value)} r="3.5" fill="#fff" stroke={color} strokeWidth="2" />
        ))}
        <circle cx={x(last)} cy={y(points[last].value)} r="6.5" fill="#eca075" stroke="#20374a" strokeWidth="2" />
        <text className="end" x={x(last) + 10} y={y(points[last].value) + 5}>
          {points[last].value}{unit === "%" && " %"}
        </text>
        <text x={LEFT} y={HEIGHT - 8}>{dateText(points[0].date)}</text>
        {last > 0 && (
          <text x={width - RIGHT} y={HEIGHT - 8} textAnchor="end">{dateText(points[last].date)}</text>
        )}
        {shown && (
          <>
            <path d={`M${shownX} ${TOP}V${HEIGHT - BOTTOM}`} stroke="#46587c" />
            <circle cx={shownX} cy={y(shown.value)} r="5.5" fill={color} stroke="#fff" strokeWidth="2" />
          </>
        )}
      </svg>
      {shown && (
        <div
          className="tipbox"
          role="status"
          style={{ left: Math.min(width - 90, Math.max(90, shownX)), top: y(shown.value) - 14 }}
        >
          <b>{shown.value} {unit}</b>
          {longDate(shown.date)}
        </div>
      )}
    </div>
  );
};

export default LineChart;
