import { LESSONS } from "../../../features/parcours/lessons";
import { Session } from "../../../features/parcours/progress";
import { streaks, textsOnly, typedChars } from "../../../features/parcours/stats";
import { dateText, plural } from "./format";

/** Les records depuis le début, quelle que soit la période choisie. */
const RecordsPanel = ({ sessions, now }: { sessions: Session[]; now: number }) => {
  const fastest = textsOnly(sessions)
    .filter((s) => s.accuracy >= 90)
    .reduce<Session | null>((best, s) => (!best || s.speed > best.speed ? s : best), null);
  const perfect = sessions.filter((s) => s.accuracy === 100 && LESSONS[s.lesson]);
  const records = [
    {
      label: "Meilleure vitesse",
      value: fastest ? `${fastest.speed} mots/min` : "—",
      note: fastest
        ? `${LESSONS[fastest.lesson] ? `leçon ${fastest.lesson + 1}` : "touches ciblées"}, le ${dateText(fastest.date)}`
        : "termine un texte à 90 % de précision",
    },
    {
      label: "Plus longue série",
      value: plural(streaks(sessions, now).best, "jour"),
      note: "sans interruption",
    },
    {
      label: "Touches tapées",
      value: typedChars(sessions).toLocaleString("fr-FR"),
      note: "depuis le début",
    },
    {
      label: "Leçons sans faute",
      value: new Set(perfect.map((s) => s.lesson)).size,
      note: "à 100 % de précision",
    },
  ];

  return (
    <section className="panel">
      <h2>Tes records</h2>
      <p>Depuis le début</p>
      <dl className="records">
        {records.map(({ label, value, note }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
            <dd>{note}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};

export default RecordsPanel;
