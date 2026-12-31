import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import Results from "./index";
import loginReducer from "../../features/user/userSlice";
import { ApiError, apiFetch } from "../../api/client";

jest.mock("../../api/client", () => ({
  ...jest.requireActual("../../api/client"),
  apiFetch: jest.fn(),
}));
const mockedFetch = apiFetch as jest.Mock;

const renderResults = () => {
  const store = configureStore({
    reducer: { login: loginReducer },
    preloadedState: {
      login: {
        user: { uid: "u1", email: null },
        message: null,
        rememberMe: false,
      },
    },
  });
  render(
    <Provider store={store}>
      <Results />
    </Provider>
  );
};

describe("Results page", () => {
  test("shows an error when the API fails", async () => {
    mockedFetch.mockRejectedValue(new ApiError(500, "boom"));
    renderResults();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Impossible de charger tes résultats"
    );
  });

  test("shows an empty state when the user has no session yet", async () => {
    mockedFetch.mockRejectedValue(new ApiError(404, "not found"));
    renderResults();
    expect(await screen.findByText(/Aucun entraînement/)).toBeInTheDocument();
  });

  test("lists sessions with their duration", async () => {
    mockedFetch.mockResolvedValue({
      json: async () => [
        {
          wpm: 42,
          accuracy: 97,
          date: new Date().toISOString(),
          timeInSecond: 75,
          level: "easy",
          textTitle: "Mon texte",
        },
      ],
    });
    renderResults();
    expect(await screen.findByText("Mon texte")).toBeInTheDocument();
    expect(screen.getByText(/1:15/)).toBeInTheDocument();
  });
});
