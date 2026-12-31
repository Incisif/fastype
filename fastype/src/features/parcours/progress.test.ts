import { LESSONS } from "./lessons";
import {
  chapterForLevel, currentLesson, EMPTY_PROGRESS, gameStars, getProgress, isOpen, LessonResult,
  saveProgress, starsFor, TARGETED, withResult, withStart,
} from "./progress";

const result = (values: Partial<LessonResult> = {}): LessonResult => ({
  seconds: 30, accuracy: 100, speed: 50, keys: { f: [5, 0] }, ...values,
});

describe("étoiles", () => {
  it("demande la précision d'abord, puis la vitesse", () => {
    expect(starsFor(0, result({ accuracy: 94 }))).toBe(1);
    expect(starsFor(0, result({ accuracy: 95, speed: LESSONS[0].goal - 1 }))).toBe(2);
    expect(starsFor(0, result({ accuracy: 95, speed: LESSONS[0].goal }))).toBe(3);
  });

  it("donne une étoile à la course même si le lièvre gagne", () => {
    expect(starsFor(27, result({ race: { won: false } }))).toBe(1);
    expect(starsFor(27, result({ race: { won: true }, accuracy: 90 }))).toBe(2);
    expect(starsFor(27, result({ race: { won: true } }))).toBe(3);
  });

  it("n'en donne pas sous la moitié des cibles", () => {
    expect([9, 10, 16, 19].map((hit) => gameStars(hit, 20))).toEqual([0, 1, 2, 3]);
  });
});

describe("progression", () => {
  it("ouvre la leçon suivante", () => {
    const next = withResult(EMPTY_PROGRESS, 0, result(), 1);
    expect(next.stars).toEqual({ 0: 3 });
    expect(isOpen(next, 1)).toBe(true);
    expect(isOpen(next, 2)).toBe(false);
    expect(currentLesson(next)).toBe(1);
  });

  it("garde le meilleur score", () => {
    const best = withResult(EMPTY_PROGRESS, 0, result(), 1);
    const next = withResult(best, 0, result({ accuracy: 50 }), 2);
    expect(next.stars[0]).toBe(3);
    expect(next.sessions).toHaveLength(2);
  });

  it("n'ouvre rien après un jeu raté ou un entraînement ciblé", () => {
    const lost = result({ game: { stars: 0, hit: 2, count: 20, unit: "ballons" } });
    expect(withResult(EMPTY_PROGRESS, 4, lost, 1).open).toBe(0);
    const targeted = withResult(EMPTY_PROGRESS, TARGETED, result(), 1);
    expect(targeted.stars).toEqual({});
    expect(targeted.sessions).toHaveLength(1);
  });

  it("ne dépasse pas la dernière leçon", () => {
    expect(withResult(EMPTY_PROGRESS, 119, result(), 1).open).toBe(119);
  });

  it("commence là où le test de niveau le conseille", () => {
    expect(chapterForLevel({ speed: 60, accuracy: 70 })).toBe(0);
    expect(chapterForLevel({ speed: 60, accuracy: 98 })).toBe(7);
    const start = withStart(EMPTY_PROGRESS, 60, 1);
    expect(currentLesson(start)).toBe(60);
    expect(isOpen(start, 3)).toBe(true);
  });

  it("enregistre dans le navigateur et reprend ce qu'un autre onglet a écrit", () => {
    saveProgress(withResult(EMPTY_PROGRESS, 0, result(), 1));
    const [key] = Object.keys(localStorage);
    expect(JSON.parse(localStorage.getItem(key) as string).stars).toEqual({ 0: 3 });

    localStorage.setItem(key, JSON.stringify({ stars: { 0: 3, 1: 2 }, open: 2, from: 0, sessions: [] }));
    window.dispatchEvent(new StorageEvent("storage", { key }));
    expect(getProgress().open).toBe(2);

    localStorage.setItem(key, "pas du JSON");
    window.dispatchEvent(new StorageEvent("storage", { key }));
    expect(getProgress()).toEqual(EMPTY_PROGRESS);
  });
});
