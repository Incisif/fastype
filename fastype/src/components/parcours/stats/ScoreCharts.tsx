import { useState } from "react";
import { Session } from "../../../features/parcours/progress";
import { byDay } from "../../../features/parcours/stats";
import { dateText } from "./format";
import LineChart from "./LineChart";

interface Props {
  /** De la plus ancienne à la plus récente. */
  sessions: Session[];
  /** Séances dont la vitesse compte : sans les jeux. */
  timed: Session[];
  goal?: number;
}

const METRICS = [
  { id: "speed", label: "Vitesse", about: "Moyenne de chaque jour, en mots par minute" },
  { id: "accuracy", label: "Précision", about: "Lettres justes du premier coup, chaque jour" },
] as const;

/** Une courbe à la fois : la vitesse ou la précision, par jour. */
const ScoreCharts = ({ sessions, timed, goal }: Props) => {
  const [metric, setMetric] = useState<"speed" | "accuracy">(timed.length ? "speed" : "accuracy");
  const speeds = byDay(timed, "speed");
  const accuracies = byDay(sessions, "accuracy");
  const lowest = Math.min(...accuracies.map((p) => p.value));
  const fastest = Math.max(...speeds.map((p) => p.value), goal ?? 0);
  const last = sessions[sessions.length - 1];

  return (
    <section>
      <div className="graphhead">
        <h2>Évolution</h2>
        <div className="tabs" role="group" aria-label="Mesure">
          {METRICS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={metric === id}
              aria-controls="courbe"
              onClick={() => setMetric(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div id="courbe">
        <p className="about">{METRICS.find(({ id }) => id === metric)?.about}</p>
        {metric === "accuracy" && (
          <LineChart
            key="accuracy"
            points={accuracies}
            label="Précision par jour"
            unit="%"
            color="#226959"
            min={Math.max(0, Math.min(80, Math.floor((lowest - 3) / 10) * 10))}
            max={100}
            goal={95}
          />
        )}
        {metric === "speed" && speeds.length > 0 && (
          <LineChart
            key="speed"
            points={speeds}
            label="Vitesse moyenne par jour"
            unit="mots/min"
            color="#286681"
            min={0}
            max={Math.ceil((fastest + 4) / 10) * 10}
            goal={goal}
          />
        )}
        {metric === "speed" && !speeds.length && (
          <p className="nochart">Termine un texte pour voir ta courbe de vitesse.</p>
        )}
      </div>
      <p className="recent">
        Dernière séance le {dateText(last.date)} : {last.game ? "un jeu" : `${last.speed} mots/min`},{" "}
        {last.accuracy} % de précision
      </p>
    </section>
  );
};

export default ScoreCharts;
