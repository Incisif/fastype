import {
  buildMonthlyData,
  buildWeeklyData,
  calculateProgress,
  groupSessionsByDay,
} from "./sessionResults";

const now = new Date(2024, 2, 20, 12);
const session = (daysAgo: number, wpm: number, accuracy = 90) => ({
  wpm,
  accuracy,
  date: new Date(2024, 2, 20 - daysAgo, 10).toISOString(),
  timeInSecond: 60,
  level: "easy",
  textTitle: "Test",
});

test("progress compares the last 7 days with everything before", () => {
  const recent = Array.from({ length: 8 }, () => session(1, 50));
  expect(calculateProgress([...recent, session(20, 30)], now).wpm).toBe(20);
});

test("progress is 0 when there is nothing to compare", () => {
  expect(calculateProgress([session(1, 50)], now).wpm).toBe(0);
  expect(calculateProgress([session(20, 50)], now).wpm).toBe(0);
});

test("weekly data averages each day and repeats the last known value", () => {
  const data = buildWeeklyData([session(2, 40), session(2, 60)], now);
  expect(data.map(({ wpm }) => wpm)).toEqual([0, 0, 0, 0, 50, 50, 50]);
});

test("monthly data is chronological and drops older sessions", () => {
  const data = buildMonthlyData(
    [session(1, 60), session(10, 40), session(40, 10)],
    now
  );
  expect(data.map(({ wpm }) => wpm)).toEqual([40, 60]);
});

test("sessions are grouped by local day, most recent first", () => {
  const late = { ...session(0, 1), date: new Date(2024, 2, 20, 0, 30).toISOString() };
  const groups = groupSessionsByDay([session(1, 2), late]);
  expect(Object.keys(groups)).toEqual(["2024-03-20", "2024-03-19"]);
});
