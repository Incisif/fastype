import { fingerOf, strokeFor } from "./keyboardMap";
import { COURSE, isGame, knownKeys, LESSONS, TEST_TEXT } from "./lessons";

describe("le parcours", () => {
  it("compte 8 chapitres de 15 leçons", () => {
    expect(COURSE).toHaveLength(8);
    COURSE.forEach((chapter) => expect(chapter.lessons).toHaveLength(15));
    expect(LESSONS).toHaveLength(120);
  });

  it("n'utilise jamais une touche avant de l'avoir apprise", () => {
    const tooEarly = LESSONS.flatMap(({ index, text }) => {
      const known = new Set([...knownKeys(index), " "]);
      return [...new Set(text)].filter((c) => !known.has(c)).map((c) => `leçon ${index + 1} : ${c}`);
    });
    expect(tooEarly).toEqual([]);
  });

  it("fait travailler chaque nouvelle touche", () => {
    const forgotten = LESSONS.flatMap(({ index, keys, text }) =>
      [...keys].filter((c) => !text.includes(c)).map((c) => `leçon ${index + 1} : ${c}`)
    );
    expect(forgotten).toEqual([]);
  });

  it("n'utilise que des caractères présents sur le clavier", () => {
    const chars = new Set([...LESSONS.map((l) => l.text).join(""), ...TEST_TEXT]);
    expect([...chars].filter((c) => fingerOf[strokeFor(c).key] === undefined)).toEqual([]);
  });

  it("ne vise jamais moins vite d'un chapitre à l'autre", () => {
    COURSE.slice(1).forEach((chapter, i) => expect(chapter.goal).toBeGreaterThanOrEqual(COURSE[i].goal));
  });

  it("n'a pas d'espace en trop dans les mots des jeux", () => {
    LESSONS.filter((l) => isGame(l.kind)).forEach((l) => expect(l.text.split(" ")).not.toContain(""));
  });
});
