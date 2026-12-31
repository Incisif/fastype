import { configureStore } from "@reduxjs/toolkit";
import { ApiError, apiFetch } from "../../api/client";
import loginReducer, { rememberMe, setUser } from "./userSlice";
import { createUserThunk, googleSignInThunk, loginUserThunk, logoutUserThunk, resetPasswordThunk } from "./userThunks";

const auth = {
  setPersistence: jest.fn(),
  signInWithEmailAndPassword: jest.fn(),
  signInWithPopup: jest.fn(),
  sendPasswordResetEmail: jest.fn(),
  signOut: jest.fn(),
};
jest.mock("../../api/firebase", () => ({
  loadFirebase: async () => ({
    auth: Object.assign(() => auth, {
      Auth: { Persistence: { LOCAL: "local", SESSION: "session" } },
      GoogleAuthProvider: class {},
    }),
  }),
}));
jest.mock("../../api/client", () => ({
  ...jest.requireActual("../../api/client"),
  apiFetch: jest.fn(),
}));
const api = apiFetch as jest.Mock;

const ADA = { uid: "u1", email: "ada@example.com", displayName: "Ada Byron King", photoURL: null, metadata: {} };
const credentials = { email: "ada@example.com", password: "mot-de-passe" };

const newStore = () => configureStore({ reducer: { login: loginReducer } });
let store: ReturnType<typeof newStore>;
const login = () => store.getState().login;

beforeEach(() => {
  jest.resetAllMocks();
  localStorage.clear();
  sessionStorage.clear();
  store = newStore();
});

describe("connexion par email", () => {
  test("par défaut, le compte est oublié à la fermeture du navigateur", async () => {
    auth.signInWithEmailAndPassword.mockResolvedValue({ user: ADA });
    await store.dispatch(loginUserThunk(credentials));
    expect(login().user).toMatchObject({ uid: "u1", firstName: "Ada", lastName: "Byron King" });
    expect(auth.setPersistence).toHaveBeenCalledWith("session");
    expect(sessionStorage.getItem("user")).toContain("u1");
    expect(localStorage.getItem("user")).toBeNull();
  });

  test("« Rester connecté » garde le compte, sans le mot de passe", async () => {
    auth.signInWithEmailAndPassword.mockResolvedValue({ user: ADA });
    store.dispatch(rememberMe(true));
    await store.dispatch(loginUserThunk(credentials));
    expect(auth.setPersistence).toHaveBeenCalledWith("local");
    expect(localStorage.getItem("user")).toContain("u1");
    expect(localStorage.getItem("user")).not.toContain(credentials.password);
  });

  test("un refus ne garde rien", async () => {
    auth.signInWithEmailAndPassword.mockRejectedValue({ code: "auth/too-many-requests" });
    await store.dispatch(loginUserThunk(credentials));
    expect(login()).toMatchObject({ user: null, isError: true, message: "Trop de tentatives, réessaie plus tard" });
    expect(sessionStorage.getItem("user")).toBeNull();
  });
});

describe("connexion Google", () => {
  test("un nouveau visiteur est enregistré avec son jeton", async () => {
    auth.signInWithPopup.mockResolvedValue({ user: ADA });
    api.mockRejectedValueOnce(new ApiError(404, ""));
    await store.dispatch(googleSignInThunk());
    expect(api).toHaveBeenLastCalledWith("/user/createUser", {
      method: "POST",
      body: expect.objectContaining({ uid: "u1", signInMethod: "google" }),
      authenticated: true,
    });
    expect(login().user?.uid).toBe("u1");
  });

  test("un habitué n'est pas enregistré une seconde fois", async () => {
    auth.signInWithPopup.mockResolvedValue({ user: ADA });
    await store.dispatch(googleSignInThunk());
    expect(api).toHaveBeenCalledTimes(1);
    expect(api).toHaveBeenCalledWith("/user/userExists/ada%40example.com", { authenticated: true });
    expect(login().user?.uid).toBe("u1");
  });

  test("si l'API est en panne, on n'est pas connecté à moitié", async () => {
    auth.signInWithPopup.mockResolvedValue({ user: ADA });
    api.mockRejectedValue(new ApiError(500, ""));
    await store.dispatch(googleSignInThunk());
    expect(api).toHaveBeenCalledTimes(1);
    expect(login()).toMatchObject({ user: null, message: "Échec de la connexion Google" });
    expect(sessionStorage.getItem("user")).toBeNull();
  });

  test("fermer la fenêtre Google annule", async () => {
    auth.signInWithPopup.mockRejectedValue({ code: "auth/popup-closed-by-user" });
    await store.dispatch(googleSignInThunk());
    expect(login().message).toBe("Connexion Google annulée");
    expect(api).not.toHaveBeenCalled();
  });
});

test("inscription : trop d'essais est expliqué", async () => {
  api.mockRejectedValue(new ApiError(429, ""));
  await store.dispatch(createUserThunk({ ...credentials, firstName: "Ada", lastName: "Byron" }));
  expect(login()).toMatchObject({ isError: true, message: "Trop de tentatives, réessaie plus tard" });
});

test("mot de passe oublié : ne dit pas si le compte existe", async () => {
  await store.dispatch(resetPasswordThunk(credentials.email));
  const { message } = login();
  auth.sendPasswordResetEmail.mockRejectedValue({ code: "auth/user-not-found" });
  await store.dispatch(resetPasswordThunk("inconnu@example.com"));
  expect(login()).toMatchObject({ message, isError: false });
});

test("déconnexion : le navigateur oublie le compte, sauf si elle échoue", async () => {
  store.dispatch(setUser({ uid: "u1", email: "ada@example.com" }));
  localStorage.setItem("user", "{}");
  auth.signOut.mockRejectedValueOnce(new Error("réseau"));
  await store.dispatch(logoutUserThunk());
  expect(login().user?.uid).toBe("u1");

  await store.dispatch(logoutUserThunk());
  expect(login().user).toBeNull();
  expect(localStorage.getItem("user")).toBeNull();
});
