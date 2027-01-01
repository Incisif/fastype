import "@testing-library/jest-dom";
import { configureStore } from "@reduxjs/toolkit";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { LESSONS } from "../../features/parcours/lessons";
import { EMPTY_PROGRESS, getProgress, saveProgress } from "../../features/parcours/progress";
import loginReducer from "../../features/user/userSlice";
import Parcours from "../Parcours";
import Progress from "../Progress";
import Lesson from "./index";

const open = (path: string) =>
  render(
    <Provider store={configureStore({ reducer: { login: loginReducer } })}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/parcours" element={<Parcours />} />
          <Route path="/parcours/:number" element={<Lesson />} />
          <Route path="/progres" element={<Progress />} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );

const type = (text: string) => {
  const input = screen.getByRole("textbox");
  for (const value of text) fireEvent.input(input, { target: { value } });
};

beforeEach(() => {
  window.scrollTo = jest.fn();
  act(() => saveProgress(EMPTY_PROGRESS));
});

describe("page d'une leçon", () => {
  it("enregistre le résultat et ouvre la leçon suivante", () => {
    open("/parcours/1");
    type(LESSONS[0].text);
    expect(screen.getByText("Leçon 1 terminée")).toBeInTheDocument();
    expect(getProgress().stars[0]).toBe(3);
    expect(getProgress().sessions).toHaveLength(1);

    fireEvent.click(screen.getByText(/^Leçon suivante/));
    expect(screen.getByText("Leçon 2. La barre espace")).toBeInTheDocument();
  });

  it("n'avance pas sur une mauvaise touche et compte une seule faute", () => {
    open("/parcours/1");
    type("xx" + LESSONS[0].text);
    expect(screen.getByText("95 %")).toBeInTheDocument();
    expect(getProgress().sessions[0].keys.f[1]).toBe(1);
  });

  it("recommence à zéro", () => {
    open("/parcours/1");
    type("ff");
    fireEvent.click(screen.getByText("Recommencer"));
    type(LESSONS[0].text.slice(2));
    expect(screen.queryByText("Leçon 1 terminée")).toBeNull();
  });

  it("renvoie vers la carte si la leçon est verrouillée ou n'existe pas", () => {
    open("/parcours/40");
    expect(screen.getByText("Le parcours")).toBeInTheDocument();
    const locked = screen.getByRole("button", { name: /^Leçon 2,.*Verrouillée/ });
    fireEvent.click(locked);
    expect(screen.getByText("Termine d'abord les leçons précédentes.")).toBeInTheDocument();
  });
});

describe("page des progrès", () => {
  it("propose un exemple tant qu'il n'y a pas de séance", () => {
    open("/progres");
    fireEvent.click(screen.getByText("Voir un exemple"));
    expect(screen.getByText(/données d'exemple/)).toBeInTheDocument();
    expect(getProgress().sessions).toHaveLength(0);
    fireEvent.click(screen.getByText("M'entraîner sur ces touches"));
    expect(screen.getByText("Tes touches à retravailler")).toBeInTheDocument();
  });
});
