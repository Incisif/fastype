import { Session } from "./progress";
import {
  average, buildDrill, byDay, calendar, countKeys, exampleSessions, streaks, weakKeys,
} from "./stats";

const at = (day: number, hour = 18) => new Date(2026, 9, day, hour).getTime();
const session = (values: Partial<Session> = {}): Session => ({
  date: at(20), lesson: 0, speed: 20, accuracy: 90, seconds: 60, keys: { f: [10, 0] }, game: false, ...values,
});

describe("statistiques du parcours", () => {
  it("donne plus de poids aux textes longs", () => {
    const short = session({ speed: 10, keys: { f: [10, 0] } });
    const long = session({ speed: 40, keys: { f: [20, 0] } });
    expect(average([short, long], "speed")).toBe(30);
    expect(average([], "speed")).toBe(0);
  });

  it("regroupe les séances d'un même jour", () => {
    const points = byDay([session({ date: at(21) }), session({ date: at(20, 8) }), session({ date: at(20) })], "speed");
    expect(points.map((p) => new Date(p.date).getDate())).toEqual([20, 21]);
  });

  it("compte les jours d'affilée, même au changement d'heure du 25 octobre", () => {
    const list = [24, 25, 26].map((day) => session({ date: at(day) }));
    expect(streaks(list, at(27))).toEqual({ now: 3, best: 3 });
    expect(streaks(list, at(28))).toEqual({ now: 0, best: 3 });
    expect(streaks([], at(28))).toEqual({ now: 0, best: 0 });
  });

  it("réunit les caractères d'une même touche et d'un même doigt", () => {
    const { physical, fingers } = countKeys([session({ keys: { e: [8, 2], ê: [1, 1], d: [5, 0] } })]);
    expect(physical.e).toEqual([9, 3]);
    expect(fingers[2]).toEqual([14, 3]);
  });

  it("ne juge une touche qu'après assez de frappes", () => {
    const weak = weakKeys({ a: [1, 2], b: [8, 2], c: [50, 2], " ": [5, 5], d: [99, 1] });
    expect(weak.map((k) => k.char)).toEqual(["b", "c"]);
  });

  it("affiche 12 semaines qui finissent aujourd'hui", () => {
    const days = calendar([session({ seconds: 800 })], at(20));
    expect(new Date(days[0].date).getDay()).toBe(1);
    expect(days[days.length - 1]).toMatchObject({ seconds: 800, step: 4 });
    expect(new Set(days.map((d) => d.date)).size).toBe(days.length);
  });

  it("fabrique un exercice avec les touches demandées", () => {
    const words = buildDrill(["b", "z"], 60).split(" ");
    expect(words).toHaveLength(14);
    words.forEach((word) => expect(word).toMatch(/[bz]/));
    // Aucun mot connu au tout début : on répète la touche.
    expect(buildDrill(["f"], 0)).toContain("ff f");
  });

  it("produit un exemple qui s'arrête aujourd'hui", () => {
    const list = exampleSessions(at(20));
    expect(new Date(list[list.length - 1].date).getDate()).toBe(20);
    expect(list.length).toBeGreaterThan(30);
  });
});
