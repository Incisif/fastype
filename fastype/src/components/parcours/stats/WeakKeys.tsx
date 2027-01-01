import { FINGER_NAMES } from "../../../features/parcours/keyboardMap";
import { weakKeys } from "../../../features/parcours/stats";
import { barSize, percent } from "./format";

interface Props {
  weak: ReturnType<typeof weakKeys>;
  onDrill: () => void;
  /** Numéro de la prochaine leçon, proposée quand il n'y a rien à revoir. */
  next: number;
  onNext: () => void;
}

/** Les touches les plus ratées et l'exercice qui va avec. */
const WeakKeys = ({ weak, onDrill, next, onNext }: Props) => (
  <section className="review">
    <h2>À retravailler</h2>
    {weak.length ? (
      <>
        <p className="about">Taux d'erreur par touche</p>
        <ol className="weak">
          {weak.map(({ char, rate, finger }) => (
            <li key={char}>
              <kbd>{char}</kbd>
              <span>
                {FINGER_NAMES[finger]}
                <i><u style={{ width: barSize(rate, weak[0].rate) }} /></i>
              </span>
              <b>{percent(rate)}</b>
            </li>
          ))}
        </ol>
        <button type="button" className="go" onClick={onDrill}>
          M'entraîner sur ces touches
        </button>
      </>
    ) : (
      <>
        <p className="about">Aucune touche ne te résiste sur cette période.</p>
        <button type="button" className="go" onClick={onNext}>
          Continuer avec la leçon {next}
        </button>
      </>
    )}
  </section>
);

export default WeakKeys;
