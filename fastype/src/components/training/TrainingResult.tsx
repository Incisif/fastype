import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { TypingResult } from "../../features/parcours/progress";
import { saveTraining, TrainingSession } from "../../features/training/training";
import ResultFacts from "../parcours/ResultFacts";
import SheetScreen from "../parcours/SheetScreen";
import { useLateFocus } from "../parcours/useLateFocus";

interface Props {
  uid: string;
  chapter: number;
  result: TypingResult;
  session: TrainingSession;
  /** Absent quand le niveau n'a qu'un seul texte. */
  onNext?: () => void;
  onRestart: () => void;
  onLeave: () => void;
}

const TrainingResult = ({ uid, chapter, result, session, onNext, onRestart, onLeave }: Props) => {
  const main = useLateFocus();
  const [status, setStatus] = useState<"saving" | "saved" | "failed">("saving");

  // L'API ne garde qu'une fois un résultat envoyé deux fois à l'identique.
  const save = useCallback(async () => {
    setStatus("saving");
    try {
      await saveTraining(uid, session);
      setStatus("saved");
    } catch {
      setStatus("failed");
    }
  }, [uid, session]);

  useEffect(() => {
    void save();
  }, [save]);

  return (
    <SheetScreen chapter={chapter} className="result">
      <h1>Texte terminé</h1>
      <p className="tip">
        {result.accuracy >= 95
          ? "Très précis ! Tu peux chercher un peu plus de vitesse."
          : "Vise 95 % de précision d'abord : la vitesse suivra."}
      </p>
      <ResultFacts result={result} />
      <div className="cta">
        {onNext && (
          <button type="button" className="go" ref={main} onClick={onNext}>
            Autre texte
          </button>
        )}
        <button
          type="button"
          className={onNext ? "quiet" : "go"}
          ref={onNext ? undefined : main}
          onClick={onRestart}
        >
          Recommencer
        </button>
        <button type="button" className="quiet" onClick={onLeave}>
          Changer de niveau
        </button>
      </div>
      <p className="saved" role="status">
        {status === "saving" && "Enregistrement…"}
        {status === "saved" && (
          <>
            Résultat enregistré. <Link to="/results">Voir mes entraînements</Link>
          </>
        )}
        {status === "failed" && (
          <>
            Le résultat n'a pas pu être enregistré.{" "}
            <button type="button" onClick={() => void save()}>
              Réessayer
            </button>
          </>
        )}
      </p>
    </SheetScreen>
  );
};

export default TrainingResult;
