import reducer, { readStoredUser } from "./userSlice";
import { createUserThunk, resetPasswordThunk } from "./userThunks";
import { getAuthErrorMessage } from "./authErrors";
import { ApiError } from "../../api/client";

const state = { user: null, message: null, rememberMe: false };

test("a failed sign-up shows an error message", () => {
  const next = reducer(state, {
    type: createUserThunk.rejected.type,
    payload: "Un compte existe déjà avec cet email",
  });
  expect(next).toMatchObject({
    message: "Un compte existe déjà avec cet email",
    isError: true,
  });
});

test("a password reset shows a confirmation", () => {
  const next = reducer(state, { type: resetPasswordThunk.fulfilled.type });
  expect(next.isError).toBe(false);
  expect(next.message).toContain("un lien vient d'être envoyé");
});

test("errors are translated", () => {
  expect(getAuthErrorMessage(new ApiError(409, ""), "x")).toBe(
    "Un compte existe déjà avec cet email"
  );
  expect(getAuthErrorMessage({ code: "auth/wrong-password" }, "x")).toBe(
    "Email ou mot de passe incorrect"
  );
  expect(getAuthErrorMessage(new Error("boom"), "x")).toBe("x");
});

test("too many sign-ups: the message says to wait", () => {
  expect(getAuthErrorMessage(new ApiError(429, ""), "x")).toBe(
    "Trop de tentatives, réessaie plus tard"
  );
});

test("an unreadable stored user means signed out, not a crash", () => {
  for (const stored of ["{abîmé", "12", "{}", '"texte"']) {
    localStorage.setItem("user", stored);
    expect(readStoredUser()).toBeNull();
  }
  localStorage.setItem("user", '{"uid":"u1"}');
  expect(readStoredUser()).toEqual({ uid: "u1" });
  localStorage.removeItem("user");
});
