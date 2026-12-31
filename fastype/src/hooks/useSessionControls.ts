import { RefObject } from "react";
import { useSelector } from "react-redux";
import { RootState, useAppDispatch } from "../store/store";
import { fetchTexts } from "../features/text/textThunk";
import {
  resetSession,
  setExiting,
  setTranslateY,
} from "../features/typingSession/typingSessionSlice";
import {
  resetTypingStats,
  setIsFirstChar,
} from "../features/typingStats/typingStatsSlice";

const EXIT_ANIMATION_MS = 1000;

// Restart the current text or move on to another one, once the exit animation is over.
const useSessionControls = (typingBoxRef: RefObject<HTMLDivElement>) => {
  const dispatch = useAppDispatch();
  const selectedLevel = useSelector(
    (state: RootState) => state.session.selectedLevel
  );

  const restart = (withNewText: boolean) => {
    dispatch(setExiting(true));
    setTimeout(() => {
      dispatch(resetSession());
      dispatch(resetTypingStats());
      dispatch(setTranslateY(0));
      if (withNewText) dispatch(fetchTexts(selectedLevel));
      dispatch(setExiting(false));
      dispatch(setIsFirstChar(true));
      typingBoxRef.current?.focus();
    }, EXIT_ANIMATION_MS);
  };

  return {
    handleReset: () => restart(false),
    handleNext: () => restart(true),
  };
};

export default useSessionControls;
