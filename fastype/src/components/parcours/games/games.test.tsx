import "@testing-library/jest-dom";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { GameKind, LESSONS } from "../../../features/parcours/lessons";
import { store } from "../../../store/store";
import { GameProps } from "./gameInfo";
import MemoryGame from "./MemoryGame";
import RaceGame from "./RaceGame";

const onEnd = jest.fn();

const play = (Game: (props: GameProps) => JSX.Element, kind: GameKind, text: string) => {
  const lesson = { ...LESSONS.find((l) => l.kind === kind)!, text };
  const { container } = render(
    <Provider store={store}>
      <MemoryRouter>
        <Game lesson={lesson} onEnd={onEnd} onBack={() => {}} />
      </MemoryRouter>
    </Provider>
  );
  return { container, lesson };
};

const type = (text: string) => {
  const input = screen.getByRole("textbox");
  for (const value of text) fireEvent.input(input, { target: { value } });
};
const wait = (ms: number) => act(() => jest.advanceTimersByTime(ms));

beforeEach(() => {
  jest.useFakeTimers();
  onEnd.mockClear();
});
afterEach(() => jest.useRealTimers());

describe("Mémoire", () => {
  const shown = (container: HTMLElement) => container.querySelector(".memo .word")?.textContent ?? "";

  test("cache le mot après un moment, sauf en pause", () => {
    const { container } = play(MemoryGame, "memoire", "lune");
    expect(shown(container)).toBe("lune");
    fireEvent.blur(screen.getByRole("textbox"));
    wait(10000);
    expect(shown(container)).toBe("lune");
    fireEvent.focus(screen.getByRole("textbox"));
    wait(10000);
    expect(shown(container)).toBe("••••");
  });

  test("une erreur montre la lettre attendue, et le mot ne compte plus", () => {
    const { container } = play(MemoryGame, "memoire", "lune");
    type("lx");
    expect(shown(container)).toBe("lu••");
    expect(screen.getByRole("status")).toHaveTextContent("Regarde encore");
    type("une");
    wait(1000);
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(onEnd.mock.calls[0][0]).toMatchObject({ accuracy: 80, game: { hit: 0, count: 1, stars: 0 } });
  });

  test("sans erreur, tous les mots comptent", () => {
    const { container } = play(MemoryGame, "memoire", "lune mer");
    for (let i = 0; i < 2; i++) {
      type(shown(container));
      expect(screen.getByRole("status")).toHaveTextContent("Bravo !");
      wait(1000);
    }
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(onEnd.mock.calls[0][0]).toMatchObject({ accuracy: 100, game: { hit: 2, count: 2, stars: 3 } });
  });
});

describe("La course", () => {
  const TEXT = "un petit velo";

  test("taper plus vite que le lièvre fait gagner", () => {
    play(RaceGame, "course", TEXT);
    type(TEXT);
    expect(onEnd.mock.calls[0][0]).toMatchObject({ accuracy: 100, race: { won: true } });
  });

  test("le lièvre attend la première lettre, puis gagne si on traîne", () => {
    const { lesson } = play(RaceGame, "course", TEXT);
    const hareTime = ((TEXT.length * 12) / lesson.goal) * 1000;
    wait(5 * hareTime);
    expect(screen.queryByText("Le lièvre est devant")).toBeNull();
    type(TEXT[0]);
    wait(hareTime + 1000);
    expect(screen.getByText("Le lièvre est devant")).toBeInTheDocument();
    type(TEXT.slice(1));
    expect(onEnd.mock.calls[0][0]).toMatchObject({ race: { won: false } });
  });
});
