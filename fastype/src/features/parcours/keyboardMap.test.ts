import { guideFor, labelFor } from "./keyboardMap";

describe("guide du clavier AZERTY", () => {
  it.each([
    ["f", "F"],
    ["é", "é"],
    ["A", "Maj + A"],
    ["1", "Maj + 1"],
    ["?", "Maj + ?"],
    ["€", "Alt Gr + €"],
    ["ê", "^ puis E"],
    ["ï", "¨ puis I"],
  ])("explique comment taper %s", (char, label) => {
    expect(labelFor(char)).toBe(label);
  });

  it("tient Maj avec la main qui ne tape pas", () => {
    expect(guideFor("A")).toEqual({ keys: ["a", "maj-d"], finger: 0, helper: 9 });
    expect(guideFor("P")).toEqual({ keys: ["p", "maj-g"], finger: 9, helper: 0 });
  });

  it("montre l'accent, puis la lettre", () => {
    expect(guideFor("ê").keys).toEqual(["^"]);
    expect(guideFor("ê", true).keys).toEqual(["e"]);
    expect(guideFor("ë").keys).toEqual(["^", "maj-g"]);
  });
});
