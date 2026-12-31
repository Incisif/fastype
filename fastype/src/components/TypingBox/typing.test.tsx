import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import TypingBox from "./index";
import loginReducer from "../../features/user/userSlice";
import textReducer from "../../features/text/textSlice";
import statsReducer from "../../features/typingStats/typingStatsSlice";
import sessionReducer, {
  setSelectedLevel,
} from "../../features/typingSession/typingSessionSlice";

const setup = async (content: string) => {
  const texts = [{ content, title: "Test", difficulty: "easy", language: "fr" }];
  global.fetch = jest
    .fn()
    .mockResolvedValue({ ok: true, json: async () => texts });
  const store = configureStore({
    reducer: {
      login: loginReducer,
      texts: textReducer,
      stats: statsReducer,
      session: sessionReducer,
    },
  });
  store.dispatch(setSelectedLevel("easy"));
  render(
    <Provider store={store}>
      <TypingBox />
    </Provider>
  );
  await waitFor(() => expect(store.getState().texts.text).toBe(content));

  const box = screen
    .getByTestId("typing-box")
    .querySelector<HTMLElement>("[tabindex='0']")!;
  // fireEvent returns false when the handler called preventDefault.
  const press = (key: string, init = {}) =>
    fireEvent.keyDown(box, { key, ...init });
  return { store, press };
};

describe("TypingBox typing", () => {
  test("marks characters as correct or incorrect", async () => {
    const { store, press } = await setup("abc");
    press("a");
    press("x");
    expect(store.getState().session.charStatuses).toEqual({
      0: "correct",
      1: "incorrect",
    });
    expect(store.getState().stats.correctChars).toBe(1);
  });

  test.each(["Backspace", "Tab", "Escape", "ArrowLeft", "Shift", "F5"])(
    "ignores %s and leaves it to the browser",
    async (key) => {
      const { store, press } = await setup("abc");
      expect(press(key)).toBe(true);
      expect(store.getState().session.currentCharPosition).toBe(0);
      expect(store.getState().stats.startTime).toBeNull();
    }
  );

  test("ignores shortcuts but accepts AltGr characters", async () => {
    const { store, press } = await setup("@bc");
    expect(press("r", { ctrlKey: true })).toBe(true);
    expect(store.getState().session.currentCharPosition).toBe(0);
    press("@", { ctrlKey: true, altKey: true });
    expect(store.getState().stats.correctChars).toBe(1);
  });

  test.each(["e", "ê"])("accepts ê typed as dead key + %s", async (key) => {
    const { store, press } = await setup("êt");
    press("Dead");
    press(key);
    expect(store.getState().session.charStatuses[0]).toBe("correct");
  });

  test("rejects the base letter without a dead key", async () => {
    const { store, press } = await setup("êt");
    press("e");
    expect(store.getState().session.charStatuses[0]).toBe("incorrect");
  });

  test("lets Enter activate the result buttons once finished", async () => {
    const { store, press } = await setup("ab");
    press("a");
    press("b");
    expect(store.getState().session.isTypingComplete).toBe(true);

    const label = await screen.findByText("précision");
    const box = label.closest("[tabindex='0']")!;
    const button = box.querySelector("button")!;
    expect(fireEvent.keyDown(button, { key: "Enter" })).toBe(true);
  });

  test("scrolls from the fifth line, but not for the last two", async () => {
    // jsdom has no layout: the box is 0px wide, so each word gets its own line.
    const { store, press } = await setup("a b c d e f g");
    const type = (keys: string) => [...keys].forEach((key) => press(key));
    type("a b c d");
    expect(store.getState().session.translateY).toBe(0);
    type(" ");
    expect(store.getState().session.translateY).toBe(49);
    type("e f ");
    expect(store.getState().session.translateY).toBe(49);
  });
});
