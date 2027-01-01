import "@testing-library/jest-dom";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { LESSONS } from "../../../features/parcours/lessons";
import FlyingGame from "./FlyingGame";
import GameScreen from "./GameScreen";

const lesson = LESSONS[14];

describe("écran de jeu", () => {
  afterEach(() => Reflect.deleteProperty(window, "visualViewport"));

  test("se resserre quand le clavier du téléphone couvre la page, puis se rouvre", () => {
    const view = Object.assign(new EventTarget(), { height: window.innerHeight, scale: 1 });
    Object.defineProperty(window, "visualViewport", { value: view, configurable: true });
    window.scrollTo = jest.fn();
    const { container } = render(
      <GameScreen lesson={lesson} live="0 / 20" paused={false} onBack={() => {}}>jeu</GameScreen>
    );
    const resize = (height: number) =>
      act(() => {
        view.height = height;
        view.dispatchEvent(new Event("resize"));
      });
    const section = container.querySelector(".game");
    expect(section).not.toHaveClass("tight");
    resize(window.innerHeight - 60);
    expect(section).not.toHaveClass("tight");
    resize(400);
    expect(section).toHaveClass("tight");
    expect(section).toHaveStyle({ "--visible": "400px" });
    resize(window.innerHeight);
    expect(section).not.toHaveClass("tight");
  });

  test("une erreur est signalée un court instant", () => {
    jest.useFakeTimers();
    const { container } = render(<FlyingGame lesson={lesson} onEnd={() => {}} onBack={() => {}} />);
    fireEvent.input(screen.getByRole("textbox"), { target: { value: "#" } });
    expect(container.querySelector(".field")).toHaveClass("oops");
    act(() => void jest.advanceTimersByTime(400));
    expect(container.querySelector(".field")).not.toHaveClass("oops");
    jest.useRealTimers();
  });
});
