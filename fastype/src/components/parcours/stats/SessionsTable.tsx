import { useState } from "react";
import { Session } from "../../../features/parcours/progress";
import { dateText, practiceTime } from "./format";

const PAGE = 10;

interface Props<T extends Session> {
  /** De la plus ancienne à la plus récente. */
  sessions: T[];
  /** Titre de la colonne qui nomme chaque séance. */
  heading: string;
  nameOf: (session: T) => string;
}

const SessionsTable = <T extends Session>({ sessions, heading, nameOf }: Props<T>) => {
  const [shown, setShown] = useState(PAGE);
  const rows = [...sessions].reverse();

  return (
    <section className="panel">
      <h2>Tes séances</h2>
      <div className="tablewrap" tabIndex={0} role="region" aria-label="Tableau des séances">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>{heading}</th>
              <th className="num">Mots/min</th>
              <th className="num">Précision</th>
              <th className="num">Durée</th>
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, shown).map((session, i) => (
              <tr key={rows.length - i}>
                <td>{dateText(session.date)}</td>
                <td>{nameOf(session)}</td>
                <td className="num">{session.game ? "jeu" : session.speed}</td>
                <td className="num">{session.accuracy} %</td>
                <td className="num">{practiceTime(session.seconds)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {shown < rows.length && (
        <button type="button" className="quiet" onClick={() => setShown(shown + PAGE)}>
          Voir plus de séances
        </button>
      )}
    </section>
  );
};

export default SessionsTable;
