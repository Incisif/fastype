export interface WordWithIndex {
  word: string;
  startIndex: number;
}

// Splits a text into lines of at most maxChars characters (spaces included),
// keeping the position of each word in the text.
export const splitIntoLines = (
  text: string,
  maxChars: number
): WordWithIndex[][] => {
  const lines: WordWithIndex[][] = [];
  let lineLength = 0;
  let startIndex = 0;

  text.split(" ").forEach((word) => {
    const wordLength = word.length + 1;
    if (lines.length === 0 || lineLength + wordLength > maxChars) {
      lines.push([]);
      lineLength = 0;
    }
    lines[lines.length - 1].push({ word, startIndex });
    lineLength += wordLength;
    startIndex += wordLength;
  });

  return lines;
};
