import { calculateAverage } from "./calculateTypingStats";

export interface SessionStat {
  wpm: number;
  accuracy: number;
  date: string;
  timeInSecond: number;
  level: string;
  textTitle: string;
}

export interface ChartPoint {
  date: Date;
  wpm: number;
  accuracy: number;
}

type Scores = Pick<SessionStat, "wpm" | "accuracy">;

const average = (sessions: Scores[]): Scores => ({
  wpm: calculateAverage(
    sessions.reduce((sum, { wpm }) => sum + wpm, 0),
    sessions.length
  ),
  accuracy: calculateAverage(
    sessions.reduce((sum, { accuracy }) => sum + accuracy, 0),
    sessions.length
  ),
});

const daysBefore = (date: Date, days: number) => {
  const result = new Date(date);
  result.setDate(result.getDate() - days);
  return result;
};

// YYYY-MM-DD in the user's time zone, so a late session stays on the right day.
export const localDay = (date: Date) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");

export const groupSessionsByDay = (sessions: SessionStat[]) => {
  const groups: Record<string, SessionStat[]> = {};
  [...sessions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .forEach((session) => {
      const day = localDay(new Date(session.date));
      (groups[day] ??= []).push(session);
    });
  return groups;
};

// Last 7 days compared with everything before. 0 when one side has no session,
// since there is nothing to compare.
export const calculateProgress = (sessions: SessionStat[], now: Date) => {
  const limit = daysBefore(now, 7);
  const recent = sessions.filter((s) => new Date(s.date) >= limit);
  const previous = sessions.filter((s) => new Date(s.date) < limit);
  if (recent.length === 0 || previous.length === 0) {
    return { wpm: 0, accuracy: 0 };
  }

  const recentAverage = average(recent);
  const previousAverage = average(previous);
  return {
    wpm: recentAverage.wpm - previousAverage.wpm,
    accuracy: recentAverage.accuracy - previousAverage.accuracy,
  };
};

// One averaged point per day. Days without a session repeat the previous day.
export const buildWeeklyData = (
  sessions: SessionStat[],
  now: Date
): ChartPoint[] => {
  const byDay = groupSessionsByDay(sessions);
  let last: Scores = { wpm: 0, accuracy: 0 };
  return Array.from({ length: 7 }, (_, index) => {
    const date = daysBefore(now, 6 - index);
    const daySessions = byDay[localDay(date)];
    if (daySessions) last = average(daySessions);
    return { date, ...last };
  });
};

export const buildMonthlyData = (
  sessions: SessionStat[],
  now: Date
): ChartPoint[] => {
  const limit = daysBefore(now, 30);
  return sessions
    .map(({ date, wpm, accuracy }) => ({ date: new Date(date), wpm, accuracy }))
    .filter(({ date }) => date >= limit && date <= now)
    .sort((a, b) => a.date.getTime() - b.date.getTime());
};

export const buildResults = (sessions: SessionStat[], now = new Date()) => ({
  average: average(sessions),
  progress: calculateProgress(sessions, now),
  groupedSessions: groupSessionsByDay(sessions),
  weeklyData: buildWeeklyData(sessions, now),
  monthlyData: buildMonthlyData(sessions, now),
});
