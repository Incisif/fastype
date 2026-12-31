import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import LessonResultScreen from "../../components/parcours/LessonResultScreen";
import Page from "../../components/parcours/Page";
import SheetScreen from "../../components/parcours/SheetScreen";
import Bar from "../../components/parcours/stats/Bar";
import CalendarPanel from "../../components/parcours/stats/CalendarPanel";
import { dateText, percent, plural, practiceTime } from "../../components/parcours/stats/format";
import KeysPanel from "../../components/parcours/stats/KeysPanel";
import LineChart from "../../components/parcours/stats/LineChart";
import SessionsTable from "../../components/parcours/stats/SessionsTable";
import TextLesson from "../../components/parcours/TextLesson";
import { FINGER_NAMES } from "../../features/parcours/keyboardMap";
import { COURSE, LESSONS } from "../../features/parcours/lessons";
import {
  currentLesson, getProgress, saveProgress, Session, TARGETED, TypingResult,
  useProgress, withResult,
} from "../../features/parcours/progress";
import {
  addDays, average, buildDrill, byDay, calendar, countKeys, errorRate, exampleSessions,
  startOfDay, streaks, textsOnly, typedChars, weakKeys,
} from "../../features/parcours/stats";

const LAKE = 2;
const ALL = 0;
const PERIODS = [
  { days: 7, label: "7 jours" },
  { days: 30, label: "30 jours" },
  { days: ALL, label: "Tout" },
];
const FINGER_ORDER = [0, 1, 2, 3, 5, 6, 7, 8, 9];

const compare = (now: number, before: Session[], value: "speed" | "accuracy", unit: string, days: number) => {
  if (days === ALL) return "depuis le début";
  if (!before.length) return "pas encore de comparaison";
  const gap = now - average(before, value);
  const reference = `par rapport aux ${days} jours d'avant`;
  if (!gap) return `stable ${reference}`;
  return `${gap > 0 ? "+" : "−"}${unit === "point" ? plural(Math.abs(gap), unit) : `${Math.abs(gap)} ${unit}`} ${reference}`;
};

/** Un exercice fabriqué avec les touches les plus ratées. */
const Drill = ({ chars, onLeave }: { chars: string[]; onLeave: () => void }) => {
  const newText = () => buildDrill(chars, getProgress().open);
  const [text, setText] = useState(newText);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<TypingResult | null>(null);
  const restart = () => {
    setText(newText());
    setResult(null);
    setAttempt(attempt + 1);
  };

  if (result) {
    return (
      <LessonResultScreen index={TARGETED} result={result} onRestart={restart} onLeave={onLeave} />
    );
  }
  return (
    <TextLesson
      key={attempt}
      title="Tes touches à retravailler"
      text={text}
      chapter={LAKE}
      onEnd={(value) => {
        saveProgress(withResult(getProgress(), TARGETED, value, Date.now()));
        setResult(value);
      }}
      onBack={onLeave}
      onRestart={restart}
    />
  );
};

