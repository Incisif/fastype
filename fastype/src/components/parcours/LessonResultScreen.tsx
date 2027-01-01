import { isGame, LESSONS } from "../../features/parcours/lessons";
import { LessonResult, starsFor, TARGETED } from "../../features/parcours/progress";
import { GAME_INFO } from "./games/gameInfo";
import { drawCastle, drawCrab } from "./games/waveArt";
import ResultFacts from "./ResultFacts";
import SheetScreen from "./SheetScreen";
import { Stars } from "./Stars";
import { useLateFocus } from "./useLateFocus";

interface Props {
  /** Numéro de la leçon, ou TARGETED pour un entraînement ciblé. */
  index: number;
  result: LessonResult;
  onRestart: () => void;
  onNext?: () => void;
  onLeave: () => void;
}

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
  if (result.game?.record !== undefined) {
    const { hit, count } = result.game;
    const need = (rate: number) => Math.ceil(rate * count);
    return [
      `Il faut ${need(0.5)} pigeons pour continuer. Évite les fautes\u00a0: elles te volent du temps.`,
      `${hit} pigeons sauvés\u00a0! La deuxième étoile en demande ${need(0.8)}.`,
      `${hit} pigeons sauvés\u00a0! La troisième étoile en demande ${need(0.95)}.`,
      "Le chat repart avec une seule plume.",
    ][stars];
  }
  if (result.game && LESSONS[index].kind === "ricochets") {
    return [
      "Il faut 6 rebonds pour continuer. Lis le mot d'après pendant que tu tapes.",
      "C'est gagné. La deuxième étoile demande 11 rebonds.",
      "Joli lancer\u00a0! Atteins l'autre rive pour la troisième étoile.",
      "La pierre a traversé tout le lac.",
    ][stars];
  }
  if (result.game && LESSONS[index].kind === "fenetres") {
    return [
      "Il faut 13 fenêtres pour continuer. La précision d'abord.",
      "C'est gagné. La deuxième étoile demande 17 fenêtres.",
      "Presque tout le village\u00a0! La troisième étoile demande 20 fenêtres.",
      "Le village peut dormir tranquille.",
    ][stars];
  }
  if (result.game?.falls !== undefined) {
    return [
      "Trois plongeons, c'est trop. Va doucement\u00a0: une faute coûte une planche.",
      "Traversée réussie\u00a0! Un plongeon de moins donne la deuxième étoile.",
      "Un seul plongeon\u00a0! Reste au sec pour la troisième étoile.",
      "Le hérisson arrive au sec.",
    ][stars];
  }
  if (result.game) {
    return [
      result.game.castle === undefined
        ? "Il faut la moitié pour continuer. Vise d'abord la première lettre."
        : "Il faut sauver la moitié des mots. Évite les fautes\u00a0: chacune rapproche la vague.",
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

/** Le château tel qu'il est à la fin de « Avant la vague ». */
const Castle = ({ size, happy }: { size: number; happy: boolean }) => (
  <svg
    className="castle"
    viewBox="-16 0 340 190"
    aria-hidden="true"
    dangerouslySetInnerHTML={{
      __html: `<g transform="translate(190 176)">${drawCastle(size)}</g><g transform="translate(50 178) scale(1.1)">${drawCrab({ joy: happy ? 1 : 0, t: 0.17, look: 0.6 })}</g>`,
    }}
  />
);

const LessonResultScreen = ({ index, result, onRestart, onNext, onLeave }: Props) => {
  const main = useLateFocus();
  const targeted = index === TARGETED;
  const stars = starsFor(index, result);
  const advice = adviceFor(index, result, stars);
  const next = !targeted && stars ? LESSONS[index + 1] : undefined;

  return (
    <SheetScreen chapter={targeted ? 2 : LESSONS[index].chapter} className="result">
      {!targeted && (
        <div role="img" aria-label={`${stars} étoile${stars > 1 ? "s" : ""} sur 3`}>
          <Stars count={stars} className="big" />
        </div>
      )}
      <h1>{titleFor(index, result, stars)}</h1>
      <p className="tip" role="status">{advice}</p>
      {result.game?.castle !== undefined && <Castle size={result.game.castle} happy={stars > 0} />}
      <ResultFacts result={result} />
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
