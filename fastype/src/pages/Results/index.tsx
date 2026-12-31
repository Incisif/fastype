import { useCallback, useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import Page from "../../components/parcours/Page";
import SheetScreen from "../../components/parcours/SheetScreen";
import { plural, practiceTime } from "../../components/parcours/stats/format";
import PeriodPicker from "../../components/parcours/stats/PeriodPicker";
import { compare, splitByPeriod } from "../../components/parcours/stats/period";
import ScoreCharts from "../../components/parcours/stats/ScoreCharts";
import SessionsTable from "../../components/parcours/stats/SessionsTable";
import { Session } from "../../features/parcours/progress";
import { average, startOfDay } from "../../features/parcours/stats";
import { levelName, loadTrainings, toSession } from "../../features/training/training";
import { RootState } from "../../store/store";

const LAKE = 2;

interface TextSession extends Session {
  name: string;
}

const nameOf = (session: TextSession) => session.name;

/** Les résultats de l'entraînement libre, gardés dans le compte. */
const Results = () => {
  const navigate = useNavigate();
  const uid = useSelector((state: RootState) => state.login.user?.uid);
  const [all, setAll] = useState<TextSession[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [period, setPeriod] = useState(30);
  const today = startOfDay(Date.now());

  const load = useCallback(async () => {
    if (!uid) return;
    setFailed(false);
    try {
      const trainings = await loadTrainings(uid);
      setAll(
        trainings
          .map((training) => {
            const level = levelName(training.level);
            const title = training.textTitle?.trim() || "Texte";
            return { ...toSession(training), name: level ? `${title} (${level})` : title };
          })
          .sort((a, b) => a.date - b.date)
      );
    } catch {
      setFailed(true);
    }
  }, [uid]);

  useEffect(() => {
    void load();
  }, [load]);

  const { sessions, before } = useMemo(
    () => splitByPeriod(all ?? [], period, today),
    [all, period, today]
  );

  if (!all?.length) {
    return (
      <Page>
        <SheetScreen chapter={LAKE} className="result">
          {failed && (
            <div role="alert">
              <h1>Impossible de charger tes résultats</h1>
              <p className="tip">Vérifie ta connexion, puis réessaie.</p>
              <div className="cta">
                <button type="button" className="go" onClick={() => void load()}>
                  Réessayer
                </button>
              </div>
            </div>
          )}
          {!failed && !all && <p className="tip" role="status">Chargement de tes résultats…</p>}
          {!failed && all && (
            <>
              <h1>Aucun entraînement pour l'instant</h1>
              <p className="tip">Termine un premier texte : tes résultats s'afficheront ici.</p>
              <div className="cta">
                <button type="button" className="go" onClick={() => navigate("/training")}>
                  Choisir un texte
                </button>
              </div>
            </>
          )}
        </SheetScreen>
      </Page>
    );
  }

  const speed = average(sessions, "speed");
  const accuracy = average(sessions, "accuracy");
  const best = Math.max(...all.map((s) => s.speed));

  return (
    <Page>
      <section className="stats">
        <div className="wrap">
          <div className="shead">
            <h1>Mes entraînements</h1>
            <PeriodPicker value={period} onChange={setPeriod} />
          </div>
          <p className="demo">
            Tes textes de l'entraînement libre.{" "}
            <button type="button" className="quiet" onClick={() => navigate("/progres")}>
              Voir mes progrès dans le parcours
            </button>
          </p>

          {!sessions.length ? (
            <section className="panel empty">
              <h2>Aucun texte sur cette période</h2>
              <p>Choisis « Tout » pour revoir tes textes plus anciens.</p>
            </section>
          ) : (
            <>
              <dl className="lead">
                <div>
                  <dt>Vitesse moyenne</dt>
                  <dd>{speed} <small>mots/min</small></dd>
                  <dd className="vs">{compare(speed, before, "speed", "mots/min", period)}</dd>
                </div>
                <div>
                  <dt>Précision moyenne</dt>
                  <dd>{accuracy} <small>%</small></dd>
                  <dd className="vs">{compare(accuracy, before, "accuracy", "point", period)}</dd>
                </div>
                <div>
                  <dt>Temps de frappe</dt>
                  <dd>{practiceTime(sessions.reduce((sum, s) => sum + s.seconds, 0))}</dd>
                  <dd className="vs">{plural(sessions.length, "texte")}</dd>
                </div>
                <div>
                  <dt>Record de vitesse</dt>
                  <dd>{best} <small>mots/min</small></dd>
                  <dd className="vs">depuis le début</dd>
                </div>
              </dl>
              <ScoreCharts sessions={sessions} timed={sessions} />
              <SessionsTable key={period} sessions={sessions} heading="Texte" nameOf={nameOf} />
            </>
          )}
        </div>
      </section>
    </Page>
  );
};

export default Results;
