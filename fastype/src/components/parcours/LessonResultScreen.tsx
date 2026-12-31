import { useEffect, useRef } from "react";
import { isGame, LESSONS } from "../../features/parcours/lessons";
import { LessonResult, starsFor, TARGETED } from "../../features/parcours/progress";
import { GAME_INFO } from "./games/gameInfo";
import SheetScreen from "./SheetScreen";
import { Stars } from "./Stars";

interface Props {
  /** Numéro de la leçon, ou TARGETED pour un entraînement ciblé. */
  index: number;
  result: LessonResult;
  onRestart: () => void;
  onNext?: () => void;
  onLeave: () => void;
}

const FOCUS_DELAY = 500;

const duration = (seconds: number) => {
  const total = Math.round(seconds);
  if (total < 60) return `${total} s`;
  return `${Math.floor(total / 60)} min ${String(total % 60).padStart(2, "0")}`;
};

const adviceFor = (index: number, result: LessonResult, stars: number) => {
  if (index === TARGETED) {
    return result.accuracy >= 95
      ? "Ces touches rentrent. Reviens demain pour les garder en main."
      : "Continue doucement : la précision d'abord, la vitesse suivra.";
  }
  const { goal } = LESSONS[index];
  if (result.race) {
    if (stars === 3) return "Tu bats le lièvre, avec précision.";
    if (stars === 2) return "Tu bats le lièvre ! La troisième étoile demande 95 % de précision.";
    return `Le lièvre arrive premier. Il roule à ${goal} mots par minute.`;
  }
  if (result.game) {
    return [
      "Il faut la moitié pour continuer. Vise d'abord la première lettre.",
      "C'est gagné. La deuxième étoile demande 80 % de réussite.",
      "Très bien ! La troisième étoile demande 95 % de réussite.",
      "Presque rien ne t'a échappé.",
    ][stars];
  }
  if (stars === 1) return "Ralentis un peu : la deuxième étoile demande 95 % de précision.";
  if (stars === 2) return `Très précis ! La troisième étoile demande ${goal} mots par minute.`;
  return "Précis et assez rapide : cette leçon est acquise.";
};

const titleFor = (index: number, result: LessonResult, stars: number) => {
  if (index === TARGETED) return "Entraînement terminé";
  if (!stars) return "Encore un essai";
  if (result.race) return result.race.won ? "Course gagnée !" : "Course terminée";
  return index === LESSONS.length - 1 ? "Parcours terminé !" : `Leçon ${index + 1} terminée`;
};

const LessonResultScreen = ({ index, result, onRestart, onNext, onLeave }: Props) => {
  const main = useRef<HTMLButtonElement>(null);
  const targeted = index === TARGETED;
  const stars = starsFor(index, result);
  const advice = adviceFor(index, result, stars);
  const next = !targeted && stars ? LESSONS[index + 1] : undefined;
  const missed = Object.entries(result.keys)
    .filter(([, [, bad]]) => bad > 0)
    .sort(([, a], [, b]) => b[1] - a[1])
    .slice(0, 4);

  // Petit délai : la dernière frappe ne doit pas lancer la leçon suivante.
  useEffect(() => {
    const timer = setTimeout(() => main.current?.focus({ preventScroll: true }), FOCUS_DELAY);
    return () => clearTimeout(timer);
  }, []);

  return (
    <SheetScreen chapter={targeted ? 2 : LESSONS[index].chapter} className="result">
      {!targeted && (
        <div role="img" aria-label={`${stars} étoile${stars > 1 ? "s" : ""} sur 3`}>
          <Stars count={stars} className="big" />
        </div>
      )}
      <h1>{titleFor(index, result, stars)}</h1>
      <p className="tip" role="status">{advice}</p>
      <dl className="facts">
        {result.game ? (
          <div>
            <dt>{result.game.unit}</dt>
            <dd>{result.game.hit} / {result.game.count}</dd>
          </div>
        ) : (
          <div>
            <dt>mots par minute</dt>
            <dd>{result.speed}</dd>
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
      <div className="cta">
        {next && onNext && (
          <button type="button" className="go" ref={main} onClick={onNext}>
            Leçon suivante : {isGame(next.kind) ? GAME_INFO[next.kind].title : next.cap}
          </button>
        )}
        <button
          type="button"
          className={next ? "quiet" : "go"}
          ref={next ? undefined : main}
          onClick={onRestart}
        >
          Recommencer
        </button>
        <button type="button" className="quiet" onClick={onLeave}>
          {targeted ? "Voir mes progrès" : "Voir le parcours"}
        </button>
      </div>
    </SheetScreen>
  );
};

export default LessonResultScreen;
