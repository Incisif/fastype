import "@testing-library/jest-dom";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { ApiError, apiFetch } from "../../api/client";
import { setUser } from "../../features/user/userSlice";
import { store } from "../../store/store";
import Account from "./index";

const signOut = jest.fn(() => Promise.resolve());
jest.mock("firebase/compat/app", () => ({
  __esModule: true,
  default: { apps: [{}], auth: () => ({ signOut }) },
}));
jest.mock("firebase/compat/auth", () => ({}));
jest.mock("../../api/client", () => ({
  ...jest.requireActual("../../api/client"),
  apiFetch: jest.fn(),
}));
const api = apiFetch as jest.Mock;

beforeEach(() => {
  api.mockReset();
  signOut.mockClear();
  localStorage.setItem("fastype-parcours:u1", "{}");
  store.dispatch(setUser({ uid: "u1", email: "a@example.com" }));
  render(<Provider store={store}><Account /></Provider>);
});

test("rien n'est supprimé sans confirmation", () => {
  fireEvent.click(screen.getByRole("button", { name: "Supprimer mon compte" }));
  fireEvent.click(screen.getByRole("button", { name: "Annuler" }));
  expect(api).not.toHaveBeenCalled();
});

test("après confirmation, le compte est supprimé et oublié par le navigateur", async () => {
  api.mockResolvedValue({});
  fireEvent.click(screen.getByRole("button", { name: "Supprimer mon compte" }));
  fireEvent.click(screen.getByRole("button", { name: "Oui, tout effacer" }));
  await waitFor(() => expect(store.getState().login.user).toBeNull());
  expect(api).toHaveBeenCalledWith("/user/account/u1", { method: "DELETE", authenticated: true });
  expect(signOut).toHaveBeenCalled();
  await waitFor(() => expect(localStorage.getItem("fastype-parcours:u1")).toBeNull());
});

test("en cas d'échec, on reste connecté et on sait quoi faire", async () => {
  api.mockRejectedValue(new ApiError(401, ""));
  fireEvent.click(screen.getByRole("button", { name: "Supprimer mon compte" }));
  fireEvent.click(screen.getByRole("button", { name: "Oui, tout effacer" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Ta session a expiré");
  expect(store.getState().login.user?.uid).toBe("u1");
});
