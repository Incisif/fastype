import "@testing-library/jest-dom";
import { fireEvent, render } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { LESSONS } from "../../../features/parcours/lessons";
import { store } from "../../../store/store";
import FlyingGame from "./FlyingGame";
import { balloonSpeed } from "./gameInfo";
import * as progress from "../../../features/parcours/progress";

const lesson = LESSONS[14];

const withSpeed = (speed: number) => {
  const session = { lesson: 0, date: 0, speed, accuracy: 100, seconds: 60, keys: {} };
  jest.spyOn(progress, "getProgress").mockReturnValue({
    ...progress.getProgress(),
    sessions: Array(5).fill(session),
  });
};

afterEach(() => jest.restoreAllMocks());

describe("Montgolfières", () => {
  test("restent proches de l'objectif, même après des leçons faciles tapées vite", () => {
    withSpeed(80);
    expect(balloonSpeed(8)).toBe(20);
    expect(balloonSpeed(25)).toBeLessThan(80);
    jest.restoreAllMocks();
    withSpeed(2);
    expect(balloonSpeed(8)).toBe(8);
  });

  test("montrent un seul mot en cours, avec la lettre à taper", () => {
    const { container } = render(
      <Provider store={store}>
        <MemoryRouter>
          <FlyingGame lesson={lesson} onEnd={() => {}} onBack={() => {}} />
        </MemoryRouter>
      </Provider>
    );
    expect(container.querySelector(".aim")).toBeNull();
    const word = container.querySelector(".flying span")?.textContent ?? "";
    const input = container.querySelector("input, textarea") as HTMLInputElement;
    fireEvent.input(input, { target: { value: word[0] } });
    expect(container.querySelector(".field")).toHaveClass("aiming");
    expect(container.querySelectorAll(".aim")).toHaveLength(1);
    const aimed = container.querySelector(".aim span") as HTMLElement;
    expect(aimed.querySelector("u")).toHaveTextContent(word[0]);
    expect(aimed.querySelector("b")).toHaveTextContent(aimed.textContent?.[1] ?? "?");
  });
});
