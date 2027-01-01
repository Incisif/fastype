import { LessonResult } from "../../features/parcours/progress";

const duration = (seconds: number) => {
  const total = Math.round(seconds);
  if (total < 60) return `${total} s`;
  return `${Math.floor(total / 60)} min ${String(total % 60).padStart(2, "0")}`;
};

/** Vitesse, précision, durée, puis les touches à retravailler. */
const ResultFacts = ({ result }: { result: LessonResult }) => {
  const missed = Object.entries(result.keys)
    .filter(([, [, bad]]) => bad > 0)
    .sort(([, a], [, b]) => b[1] - a[1])
    .slice(0, 4);

  return (
    <>
      <dl className="facts">
        {result.game ? (
          <div>
            <dt>{result.game.unit}</dt>
            <dd>
              {result.game.record === undefined ? `${result.game.hit} / ${result.game.count}` : result.game.hit}
            </dd>
          </div>
        ) : (
          <div>
            <dt>mots par minute</dt>
            <dd>{result.speed}</dd>
          </div>
        )}
        {result.game?.record !== undefined && (
          <div>
            <dt>ton record</dt>
            <dd>{result.game.record}</dd>
          </div>
        )}
        <div>
          <dt>de précision</dt>
          <dd>{result.accuracy} %</dd>
        </div>
        <div>
          <dt>durée</dt>
          <dd>{duration(result.seconds)}</dd>
        </div>
      </dl>
      {missed.length > 0 && (
        <div className="missed">
          <span>À retravailler</span>
          {missed.map(([char]) => (
            <kbd key={char}>{char === " " ? "Espace" : char}</kbd>
          ))}
        </div>
      )}
    </>
  );
};

export default ResultFacts;
