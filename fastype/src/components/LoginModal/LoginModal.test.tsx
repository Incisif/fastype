import "@testing-library/jest-dom";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { ApiError, apiFetch } from "../../api/client";
import loginReducer from "../../features/user/userSlice";
import LoginModal from "./index";

const auth = {
  setPersistence: jest.fn(() => Promise.resolve()),
  signInWithEmailAndPassword: jest.fn(),
  sendPasswordResetEmail: jest.fn(() => Promise.resolve()),
};
jest.mock("firebase/compat/app", () => ({
  __esModule: true,
  default: { apps: [{}], auth: Object.assign(() => auth, { Auth: { Persistence: { LOCAL: "local", SESSION: "session" } } }) },
}));
jest.mock("firebase/compat/auth", () => ({}));
jest.mock("../../api/client", () => ({
  ...jest.requireActual("../../api/client"),
  apiFetch: jest.fn(),
}));

const onClose = jest.fn();
const open = () =>
  render(
    <Provider store={configureStore({ reducer: { login: loginReducer } })}>
      <LoginModal onClose={onClose} initialMode="login" />
    </Provider>
  );
const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const submit = (name: string) =>
  fireEvent.click(screen.getAllByRole("button", { name }).find((b) => b.getAttribute("type") === "submit")!);

beforeEach(() => {
  jest.clearAllMocks();
  auth.signInWithEmailAndPassword.mockResolvedValue({ user: { uid: "u1", email: "a@b.fr", metadata: {} } });
});

test("la fenêtre a un nom, et se ferme avec la croix, Échap ou un clic à côté", () => {
  open();
  const dialog = screen.getByRole("dialog", { name: "Se connecter" });
  fireEvent.click(screen.getByRole("button", { name: "Fermer" }));
  fireEvent(dialog, new Event("cancel", { cancelable: true }));
  fireEvent.mouseDown(dialog);
  expect(onClose).toHaveBeenCalledTimes(3);
  fireEvent.mouseDown(screen.getByLabelText("Email"));
  expect(onClose).toHaveBeenCalledTimes(3);
});

test("un champ vide ou faux est expliqué, et reçoit le curseur", () => {
  open();
  submit("Se connecter");
  expect(screen.getByLabelText("Email")).toHaveFocus();
  expect(screen.getByLabelText("Email")).toHaveAccessibleDescription("Écris ton email.");
  type("Email", "pas-complet");
  submit("Se connecter");
  expect(screen.getByLabelText("Email")).toHaveAccessibleDescription("Cet email n'est pas complet.");
  expect(auth.signInWithEmailAndPassword).not.toHaveBeenCalled();
});

test("une connexion réussie ferme la fenêtre", async () => {
  open();
  type("Email", "a@b.fr");
  type("Mot de passe", "ancien");
  submit("Se connecter");
  await waitFor(() => expect(onClose).toHaveBeenCalled());
  expect(auth.signInWithEmailAndPassword).toHaveBeenCalledWith("a@b.fr", "ancien");
});

test("une connexion refusée garde la fenêtre et dit pourquoi", async () => {
  auth.signInWithEmailAndPassword.mockRejectedValue({ code: "auth/wrong-password" });
  open();
  type("Email", "a@b.fr");
  type("Mot de passe", "mauvais");
  submit("Se connecter");
  expect(await screen.findByRole("alert")).toHaveTextContent("Email ou mot de passe incorrect");
  expect(onClose).not.toHaveBeenCalled();
});

test("mot de passe oublié : confirme l'envoi", async () => {
  open();
  type("Email", "a@b.fr");
  fireEvent.click(screen.getByRole("button", { name: "Mot de passe oublié ?" }));
  expect(await screen.findByRole("status")).toHaveTextContent("un lien vient d'être envoyé");
});

test("inscription : contrôle le mot de passe, puis signale un email déjà pris", async () => {
  open();
  type("Email", "a@b.fr");
  fireEvent.click(screen.getByRole("button", { name: "Créer un compte" }));
  expect(screen.getByLabelText("Email")).toHaveValue("a@b.fr");
  type("Prénom", "Ada");
  type("Nom", "Test");
  type("Mot de passe", "court");
  submit("Créer mon compte");
  expect(screen.getByLabelText("Mot de passe")).toHaveAccessibleDescription("Choisis au moins 8 caractères.");
  expect(apiFetch).not.toHaveBeenCalled();

  (apiFetch as jest.Mock).mockRejectedValue(new ApiError(409, ""));
  type("Mot de passe", "assez-long");
  submit("Créer mon compte");
  expect(await screen.findByRole("alert")).toHaveTextContent("Un compte existe déjà avec cet email");
});

test("l'inscription dit ce qui est gardé, sans fermer la fenêtre", () => {
  open();
  expect(screen.queryByText("Tes données en détail")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Créer un compte" }));
  const link = screen.getByText("Tes données en détail");
  expect(link).toHaveAttribute("href", "/confidentialite");
  expect(link).toHaveAttribute("target", "_blank");
});

test("le mot de passe peut être affiché", () => {
  open();
  fireEvent.click(screen.getByRole("button", { name: "Afficher le mot de passe" }));
  expect(screen.getByLabelText("Mot de passe")).toHaveAttribute("type", "text");
});
