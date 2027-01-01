import "@testing-library/jest-dom";
import { configureStore } from "@reduxjs/toolkit";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { EMPTY_PROGRESS, saveProgress, Session } from "../../features/parcours/progress";
import loginReducer from "../../features/user/userSlice";
import Progress from "./index";

const DAY = 24 * 3600 * 1000;
const session = (values: Partial<Session> = {}): Session => ({
  date: Date.now(), lesson: 1, speed: 20, accuracy: 100, seconds: 60,
  keys: { f: [20, 0], j: [14, 6] }, game: false, ...values,
});

const open = (sessions: Session[], stars: Record<number, number> = {}) => {
  act(() => saveProgress({ ...EMPTY_PROGRESS, open: 3, stars, sessions }));
  render(
    <Provider store={configureStore({ reducer: { login: loginReducer } })}>
      <MemoryRouter>
        <Progress />
      </MemoryRouter>
    </Provider>
  );
};
const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

describe("page « Mes progrès »", () => {
  it("montre une seule vue à la fois et garde la période choisie", () => {
    open([session()], { 0: 3, 1: 2 });
    expect(screen.getByText("2 / 120 leçons réussies")).toBeInTheDocument();
    expect(screen.getByText("Tes touches")).toBeInTheDocument();

    press("7 jours");
    press("Tes records");
    expect(screen.queryByText("Tes touches")).not.toBeInTheDocument();
    expect(screen.getByText("leçon 2", { exact: false })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tes records" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Bilan sur 7 jours")).toBeInTheDocument();

    press("Ton parcours");
    expect(screen.getByText("1. Premiers repères").closest(".barrow")).toHaveTextContent(/5$/);
  });

  it("garde le parcours et les records quand la période est vide", () => {
    open([session({ date: Date.now() - 100 * DAY })]);
    expect(screen.getByText("Aucune séance sur cette période")).toBeInTheDocument();
    const views = screen.getByRole("group", { name: "Détail des statistiques" });
    expect(within(views).getAllByRole("button").map((b) => b.textContent)).toEqual([
      "Activité", "Ton parcours", "Tes records",
    ]);

    press("Tout");
    expect(screen.getByText("Tes touches")).toBeInTheDocument();
  });

  it("ouvre la précision quand il n'y a que des jeux, et propose la suite sans touche à revoir", () => {
    open([session({ game: true, keys: { f: [20, 0] } })]);
    expect(screen.getByRole("button", { name: "Précision" })).toHaveAttribute("aria-pressed", "true");
    press("Vitesse");
    expect(screen.getByText(/Termine un texte/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Continuer avec la leçon/ })).toBeInTheDocument();
  });
});
