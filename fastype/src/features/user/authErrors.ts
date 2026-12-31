import { ApiError } from "../../api/client";

const FIREBASE_MESSAGES: Record<string, string> = {
  "auth/invalid-email": "Adresse email invalide",
  "auth/user-disabled": "Ce compte a été désactivé",
  "auth/user-not-found": "Email ou mot de passe incorrect",
  "auth/wrong-password": "Email ou mot de passe incorrect",
  "auth/invalid-credential": "Email ou mot de passe incorrect",
  "auth/invalid-login-credentials": "Email ou mot de passe incorrect",
  "auth/too-many-requests": "Trop de tentatives, réessaie plus tard",
  "auth/network-request-failed": "Problème de connexion réseau",
  "auth/popup-closed-by-user": "Connexion Google annulée",
  "auth/cancelled-popup-request": "Connexion Google annulée",
  "auth/popup-blocked": "La fenêtre Google a été bloquée par le navigateur",
};

export const getErrorCode = (error: unknown): string =>
  typeof error === "object" && error !== null && "code" in error
    ? String(error.code)
    : "";

export const getAuthErrorMessage = (
  error: unknown,
  fallback: string
): string => {
  if (error instanceof ApiError && error.status === 409) {
    return "Un compte existe déjà avec cet email";
  }
  if (error instanceof ApiError && error.status === 429) {
    return FIREBASE_MESSAGES["auth/too-many-requests"];
  }
  return FIREBASE_MESSAGES[getErrorCode(error)] ?? fallback;
};
