import { useEffect } from "react";
import { useSelector } from "react-redux";
import { RootState, useAppDispatch } from "../../store/store";
import { updateSessionStatsThunk } from "../../features/typingStats/statsThunk";
import { setStatsUpdated } from "../../features/typingStats/typingStatsSlice";
import { calculateDurationInSeconds } from "../../utils/calculateTypingStats";

// Saves the session once, when the text is finished and its score is known.
const useSaveSession = () => {
  const dispatch = useAppDispatch();
  const uid = useSelector((state: RootState) => state.login.user?.uid) ?? "";
  const textTitle = useSelector((state: RootState) => state.texts.title);
  const { isTypingComplete, selectedLevel } = useSelector(
    (state: RootState) => state.session
  );
  const {
    wpm,
    accuracy,
    totalChars,
    correctChars,
    startTime,
    endingTime,
    statsUpdated,
  } = useSelector((state: RootState) => state.stats);

  useEffect(() => {
    if (!isTypingComplete || wpm === 0 || accuracy === 0 || statsUpdated) {
      return;
    }
    dispatch(
      updateSessionStatsThunk({
        userId: uid,
        sessionStats: {
          totalChars,
          correctChars,
          date: new Date().toISOString(),
          timeInSecond: calculateDurationInSeconds(
            startTime,
            endingTime ?? null
          ),
          wpm,
          accuracy,
          level: selectedLevel ?? undefined,
          textTitle,
        },
      })
    );
    dispatch(setStatsUpdated(true));
  }, [
    dispatch,
    uid,
    textTitle,
    isTypingComplete,
    selectedLevel,
    wpm,
    accuracy,
    totalChars,
    correctChars,
    startTime,
    endingTime,
    statsUpdated,
  ]);
};

export default useSaveSession;
