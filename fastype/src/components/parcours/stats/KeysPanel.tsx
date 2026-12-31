import { useCallback, useState } from "react";
import { FINGER_NAMES, fingerOf, keyName } from "../../../features/parcours/keyboardMap";
import { KeyCounts } from "../../../features/parcours/progress";
import { errorRate, weakKeys } from "../../../features/parcours/stats";
import Keyboard, { KeyPaint } from "../Keyboard";
import { percent } from "./format";

// Une seule teinte : plus foncé, plus d'erreurs.
const HEAT = ["#fcfbf7", "#ffe0d1", "#ffb693", "#f07a48", "#b83f12"];
const heatStep = (rate: number) => [0.03, 0.06, 0.1, 0.15].filter((limit) => rate >= limit).length;

interface Props {
  physical: KeyCounts;
  weak: ReturnType<typeof weakKeys>;
  onDrill: () => void;
}

const KeysPanel = ({ physical, weak, onDrill }: Props) => {
  const [hovered, setHovered] = useState<string | null>(null);

  const paint = useCallback(
    (key: string): KeyPaint => {
      const counts = physical[key];
      if (!counts) return fingerOf[key] === undefined ? {} : { className: "unused" };
      const step = heatStep(errorRate(counts));
      return { style: { background: HEAT[step], color: step === 4 ? "#fff" : undefined } };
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
    <section className="panel keys">
      <div>
        <h2>Tes touches</h2>
        <p>Plus une touche est foncée, plus tu t'y trompes.</p>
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
      </div>
      <div>
        <h2>À retravailler</h2>
        {weak.length ? (
          <>
            <ol className="weak">
              {weak.map(({ char, rate, finger }) => (
                <li key={char}>
                  <kbd>{char}</kbd>
                  <span>{FINGER_NAMES[finger]}</span>
                  <b>{percent(rate)}</b>
                </li>
              ))}
            </ol>
            <button type="button" className="go" onClick={onDrill}>
              M'entraîner sur ces touches
            </button>
          </>
        ) : (
          <p>Rien à signaler : aucune touche ne te résiste sur cette période.</p>
        )}
      </div>
    </section>
  );
};

export default KeysPanel;
