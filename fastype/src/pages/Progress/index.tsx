import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import LessonResultScreen from "../../components/parcours/LessonResultScreen";
import Page from "../../components/parcours/Page";
import SheetScreen from "../../components/parcours/SheetScreen";
import CalendarPanel from "../../components/parcours/stats/CalendarPanel";
import CoursePanel from "../../components/parcours/stats/CoursePanel";
import Figures from "../../components/parcours/stats/Figures";
import FingersPanel from "../../components/parcours/stats/FingersPanel";
import { plural, practiceTime } from "../../components/parcours/stats/format";
import { Flame, Gauge, Stopwatch, Target } from "../../components/parcours/stats/icons";
import KeysPanel from "../../components/parcours/stats/KeysPanel";
import { compare, periodTitle, splitByPeriod } from "../../components/parcours/stats/period";
import PeriodPicker from "../../components/parcours/stats/PeriodPicker";
import RecordsPanel from "../../components/parcours/stats/RecordsPanel";
import ScoreCharts from "../../components/parcours/stats/ScoreCharts";
import SessionsTable from "../../components/parcours/stats/SessionsTable";
import Summit from "../../components/parcours/stats/Summit";
import SyncNote from "../../components/parcours/stats/SyncNote";
import WeakKeys from "../../components/parcours/stats/WeakKeys";
import TextLesson from "../../components/parcours/TextLesson";
import { COURSE, isGame, LESSONS } from "../../features/parcours/lessons";
import {
  currentLesson, getProgress, saveProgress, Session, TARGETED, TypingResult,
  useProgress, withResult,
} from "../../features/parcours/progress";
import {
  average, buildDrill, calendar, countKeys, exampleSessions, startOfDay, streaks, textsOnly,
  weakKeys,
} from "../../features/parcours/stats";

const LAKE = 2;

// « Séances » et « Clavier » dépendent de la période, les autres vues non.
const VIEWS = [
  { id: "keys", label: "Clavier", byPeriod: true },
  { id: "activity", label: "Activité", byPeriod: false },
  { id: "sessions", label: "Séances", byPeriod: true },
  { id: "course", label: "Ton parcours", byPeriod: false },
  { id: "records", label: "Tes records", byPeriod: false },
];

const nameOf = (session: Session) => {
  const lesson = LESSONS[session.lesson];
  if (!lesson) return "Touches ciblées";
  return `${lesson.index + 1}. ${isGame(lesson.kind) ? lesson.name : `${lesson.cap} : ${lesson.name}`}`;
};