const Progress = () => {
  const navigate = useNavigate();
  const progress = useProgress();
  const [period, setPeriod] = useState(30);
  const [example, setExample] = useState(false);
  const [drill, setDrill] = useState<string[] | null>(null);
  const now = Date.now();
  const today = startOfDay(now);

  const all = useMemo(
    () => (example ? exampleSessions(today) : progress.sessions),
    [example, today, progress.sessions]
  );
  const from = period === ALL ? 0 : startOfDay(addDays(today, 1 - period));
  const sessions = useMemo(() => all.filter((s) => s.date >= from), [all, from]);
  const { chars, physical, fingers } = useMemo(() => countKeys(sessions), [sessions]);

  if (drill) {
    return (
      <Page>
        <Drill chars={drill} onLeave={() => setDrill(null)} />
      </Page>
    );
  }

  if (!all.length) {
    const next = currentLesson(progress) + 1;
    return (
      <Page>
        <SheetScreen chapter={LAKE} className="result">
          <h1>Tes progrès s'afficheront ici</h1>
          <p className="tip">
            Termine une première leçon : tu verras ta vitesse, ta précision et les touches à
            retravailler.
          </p>
          <div className="cta">
            <button type="button" className="go" onClick={() => navigate(`/parcours/${next}`)}>
              Commencer la leçon {next}
            </button>
            <button type="button" className="quiet" onClick={() => setExample(true)}>
              Voir un exemple
            </button>
          </div>
        </SheetScreen>
      </Page>
    );
  }

  const beforeStart = startOfDay(addDays(from, -period));
  const before = period === ALL ? [] : all.filter((s) => s.date >= beforeStart && s.date < from);
  const texts = textsOnly(sessions);
  const speed = average(texts, "speed");
  const accuracy = average(sessions, "accuracy");
  const streak = streaks(all, now);
  const speeds = byDay(texts, "speed");
  const accuracies = byDay(sessions, "accuracy");
  const lowest = Math.min(...accuracies.map((p) => p.value));
  const fastest = Math.max(...speeds.map((p) => p.value));
  const goal = LESSONS[example ? all[all.length - 1].lesson : currentLesson(progress)].goal;
  const weak = weakKeys(chars);
  const record = textsOnly(all)
    .filter((s) => s.accuracy >= 90)
    .reduce<Session | null>((best, s) => (!best || s.speed > best.speed ? s : best), null);
  const stars: Record<number, number> = example
    ? Object.fromEntries(all.map((s) => [s.lesson, s.accuracy >= 95 ? 3 : 2]))
    : progress.stars;

  return (
    <Page>
      <section className="stats">
        <div className="wrap">
          <div className="shead">
            <h1>Mes progrès</h1>
            <div className="period" role="group" aria-label="Période">
              {PERIODS.map(({ days, label }) => (
                <button
                  key={days}
                  type="button"
                  aria-pressed={days === period}
                  onClick={() => setPeriod(days)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          {example && (
            <p className="demo">
              Ce sont des données d'exemple.{" "}
              <button type="button" className="quiet" onClick={() => setExample(false)}>
                Revenir à mes résultats
              </button>
            </p>
          )}

          {!sessions.length ? (
            <section className="panel empty">
              <h2>Aucune séance sur cette période</h2>
              <p>Choisis « Tout » pour revoir tes séances plus anciennes.</p>
            </section>
          ) : (
            <>
              <dl className="lead">
                <div>
                  <dt>Vitesse moyenne</dt>
                  <dd>{texts.length ? <>{speed} <small>mots/min</small></> : "—"}</dd>
                  <dd className="vs">
                    {texts.length
                      ? compare(speed, textsOnly(before), "speed", "mots/min", period)
                      : "seulement des jeux"}
                  </dd>
                </div>
                <div>
                  <dt>Précision moyenne</dt>
                  <dd>{accuracy} <small>%</small></dd>
                  <dd className="vs">{compare(accuracy, before, "accuracy", "point", period)}</dd>
                </div>
                <div>
                  <dt>Temps de frappe</dt>
                  <dd>{practiceTime(sessions.reduce((sum, s) => sum + s.seconds, 0))}</dd>
                  <dd className="vs">{plural(sessions.length, "séance")}</dd>
                </div>
                <div>
                  <dt>Jours d'affilée</dt>
                  <dd>{streak.now}</dd>
                  <dd className="vs">record : {plural(streak.best, "jour")}</dd>
                </div>
              </dl>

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
                      max={Math.ceil((Math.max(fastest, goal) + 4) / 10) * 10}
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

              <KeysPanel physical={physical} weak={weak} onDrill={() => setDrill(weak.map((k) => k.char))} />

              <div className="duo">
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
                        size={rate * 5}
                        value={percent(rate)}
                      />
                    );
                  })}
                </section>
                <CalendarPanel days={calendar(all, now)} />
              </div>
            </>
          )}

          <div className="duo">
            <section className="panel">
              <h2>Ton parcours</h2>
              <p>Étoiles gagnées, sur 45 par chapitre</p>
              {COURSE.map((chapter, c) => {
                const won = LESSONS.filter((l) => l.chapter === c)
                  .reduce((sum, l) => sum + (stars[l.index] ?? 0), 0);
                return (
                  <Bar
                    key={chapter.name}
                    gold
                    label={`${c + 1}. ${chapter.name}`}
                    size={won / (chapter.lessons.length * 3)}
                    value={String(won)}
                  />
                );
              })}
            </section>
            <section className="panel">
              <h2>Tes records</h2>
              <dl className="records">
                <div>
                  <dt>Meilleure vitesse</dt>
                  <dd>{record ? `${record.speed} mots/min` : "—"}</dd>
                  <dd>
                    {record
                      ? `leçon ${record.lesson === TARGETED ? "ciblée" : record.lesson + 1}, le ${dateText(record.date)}`
                      : "termine un texte à 90 % de précision"}
                  </dd>
                </div>
                <div>
                  <dt>Plus longue série</dt>
                  <dd>{plural(streak.best, "jour")}</dd>
                  <dd>sans interruption</dd>
                </div>
                <div>
                  <dt>Touches tapées</dt>
                  <dd>{typedChars(all).toLocaleString("fr-FR")}</dd>
                  <dd>depuis le début</dd>
                </div>
                <div>
                  <dt>Leçons sans faute</dt>
                  <dd>{new Set(all.filter((s) => s.accuracy === 100).map((s) => s.lesson)).size}</dd>
                  <dd>à 100 % de précision</dd>
                </div>
              </dl>
            </section>
          </div>
          {sessions.length > 0 && <SessionsTable key={`${period}-${example}`} sessions={sessions} />}
        </div>
      </section>
    </Page>
  );
};

export default Progress;
