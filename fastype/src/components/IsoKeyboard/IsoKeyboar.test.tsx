import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import sessionReducer, {
  TypingSessionState,
} from "../../features/typingSession/typingSessionSlice";
import textReducer, { TextState } from "../../features/text/textSlice";
import Keyboard from "./index";

interface RootState {
  session: TypingSessionState;
  texts: TextState;
}

interface KeyTest {
  char: string;
  testId: string;
  color: string;
}

const keyTests: KeyTest[] = [
  { char: "a", testId: "key-a", color: "var(--finger-left-pinky-color)" },
  { char: "b", testId: "key-b", color: "var(--finger-left-index-color)" },
  { char: "c", testId: "key-c", color: "var(--finger-left-middle-color)" },
  { char: "d", testId: "key-d", color: "var(--finger-left-middle-color)" },
  { char: "e", testId: "key-e", color: "var(--finger-left-middle-color)" },
  { char: "f", testId: "key-f", color: "var(--finger-left-index-color)" },
  { char: "g", testId: "key-g", color: "var(--finger-left-index-color)" },
  { char: "h", testId: "key-h", color: "var(--finger-right-index-color)" },
  { char: "i", testId: "key-i", color: "var(--finger-right-middle-color)" },
  { char: "j", testId: "key-j", color: "var(--finger-right-index-color)" },
  { char: "k", testId: "key-k", color: "var(--finger-right-middle-color)" },
  { char: "l", testId: "key-l", color: "var(--finger-right-ring-color)" },
  { char: "m", testId: "key-m", color: "var(--finger-right-pinky-color)" },
  { char: "n", testId: "key-n", color: "var(--finger-right-index-color)" },
  { char: "o", testId: "key-o", color: "var(--finger-right-ring-color)" },
  { char: "p", testId: "key-p", color: "var(--finger-right-pinky-color)" },
  { char: "q", testId: "key-q", color: "var(--finger-left-pinky-color)" },
  { char: "r", testId: "key-r", color: "var(--finger-left-index-color)" },
  { char: "s", testId: "key-s", color: "var(--finger-left-ring-color)" },
  { char: "t", testId: "key-t", color: "var(--finger-left-index-color)" },
  { char: "u", testId: "key-u", color: "var(--finger-right-index-color)" },
  { char: "v", testId: "key-v", color: "var(--finger-left-index-color)" },
  { char: "w", testId: "key-w", color: "var(--finger-left-pinky-color)" },
  { char: "x", testId: "key-x", color: "var(--finger-left-ring-color)" },
  { char: "y", testId: "key-y", color: "var(--finger-right-index-color)" },
  { char: "z", testId: "key-z", color: "var(--finger-left-ring-color)" },
  { char: " ", testId: "key-space", color: "var(--finger-thumb-color)" },
];

describe("Keyboard Component", () => {
  keyTests.forEach(({ char, testId, color }) => {
    it(`highlights the '${char}' key correctly`, () => {
      const initialState: RootState = {
        session: {
          isExiting: false,
          charStatuses: {},
          currentCharPosition: 0,
          isTypingComplete: false,
          translateY: 0,
          selectedLevel: null,
        },
        texts: {
          text: char,
          title: "",
          status: "idle",
          error: null,
        },
      };

      const store = configureStore({
        reducer: {
          session: sessionReducer,
          texts: textReducer,
        },
        preloadedState: initialState,
      });

      render(
        <Provider store={store}>
          <Keyboard />
        </Provider>
      );

      const highlightedKey = screen.getByTestId(testId);
      expect(highlightedKey).toHaveAttribute("fill", color);
    });
  });
});
