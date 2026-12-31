import { calculateWPM } from "./calculateTypingStats";

describe("calculateWPM", () => {
  test("counts five correct characters as one word", () => {
    expect(calculateWPM(250, 60)).toBe(50);
  });

  test("is 0 when nothing is correct or no time has elapsed", () => {
    expect(calculateWPM(0, 10)).toBe(0);
    expect(calculateWPM(100, 0)).toBe(0);
  });
});
