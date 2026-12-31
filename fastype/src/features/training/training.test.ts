import { cleanText, pickText } from "./training";

describe("textes de l'entraînement libre", () => {
  it("remplace ce qu'un clavier AZERTY ne tape pas directement", () => {
    expect(cleanText("L’œuvre\u200b\u00a0: « Été » – 3 €…  ")).toBe("L'oeuvre : \" Ete \" - 3 €...".replace("Ete", "Eté"));
    expect(cleanText("forêt, maïs, ça (où) @ 50%")).toBe("forêt, maïs, ça (où) @ 50%");
    expect(cleanText("bien 👍 joué")).toBe("bien joué");
  });

  it("ne redonne pas le même texte quand il y en a un autre", () => {
    const texts = ["a", "b"].map((title) => ({ title, content: title, difficulty: "easy" }));
    expect(pickText(texts, texts[0])).toBe(texts[1]);
    expect(pickText([texts[0]], texts[0])).toBe(texts[0]);
  });
});
