import { KeyboardEvent, useState } from "react";
import { useSelector } from "react-redux";
import { RootState, useAppDispatch } from "../../store/store";
import {
  setCharStatus,
  setCurrentCharPosition,
  setIsTypingComplete,
  setTranslateY,
} from "../../features/typingSession/typingSessionSlice";
import {
  setEndingTime,
  setIsFirstChar,
  setStartTime,
  updateCharsTyped,
  updateCorrectChars,
} from "../../features/typingStats/typingStatsSlice";
import { WordWithIndex } from "../../utils/splitIntoLines";
import {
  isExpectedCharacter,
  isTypedCharacter,
} from "../../utils/typingInput";

// Must match the height of a CharBox plus the LineContainer margin.
const LINE_HEIGHT = 49;

// The text scrolls from the fifth line on, except for the last two lines.
const isScrollingLine = (lineIndex: number, lineCount: number) =>
  lineIndex >= 4 && lineIndex < lineCount - 2;

// Handles each typed character: status, timing, scrolling and completion.
const useTypingInput = (lines: WordWithIndex[][]) => {
  const dispatch = useAppDispatch();
  const text = useSelector((state: RootState) => state.texts.text);
  const isFirstChar = useSelector(
    (state: RootState) => state.stats.isFirstChar
  );
  const { charStatuses, currentCharPosition, isTypingComplete, translateY } =
    useSelector((state: RootState) => state.session);
  const [isDeadKey, setIsDeadKey] = useState(false);

  return (event: KeyboardEvent) => {
    // Keys pressed on a button inside the box must keep their native behavior.
    if (event.target !== event.currentTarget) return;
    if (isTypingComplete || text.length === 0) return;

    if (event.key === "Dead") {
      setIsDeadKey(true);
      return;
    }
    if (!isTypedCharacter(event)) return;

    event.preventDefault();

    if (isFirstChar) {
      dispatch(setStartTime(Date.now()));
      dispatch(setIsFirstChar(false));
    }

    const nextPosition = currentCharPosition + 1;
    if (nextPosition === text.length) {
      dispatch(setEndingTime(Date.now()));
      dispatch(setIsTypingComplete(true));
    }

    const isCorrect = isExpectedCharacter(
      event.key,
      text.charAt(currentCharPosition),
      isDeadKey
    );
    setIsDeadKey(false);

    dispatch(updateCharsTyped(nextPosition));
    if (isCorrect) dispatch(updateCorrectChars(1));
    dispatch(
      setCharStatus({
        ...charStatuses,
        [currentCharPosition]: isCorrect ? "correct" : "incorrect",
      })
    );
    dispatch(setCurrentCharPosition(nextPosition));

    const nextLine = lines.findIndex(
      ([firstWord]) => firstWord.startIndex === nextPosition
    );
    if (isScrollingLine(nextLine, lines.length)) {
      dispatch(setTranslateY(translateY + LINE_HEIGHT));
    }
  };
};

export default useTypingInput;
