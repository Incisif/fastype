import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import Results from "./index";
import loginReducer from "../../features/user/userSlice";
import { ApiError, apiFetch } from "../../api/client";

jest.mock("../../api/client", () => ({
  ...jest.requireActual("../../api/client"),
  apiFetch: jest.fn(),
}));
const mockedFetch = apiFetch as jest.Mock;

const training = (values = {}) => ({
  wpm: 42,
  accuracy: 97,
  date: new Date().toISOString(),
  timeInSecond: 75,
  totalChars: 100,
  correctChars: 97,
  level: "easy",
  textTitle: "Mon texte",
  ...values,
});

const renderResults = () => {
  const store = configureStore({
    reducer: { login: loginReducer },
    preloadedState: {
      login: { user: { uid: "u1", email: null }, message: null, rememberMe: false },
    },
  });
  render(
    <Provider store={store}>
      <MemoryRouter>
        <Results />
      </MemoryRouter>
    </Provider>
  );
};

describe("page « Mes entraînements »", () => {
  test("propose de réessayer quand l'API échoue", async () => {
    mockedFetch.mockRejectedValueOnce(new ApiError(500, "boom"));
    renderResults();
    expect(await screen.findByRole("alert")).toHaveTextContent("Impossible de charger tes résultats");

    mockedFetch.mockResolvedValueOnce({ json: async () => [training()] });
    fireEvent.click(screen.getByText("Réessayer"));
    expect(await screen.findByText("Mon texte (Débutant)")).toBeInTheDocument();
  });

  test("invite à commencer quand il n'y a encore aucun texte", async () => {
    mockedFetch.mockRejectedValue(new ApiError(404, "not found"));
    renderResults();
    expect(await screen.findByText(/Aucun entraînement/)).toBeInTheDocument();
  });

  test("montre les moyennes de la période, et tout l'historique avec « Tout »", async () => {
    const old = new Date(Date.now() - 100 * 24 * 3600 * 1000).toISOString();
    mockedFetch.mockResolvedValue({
      json: async () => [
        training(),
        training({ date: old, wpm: 20, textTitle: "Ancien", level: undefined }),
      ],
    });
    renderResults();
    expect(await screen.findByText("Mon texte (Débutant)")).toBeInTheDocument();
    expect(screen.queryByText("Ancien")).not.toBeInTheDocument();

    fireEvent.click(screen.getByText("Tout"));
    expect(screen.getByText("Ancien")).toBeInTheDocument();
    expect(screen.getByText("2 textes")).toBeInTheDocument();
  });
});
