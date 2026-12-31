import "@testing-library/jest-dom";
import { configureStore } from "@reduxjs/toolkit";
import { fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { ApiError, apiFetch } from "../../api/client";
import loginReducer from "../../features/user/userSlice";
import Training from "./index";

jest.mock("../../api/client", () => ({
  ...jest.requireActual("../../api/client"),
  apiFetch: jest.fn(),
}));
const mockedFetch = apiFetch as jest.Mock;

const TEXTS = [
  { title: "Un", content: "le chat", difficulty: "easy" },
  { title: "Deux", content: "Bonjour.", difficulty: "hard " },
];

const open = () =>
  render(
    <Provider
      store={configureStore({
        reducer: { login: loginReducer },
        preloadedState: {
          login: { user: { uid: "u1", email: null }, message: null, rememberMe: false },
        },
      })}
    >
      <MemoryRouter>
        <Training />
      </MemoryRouter>
    </Provider>
  );

const type = (text: string) => {
  const input = screen.getByRole("textbox");
  for (const value of text) fireEvent.input(input, { target: { value } });
};

beforeEach(() => {
  mockedFetch.mockReset();
  mockedFetch.mockResolvedValueOnce({ json: async () => TEXTS });
});

describe("entraînement libre", () => {
  test("envoie le résultat du texte au compte", async () => {
    mockedFetch.mockResolvedValue({ json: async () => ({}) });
    open();
    fireEvent.click(screen.getByText("Débutant"));
    expect(await screen.findByText("Un")).toBeInTheDocument();
    type("lxe chat");
    expect(await screen.findByText(/Résultat enregistré/)).toBeInTheDocument();

    const [path, options] = mockedFetch.mock.calls[1];
    expect(path).toBe("/user/updateSessionStats/u1");
    expect(options.body.sessionStats).toMatchObject({
      totalChars: 7, correctChars: 6, accuracy: 85, level: "easy", textTitle: "Un",
    });
  });

  test("permet de renvoyer un résultat qui n'est pas parti", async () => {
    mockedFetch.mockRejectedValueOnce(new ApiError(500, "boom"));
    open();
    fireEvent.click(screen.getByText("Expert"));
    expect(await screen.findByText("Deux")).toBeInTheDocument();
    type("Bonjour.");
    expect(await screen.findByText(/n'a pas pu être enregistré/)).toBeInTheDocument();

    mockedFetch.mockResolvedValueOnce({ json: async () => ({}) });
    fireEvent.click(screen.getByText("Réessayer"));
    expect(await screen.findByText(/Résultat enregistré/)).toBeInTheDocument();
    expect(mockedFetch.mock.calls[2]).toEqual(mockedFetch.mock.calls[1]);
  });

  test("propose de réessayer quand les textes ne chargent pas", async () => {
    mockedFetch.mockReset();
    mockedFetch.mockRejectedValueOnce(new ApiError(500, "boom"));
    open();
    fireEvent.click(screen.getByText("Débutant"));
    expect(await screen.findByRole("alert")).toHaveTextContent("n'ont pas pu être chargés");

    mockedFetch.mockResolvedValueOnce({ json: async () => TEXTS });
    fireEvent.click(screen.getByText("Réessayer"));
    expect(await screen.findByText("Un")).toBeInTheDocument();
  });

  test("dit quand un niveau n'a aucun texte", async () => {
    open();
    fireEvent.click(screen.getByText("Intermédiaire"));
    expect(await screen.findByText("Aucun texte à ce niveau")).toBeInTheDocument();
  });
});
