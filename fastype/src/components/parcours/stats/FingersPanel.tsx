import { FINGER_NAMES } from "../../../features/parcours/keyboardMap";
import { KeyCounts } from "../../../features/parcours/progress";
import { errorRate } from "../../../features/parcours/stats";
import Bar from "./Bar";
import { barSize, percent } from "./format";

const FINGER_ORDER = [0, 1, 2, 3, 5, 6, 7, 8, 9];

const FingersPanel = ({ fingers }: { fingers: KeyCounts }) => {
  const worst = Math.max(...Object.values(fingers).map(errorRate));
  return (
    <section className="panel">
      <h2>Tes doigts</h2>
      <p>Taux d'erreur de chaque doigt</p>
      {FINGER_ORDER.filter((finger) => fingers[finger]).map((finger) => {
        const rate = errorRate(fingers[finger]);
        const name = finger === 5 ? "pouces" : FINGER_NAMES[finger];
        return (
          <Bar
            key={finger}
            label={name[0].toUpperCase() + name.slice(1)}
            size={barSize(rate, worst)}
            value={percent(rate)}
          />
        );
      })}
    </section>
  );
};

export default FingersPanel;
