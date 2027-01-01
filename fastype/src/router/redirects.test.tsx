import "@testing-library/jest-dom";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { LESSONS } from "../features/parcours/lessons";
import { EMPTY_PROGRESS, saveProgress } from "../features/parcours/progress";
import { logout, setUser } from "../features/user/userSlice";
import Home from "../pages/Home";
import Lesson from "../pages/Lesson";
import Parcours from "../pages/Parcours";
import { store } from "../store/store";
import ProtectedRoute from "./ProtectedRoute";

const USER = { uid: "u1", email: "a@exemple.test", firstName: "Ana", lastName: "", profilePictureUrl: "" };
const Private = () => <h1>Page privée</h1>;

const open = (address: string) =>
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[address]}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/parcours" element={<Parcours />} />
          <Route path="/parcours/:number" element={<Lesson />} />
          <Route path="/training" element={<ProtectedRoute component={Private} />} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );

beforeEach(() =>
  act(() => {
    saveProgress(EMPTY_PROGRESS);
    store.dispatch(logout());
  })
);

describe("renvois expliqués", () => {
  test("une leçon verrouillée dit laquelle terminer d'abord", () => {
    act(() => saveProgress({ ...EMPTY_PROGRESS, stars: { 0: 3 }, open: 1 }));
    open("/parcours/12");
    const text = "La leçon 12 est encore verrouillée. Termine d'abord la leçon 2.";
    expect(screen.getByText(text)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Fermer" }));
    expect(screen.queryByText(text)).not.toBeInTheDocument();
  });

  test.each(["999", "abc", "0"])("l'adresse /parcours/%s dit que la leçon n'existe pas", (number) => {
    open(`/parcours/${number}`);
    expect(
      screen.getByText(`Cette leçon n'existe pas. Le parcours en compte ${LESSONS.length}.`)
    ).toBeInTheDocument();
  });

  test("toucher une leçon verrouillée affiche aussi le message", () => {
    open("/parcours");
    expect(screen.queryByRole("button", { name: "Fermer" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^Leçon 5,/ }));
    expect(screen.getByText("Termine d'abord les leçons précédentes.")).toBeInTheDocument();
  });

  test("sans compte, l'accueil explique qu'il faut se connecter, jusqu'à la connexion", () => {
    open("/training");
    expect(screen.getByText(/^Cette page demande un compte\./)).toBeInTheDocument();
    act(() => void store.dispatch(setUser(USER)));
    expect(screen.queryByText(/^Cette page demande un compte\./)).not.toBeInTheDocument();
  });

  test("le message de l'accueil se ferme", async () => {
    open("/training");
    fireEvent.click(screen.getByRole("button", { name: "Fermer" }));
    await waitFor(() =>
      expect(screen.queryByText(/^Cette page demande un compte\./)).not.toBeInTheDocument()
    );
  });

  test("se déconnecter ramène à l'accueil sans message", () => {
    act(() => void store.dispatch(setUser(USER)));
    open("/training");
    expect(screen.getByRole("heading", { name: "Page privée" })).toBeInTheDocument();
    act(() => void store.dispatch(logout()));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Apprends à taper");
    expect(screen.queryByText(/^Cette page demande un compte\./)).not.toBeInTheDocument();
  });
});
