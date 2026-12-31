import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Page from "../../components/parcours/Page";
import SheetScreen from "../../components/parcours/SheetScreen";
import TextLesson from "../../components/parcours/TextLesson";
import LevelPicker from "../../components/training/LevelPicker";
import TrainingResult from "../../components/training/TrainingResult";
import { TypingResult } from "../../features/parcours/progress";
import {
  Level, LevelId, LEVELS, loadTexts, pickText, textsOf, toTrainingSession, TrainingSession,
  TrainingText,
} from "../../features/training/training";
import { RootState } from "../../store/store";

const LEVEL_KEY = "selectedLevel";

const lastLevel = (): LevelId =>
  LEVELS.find(({ id }) => id === localStorage.getItem(LEVEL_KEY))?.id ?? "easy";

interface Run {
  level: Level;
  text: TrainingText;
  /** Change à chaque essai, pour repartir de zéro. */
  attempt: number;
}

const Training = () => {
  const uid = useSelector((state: RootState) => state.login.user?.uid) ?? "";
  const [texts, setTexts] = useState<TrainingText[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [level, setLevel] = useState<Level | null>(null);
  const [run, setRun] = useState<Run | null>(null);
  const [end, setEnd] = useState<{ result: TypingResult; session: TrainingSession } | null>(null);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      setTexts(await loadTexts());
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const available = texts && level ? textsOf(texts, level.id) : [];

  // Le niveau est choisi et les textes sont arrivés, dans un ordre ou dans l'autre.
  if (level && available.length > 0 && run?.level !== level) {
    setRun({ level, text: pickText(available), attempt: 0 });
  }

  const leave = () => {
    setEnd(null);
    setRun(null);
    setLevel(null);
  };
  const start = (next: Run) => {
    setEnd(null);
    setRun(next);
  };

  if (!level) {
    return (
      <Page>
        <LevelPicker
          last={lastLevel()}
          onPick={(picked) => {
            localStorage.setItem(LEVEL_KEY, picked.id);
            setLevel(picked);
          }}
        />
      </Page>
    );
  }

  if (!run) {
    const empty = texts !== null;
    return (
      <Page>
        <SheetScreen chapter={level.chapter} className="result">
          {failed || empty ? (
            <div role="alert">
              <h1>{empty ? "Aucun texte à ce niveau" : "Les textes n'ont pas pu être chargés"}</h1>
              <p className="tip">
                {empty ? "Choisis un autre niveau." : "Vérifie ta connexion, puis réessaie."}
              </p>
            </div>
          ) : (
            <p className="tip" role="status">Chargement du texte…</p>
          )}
          <div className="cta">
            {failed && (
              <button type="button" className="go" onClick={() => void load()}>
                Réessayer
              </button>
            )}
            <button type="button" className="quiet" onClick={leave}>
              Changer de niveau
            </button>
          </div>
        </SheetScreen>
      </Page>
    );
  }

  const restart = () => start({ ...run, attempt: run.attempt + 1 });
  const next =
    available.length > 1
      ? () => start({ level, text: pickText(available, run.text), attempt: run.attempt + 1 })
      : undefined;

  return (
    <Page>
      {end ? (
        <TrainingResult
          uid={uid}
          chapter={level.chapter}
          {...end}
          onNext={next}
          onRestart={restart}
          onLeave={leave}
        />
      ) : (
        <TextLesson
          key={run.attempt}
          title={run.text.title}
          text={run.text.content}
          chapter={level.chapter}
          onEnd={(result) =>
            setEnd({ result, session: toTrainingSession(run.text, result, new Date()) })
          }
          onBack={leave}
          onRestart={restart}
          tools={
            next && (
              <button type="button" onClick={next}>
                Autre texte
              </button>
            )
          }
        />
      )}
    </Page>
  );
};

export default Training;
