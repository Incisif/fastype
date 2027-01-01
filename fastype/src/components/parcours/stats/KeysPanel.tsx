import { useCallback, useState } from "react";
import { FINGER_NAMES, fingerOf, keyName } from "../../../features/parcours/keyboardMap";
import { KeyCounts } from "../../../features/parcours/progress";
import { errorRate, weakKeys } from "../../../features/parcours/stats";
import Keyboard, { KeyPaint } from "../Keyboard";
import { percent } from "./format";

// Une seule teinte : plus foncé, plus d'erreurs.
const HEAT = ["#f4f8fa", "#f9e4d6", "#efbd9a", "#da885e", "#98452f"];
const heatStep = (rate: number) => [0.03, 0.06, 0.1, 0.15].filter((limit) => rate >= limit).length;

interface Props {
  physical: KeyCounts;
  weak: ReturnType<typeof weakKeys>;
}

const KeysPanel = ({ physical, weak }: Props) => {
  const [hovered, setHovered] = useState<string | null>(null);

  const paint = useCallback(
    (key: string): KeyPaint => {
      const counts = physical[key];
      if (!counts) return fingerOf[key] === undefined ? {} : { className: "unused" };
      const step = heatStep(errorRate(counts));
      return {
        style: { background: HEAT[step], color: step === 4 ? "#fff" : undefined },
        className: step >= 3 ? "frequent" : undefined,
      };
    },
    [physical]
  );

  const detail = () => {
    if (hovered === null || fingerOf[hovered] === undefined) {
      return "Survole ou touche une lettre pour voir son détail.";
    }
    const counts = physical[hovered];
    if (!counts) return `${keyName(hovered)} : pas encore tapée sur cette période.`;
    const [ok, bad] = counts;
    return `${keyName(hovered)} : ${percent(errorRate(counts))} d'erreurs, ${bad} sur ${ok + bad} frappes, ${FINGER_NAMES[fingerOf[hovered]]}.`;
  };

  const worst = weak.map(({ char, rate }) => `${char}, ${percent(rate)}`).join(" ; ");

  return (
    <section className="panel">
      <h2>Tes touches</h2>
      <p>Plus une touche est foncée, plus tu t'y trompes. À partir de 10 %, elle est soulignée.</p>
      <Keyboard
        paint={paint}
        onKeyHover={setHovered}
        label={`Clavier des erreurs. Touches les plus ratées : ${worst || "aucune"}`}
      />
      <div className="scale" aria-hidden="true">
        <span>moins de 3 %</span>
        {HEAT.map((color) => (
          <i key={color} style={{ background: color }} />
        ))}
        <span>15 % d'erreurs et plus</span>
      </div>
      <p className="keyinfo">{detail()}</p>
    </section>
  );
};

export default KeysPanel;
