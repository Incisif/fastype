import "@testing-library/jest-dom";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter, useLocation } from "react-router-dom";
import { LESSONS, TEST_TEXT } from "../../features/parcours/lessons";
import { EMPTY_PROGRESS, getProgress, saveProgress } from "../../features/parcours/progress";
import { store } from "../../store/store";
import Level from "../Level";
import Home from "./index";

const Address = () => <output data-testid="adresse">{useLocation().pathname}</output>;
const open = (page: JSX.Element) =>
  render(
    <Provider store={store}>
      <MemoryRouter>
        {page}
        <Address />
      </MemoryRouter>
    </Provider>
  );
const type = (text: string) => {
  const input = screen.getByRole("textbox");
  for (const value of text) fireEvent.input(input, { target: { value } });
};
const address = () => screen.getByTestId("adresse").textContent;

beforeEach(() => act(() => saveProgress(EMPTY_PROGRESS)));

describe("accueil", () => {
  test("un nouveau visiteur commence à la leçon 1", () => {
    open(<Home />);
    fireEvent.click(screen.getByRole("button", { name: "Commencer la leçon 1" }));
    expect(address()).toBe("/parcours/1");
  });

  test("un habitué continue son parcours", () => {
    act(() => saveProgress({ ...EMPTY_PROGRESS, stars: { 0: 3 }, open: 1 }));
    open(<Home />);
    fireEvent.click(screen.getByRole("button", { name: "Continuer le parcours" }));
    expect(address()).toBe("/parcours");
  });

  test("le mot d'essai félicite, sans rien enregistrer", () => {
    open(<Home />);
    type("bonjour");
    expect(screen.getByText(/^Bonjour ! 7 lettres en .* s, sans faute\.$/)).toBeInTheDocument();
    expect(getProgress()).toEqual(EMPTY_PROGRESS);
  });
});

describe("test de niveau", () => {
  test("taper vite et juste ouvre le dernier chapitre, sans donner d'étoiles", () => {
    open(<Level />);
    type(TEST_TEXT);
    const first = LESSONS.findIndex((lesson) => lesson.chapter === 7);
    expect(screen.getByRole("heading", { name: "Commence au chapitre 8" })).toBeInTheDocument();
    expect(getProgress()).toMatchObject({ from: first, open: first, stars: {} });
    fireEvent.click(screen.getByRole("button", { name: `Aller à la leçon ${first + 1}` }));
    expect(address()).toBe(`/parcours/${first + 1}`);
  });

  test("beaucoup d'erreurs envoient au début", () => {
    open(<Level />);
    for (const char of TEST_TEXT) type(`§${char}`);
    expect(screen.getByRole("heading", { name: "Commence au chapitre 1" })).toBeInTheDocument();
    expect(getProgress().open).toBe(0);
  });
});
