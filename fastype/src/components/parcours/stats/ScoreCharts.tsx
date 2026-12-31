import { Session } from "../../../features/parcours/progress";
import { byDay } from "../../../features/parcours/stats";
import LineChart from "./LineChart";

interface Props {
  sessions: Session[];
  /** Séances dont la vitesse compte : sans les jeux. */
  timed: Session[];
  goal?: number;
}

/** Les deux courbes : vitesse et précision, par jour. */
const ScoreCharts = ({ sessions, timed, goal }: Props) => {
  const speeds = byDay(timed, "speed");
  const accuracies = byDay(sessions, "accuracy");
  const lowest = Math.min(...accuracies.map((p) => p.value));
  const fastest = Math.max(...speeds.map((p) => p.value), goal ?? 0);

  return (
    <div className="duo">
      <section className="panel">
        <h2>Vitesse</h2>
        <p>Moyenne par jour, en mots par minute</p>
        {speeds.length ? (
          <LineChart
            points={speeds}
            label="Vitesse moyenne par jour"
            unit="mots/min"
            color="#1f6fb2"
            min={0}
            max={Math.ceil((fastest + 4) / 10) * 10}
            goal={goal}
          />
        ) : (
          <p>Termine un texte pour voir ta courbe.</p>
        )}
      </section>
      <section className="panel">
        <h2>Précision</h2>
        <p>Lettres justes du premier coup, par jour</p>
        <LineChart
          points={accuracies}
          label="Précision par jour"
          unit="%"
          color="#0f6e5c"
          min={Math.max(0, Math.min(80, Math.floor((lowest - 3) / 10) * 10))}
          max={100}
          goal={95}
        />
      </section>
    </div>
  );
};

export default ScoreCharts;