/** Un exercice fabriqué avec les touches les plus ratées. */
const Drill = ({ chars, onLeave }: { chars: string[]; onLeave: () => void }) => {
  const newText = () => buildDrill(chars, getProgress().open);
  const [text, setText] = useState(newText);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<TypingResult | null>(null);
  // Le bouton qui ouvre l'exercice est plus bas dans la page.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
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
  const [chosenView, setChosenView] = useState("keys");
  const [drill, setDrill] = useState<string[] | null>(null);
  const now = Date.now();
  const today = startOfDay(now);

  const all = useMemo(
    () => (example ? exampleSessions(today) : progress.sessions),
    [example, today, progress.sessions]
  );
  const { sessions, before } = useMemo(
    () => splitByPeriod(all, period, today),
    [all, period, today]
  );
  const { chars, physical, fingers } = useMemo(() => countKeys(sessions), [sessions]);

  if (drill) {
    return (
      <Page>
        <Drill chars={drill} onLeave={() => setDrill(null)} />
      </Page>
    );
  }

  const next = currentLesson(progress) + 1;
  if (!all.length) {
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

  const texts = textsOnly(sessions);
  const speed = average(texts, "speed");
  const accuracy = average(sessions, "accuracy");
  const streak = streaks(all, now);
  const current = LESSONS[example ? all[all.length - 1].lesson : currentLesson(progress)];
  const weak = weakKeys(chars);
  const stars: Record<number, number> = example
    ? Object.fromEntries(all.map((s) => [s.lesson, s.accuracy >= 95 ? 3 : 2]))
    : progress.stars;
  const passed = LESSONS.filter((l) => stars[l.index]);
  const views = VIEWS.filter((v) => sessions.length || !v.byPeriod);
  const view = views.some((v) => v.id === chosenView) ? chosenView : views[0].id;

  return (
    <Page>
      <section className="stats board">
        <Summit title="Mes progrès">
          <p className="journey">
            <strong>{passed.length} / {LESSONS.length} leçons réussies</strong>{" "}
            <span>Chapitre {current.chapter + 1} : {COURSE[current.chapter].name}</span>
          </p>
          <div className="steps" aria-hidden="true">
            {COURSE.map((chapter, c) => {
              const done = passed.filter((l) => l.chapter === c).length;
              return (
                <i key={chapter.name}>
                  <u style={{ width: `${(done / chapter.lessons.length) * 100}%` }} />
                </i>
              );
            })}
          </div>
          {example ? (
            <p className="demo">
              Ce sont des données d'exemple.{" "}
              <button type="button" className="quiet" onClick={() => setExample(false)}>
                Revenir à mes résultats
              </button>
            </p>
          ) : (
            <SyncNote />
          )}
        </Summit>

        <div className="wrap">
          <div className="shead">
            <h2>{periodTitle(period)}</h2>
            <PeriodPicker value={period} onChange={setPeriod} />
          </div>

          {!sessions.length ? (
            <section className="nothing">
              <h2>Aucune séance sur cette période</h2>
              <p>Choisis « Tout » pour revoir tes séances plus anciennes.</p>
            </section>
          ) : (
            <>
              <Figures
                items={[
                  {
                    icon: <Gauge speed={speed} />,
                    label: "Vitesse moyenne",
                    value: texts.length ? speed : "—",
                    unit: texts.length ? "mots/min" : undefined,
                    note: texts.length
                      ? compare(speed, textsOnly(before), "speed", "mots/min", period)
                      : "Seulement des jeux",
                  },
                  {
                    icon: <Target />,
                    label: "Précision moyenne",
                    value: accuracy,
                    unit: "%",
                    note: compare(accuracy, before, "accuracy", "point", period),
                  },
                  {
                    icon: <Stopwatch />,
                    label: "Temps de frappe",
                    value: practiceTime(sessions.reduce((sum, s) => sum + s.seconds, 0)),
                    note: plural(sessions.length, "séance"),
                  },
                  {
                    icon: <Flame />,
                    label: "Jours d'affilée",
                    value: streak.now,
                    note: `Record : ${plural(streak.best, "jour")}`,
                  },
                ]}
              />
              <div className="analysis">
                <ScoreCharts
                  key={`${period}-${example}`}
                  sessions={sessions}
                  timed={texts}
                  goal={current.goal}
                />
                <WeakKeys
                  weak={weak}
                  onDrill={() => setDrill(weak.map((k) => k.char))}
                  next={next}
                  onNext={() => navigate(`/parcours/${next}`)}
                />
              </div>
            </>
          )}

          <div className="tabs views" role="group" aria-label="Détail des statistiques">
            {views.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={id === view}
                aria-controls="detail"
                onClick={() => setChosenView(id)}
              >
                {label}
              </button>
            ))}
          </div>
          <div id="detail">
            {view === "keys" && (
              <div className="keys">
                <KeysPanel physical={physical} weak={weak} />
                <FingersPanel fingers={fingers} />
              </div>
            )}
            {view === "activity" && <CalendarPanel days={calendar(all, now)} />}
            {view === "sessions" && (
              <SessionsTable
                key={`${period}-${example}`}
                sessions={sessions}
                heading="Leçon"
                nameOf={nameOf}
              />
            )}
            {view === "course" && <CoursePanel stars={stars} />}
            {view === "records" && <RecordsPanel sessions={all} now={now} />}
          </div>
        </div>
      </section>
    </Page>
  );
};

export default Progress;
