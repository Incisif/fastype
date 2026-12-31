import { createAsyncThunk } from "@reduxjs/toolkit";
import { ApiError, apiFetch } from "../../api/client";
import { SessionStat } from "../../utils/sessionResults";

interface UpdateSessionStatsArgs {
  userId: string;
  sessionStats: Partial<SessionStat> & {
    totalChars: number;
    correctChars: number;
  };
}

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Une erreur inconnue est survenue";

export const updateSessionStatsThunk = createAsyncThunk(
  "stats/updateSessionStats",
  async (
    { userId, sessionStats }: UpdateSessionStatsArgs,
    { rejectWithValue }
  ) => {
    try {
      const response = await apiFetch(
        `/user/updateSessionStats/${encodeURIComponent(userId)}`,
        { method: "PUT", body: { sessionStats }, authenticated: true }
      );
      return await response.json();
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  }
);

export const fetchSessionStatsThunk = createAsyncThunk<
  SessionStat[],
  string,
  { rejectValue: string }
>("stats/fetchSessionStats", async (userId, { rejectWithValue }) => {
  try {
    const response = await apiFetch(
      `/user/getSessionStats/${encodeURIComponent(userId)}`,
      { authenticated: true }
    );
    return await response.json();
  } catch (error) {
    // The API answers 404 when the user hasn't completed any session yet.
    if (error instanceof ApiError && error.status === 404) return [];
    return rejectWithValue(errorMessage(error));
  }
});
