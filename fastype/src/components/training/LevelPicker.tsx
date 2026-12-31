import { Level, LevelId, LEVELS } from "../../features/training/training";
import SheetScreen from "../parcours/SheetScreen";
import { useLateFocus } from "../parcours/useLateFocus";

interface Props {
  /** Dernier niveau choisi, mis en avant. */
  last: LevelId;
  onPick: (level: Level) => void;
}

const LevelPicker = ({ last, onPick }: Props) => {
  const lastButton = useLateFocus();
  return (
    <SheetScreen chapter={LEVELS[0].chapter} className="picker">
      <h1>Entraînement libre</h1>
      <p className="tip">Un texte au hasard, à ton rythme. Choisis un niveau.</p>
      <div className="levels">
        {LEVELS.map((level) => (
          <button
            key={level.id}
            type="button"
            className={`cap ${level.id === last ? "current" : ""}`}
            ref={level.id === last ? lastButton : undefined}
            onClick={() => onPick(level)}
          >
            <span>
              <b>{level.name}</b>
              <small>{level.details}</small>
            </span>
          </button>
        ))}
      </div>
    </SheetScreen>
  );
};

export default LevelPicker;
