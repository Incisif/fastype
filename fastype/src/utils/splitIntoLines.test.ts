import { splitIntoLines } from "./splitIntoLines";

const words = (text: string, maxChars: number) =>
  splitIntoLines(text, maxChars).map((line) => line.map(({ word }) => word));

test("breaks lines when the next word doesn't fit", () => {
  expect(words("un deux trois", 8)).toEqual([["un", "deux"], ["trois"]]);
});

test("puts a word longer than the line on its own line", () => {
  expect(words("a anticonstitutionnellement b", 5)).toEqual([
    ["a"],
    ["anticonstitutionnellement"],
    ["b"],
  ]);
});

test("keeps the position of each word in the text", () => {
  const text = "un deux trois";
  splitIntoLines(text, 8)
    .flat()
    .forEach(({ word, startIndex }) => {
      expect(text.slice(startIndex, startIndex + word.length)).toBe(word);
    });
});
