import { useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faForward, faRedo } from "@fortawesome/free-solid-svg-icons";
import { RootState, useAppDispatch } from "../../store/store";
import { selectText } from "../../features/text/textSlice";
import { fetchTexts } from "../../features/text/textThunk";
import { setSelectedLevel } from "../../features/typingSession/typingSessionSlice";
import { setTotalChars } from "../../features/typingStats/typingStatsSlice";
import useSessionControls from "../../hooks/useSessionControls";
import CardLevelSelect from "../LevelSelector";
import Loader from "../Loader";
import ProgressBar from "../ProgressBar";
import StartTypingSignal from "../StartTypingSignal";
import TypingResultDisplay from "../TypingResultDisplay";
import TypedText from "./TypedText";
import useSaveSession from "./useSaveSession";
import useTextLines from "./useTextLines";
import useTypingInput from "./useTypingInput";
import {
  NextButton,
  RedoButton,
  SelectedLevelButton,
  SlideButtonIconContainer,
  TypingBoxContainer,
  TypingBoxWrapper,
} from "./styles";
import EasyLogo from "../../assets/easy_icon.webp";
import MediumLogo from "../../assets/medium_icon.webp";
import HardLogo from "../../assets/hard_icon.webp";

const HARD_LEVEL = { logo: HardLogo, color: "var(--level-hard-color)" };
const LEVELS: Record<string, { logo: string; color: string }> = {
  easy: { logo: EasyLogo, color: "var(--level-easy-color)" },
  medium: { logo: MediumLogo, color: "var(--level-medium-color)" },
  hard: HARD_LEVEL,
};

const TypingBox: React.FC = () => {
  const dispatch = useAppDispatch();
  const typingBoxRef = useRef<HTMLDivElement>(null);

  const text = useSelector(selectText);
  const loadingStatus = useSelector((state: RootState) => state.texts.status);
  const { currentCharPosition, isTypingComplete, selectedLevel } = useSelector(
    (state: RootState) => state.session
  );
  const { totalChars, correctChars, startTime, endingTime } = useSelector(
    (state: RootState) => state.stats
  );

  const lines = useTextLines(text, typingBoxRef);
  const handleKeyDown = useTypingInput(lines);
  const { handleReset, handleNext } = useSessionControls(typingBoxRef);
  useSaveSession();

  useEffect(() => {
    if (loadingStatus === "succeeded") typingBoxRef.current?.focus();
  }, [loadingStatus]);

  useEffect(() => {
    dispatch(fetchTexts(selectedLevel));
  }, [dispatch, selectedLevel]);

  useEffect(() => {
    if (text) dispatch(setTotalChars(text.length));
  }, [text, dispatch]);

  const level = LEVELS[selectedLevel ?? "hard"] ?? HARD_LEVEL;

  return (
    <TypingBoxWrapper data-testid="typing-box">
      <TypingBoxContainer
        ref={typingBoxRef}
        onKeyDown={handleKeyDown}
        tabIndex={0}
      >
        {selectedLevel === null ? (
          <CardLevelSelect />
        ) : (
          loadingStatus === "loading" && <Loader data-testid="loader" />
        )}
        {isTypingComplete && endingTime !== undefined ? (
          <TypingResultDisplay
            totalChars={totalChars}
            correctChars={correctChars}
            startTime={startTime}
            endTime={endingTime}
            typingBoxRef={typingBoxRef}
          />
        ) : (
          <TypedText lines={lines} />
        )}
        <ProgressBar
          totalChars={totalChars}
          currentCharPosition={currentCharPosition}
        />
      </TypingBoxContainer>
      <StartTypingSignal $shouldExit={startTime != null} />
      <RedoButton onClick={handleReset} aria-label="Bouton recommencer">
        <SlideButtonIconContainer>
          <FontAwesomeIcon icon={faRedo} />
        </SlideButtonIconContainer>
      </RedoButton>
      <NextButton onClick={handleNext} aria-label="Bouton prochain texte">
        <SlideButtonIconContainer>
          <FontAwesomeIcon icon={faForward} />
        </SlideButtonIconContainer>
      </NextButton>
      <SelectedLevelButton
        onClick={() => dispatch(setSelectedLevel(null))}
        $backgroundColor={level.color}
        aria-label="Bouton selection des niveaux"
      >
        <SlideButtonIconContainer>
          <img src={level.logo} alt="Selected Level" />
        </SlideButtonIconContainer>
      </SelectedLevelButton>
    </TypingBoxWrapper>
  );
};

export default TypingBox;
