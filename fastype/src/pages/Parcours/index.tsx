import { CSSProperties, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { GameIcon } from "../../components/parcours/icons";
import Notice from "../../components/parcours/Notice";
import Page from "../../components/parcours/Page";
import Scene from "../../components/parcours/Scene";
import { Stars } from "../../components/parcours/Stars";
import { COURSE, isGame, Lesson, LESSONS } from "../../features/parcours/lessons";
import { currentLesson, isOpen, totalStars, useProgress } from "../../features/parcours/progress";
import { skyOf } from "../../features/parcours/scenery";
import { useRedirectNotice } from "../../hooks/useRedirectNotice";

const FIRST_NIGHT_CHAPTER = 7;

const labelOf = ({ index, name, cap }: Lesson, open: boolean, stars: number) => {
  const state = !open ? "Verrouillée" : stars ? `${stars} étoile${stars > 1 ? "s" : ""} sur 3` : "À faire";
  return `Leçon ${index + 1}, ${name}, ${cap}. ${state}`;
};

const Parcours = () => {
  const navigate = useNavigate();
  const progress = useProgress();
  const current = currentLesson(progress);
  const currentKey = useRef<HTMLButtonElement>(null);
  const { notice, clearNotice } = useRedirectNotice();
  const [message, setMessage] = useState(notice);
  const isNew = !progress.from && totalStars(progress) === 0;

  // On arrive directement sur la leçon à faire.
  useEffect(() => {
    if (current > 4) currentKey.current?.scrollIntoView?.({ block: "center" });
  }, [current]);

  const choose = (index: number) => {
    if (isOpen(progress, index)) navigate(`/parcours/${index + 1}`);
    else setMessage("Termine d'abord les leçons précédentes.");
  };

  const closeMessage = () => {
    setMessage("");
    clearNotice();
  };

  return (
    <Page>
      <h1 className="sr">Le parcours</h1>
      {isNew && (
        <div className="start" style={skyOf(0)}>
          <div className="wrap">
            <p>
              <strong>Tu sais déjà taper un peu ?</strong> Un court texte suffit pour trouver ton
              point de départ.
            </p>
            <button type="button" className="quiet" onClick={() => navigate("/niveau")}>
              Trouver mon niveau
            </button>
          </div>
        </div>
      )}
      {COURSE.map((chapter, c) => {
        const lessons = LESSONS.filter((lesson) => lesson.chapter === c);
        const done = lessons.filter((lesson) => progress.stars[lesson.index]).length;
        const plural = done > 1 ? "s" : "";
        const style = {
          ...skyOf(c),
          "--fg": c >= FIRST_NIGHT_CHAPTER ? "var(--white)" : "var(--ink)",
        } as CSSProperties;
        return (
          <section key={chapter.name} className="chapter" style={style}>
            <Scene chapter={c} lazy={c > 0} />
            <div className="wrap">
              <h2>{c + 1}. {chapter.name}</h2>
              <p className="place">{chapter.place}</p>
              <p className="meta">
                {done
                  ? `${done} leçon${plural} sur ${lessons.length} terminée${plural}`
                  : `${lessons.length} leçons`}
                . Objectif : {chapter.goal} mots par minute
              </p>
              <p className="intro">{chapter.intro}</p>
              <ol className="rowkeys">
                {lessons.map((lesson) => {
                  const { index, kind, cap, name } = lesson;
                  const stars = progress.stars[index] ?? 0;
                  const open = isOpen(progress, index);
                  const isCurrent = index === current && open;
                  return (
                    <li key={index}>
                      <button
                        type="button"
                        ref={isCurrent ? currentKey : undefined}
                        className={`cap ${isCurrent ? "current" : open ? "" : "locked"}`}
                        aria-label={labelOf(lesson, open, stars)}
                        aria-disabled={!open}
                        onClick={() => choose(index)}
                      >
                        <span>
                          {isGame(kind) ? <GameIcon kind={kind} open={open} /> : <b>{cap}</b>}
                          <small>{name}</small>
                          {stars > 0 && <Stars count={stars} />}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          </section>
        );
      })}
      <Notice text={message} onClose={closeMessage} />
    </Page>
  );
};

export default Parcours;
