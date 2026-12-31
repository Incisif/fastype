import { createAsyncThunk } from "@reduxjs/toolkit";
import type { RootState } from "../../store/store";
import type Firebase from "firebase/compat/app";
import { loadFirebase } from "../../api/firebase";
import { ApiError, apiFetch } from "../../api/client";
import { getAuthErrorMessage, getErrorCode } from "./authErrors";
import { forgetAccount } from "../parcours/progress";
import { logout, type User } from "./userSlice";

const setPersistence = (firebase: typeof Firebase, rememberMe: boolean) =>
  firebase
    .auth()
    .setPersistence(
      rememberMe
        ? firebase.auth.Auth.Persistence.LOCAL
        : firebase.auth.Auth.Persistence.SESSION
    );

const storeUser = (user: User, rememberMe: boolean) => {
  const storage = rememberMe ? localStorage : sessionStorage;
  storage.setItem("user", JSON.stringify(user));
};

const toUser = (user: Firebase.User, signInMethod: string): User => {
  const [firstName, ...lastName] = user.displayName?.split(" ") ?? [];
  return {
    uid: user.uid,
    email: user.email,
    firstName,
    lastName: lastName.join(" ") || undefined,
    profilePictureUrl: user.photoURL,
    createdAt: user.metadata.creationTime,
    signInMethod,
  };
};

export const createUserThunk = createAsyncThunk(
  "auth/createUser",
  async (
    credentials: {
      email: string;
      password: string;
      firstName: string;
      lastName: string;
    },
    { rejectWithValue }
  ) => {
    try {
      await apiFetch("/user/createUser", {
        method: "POST",
        body: {
          ...credentials,
          createdAt: new Date().toISOString(),
          signInMethod: "standard",
        },
      });
    } catch (error) {
      return rejectWithValue(
        getAuthErrorMessage(error, "Échec de l'inscription")
      );
    }
  }
);

export const loginUserThunk = createAsyncThunk(
  "auth/login",
  async (
    credentials: { email: string; password: string },
    { rejectWithValue, getState }
  ) => {
    const { rememberMe } = (getState() as RootState).login;

    try {
      const firebase = await loadFirebase();
      await setPersistence(firebase, rememberMe);
      const { user } = await firebase
        .auth()
        .signInWithEmailAndPassword(credentials.email, credentials.password);
      if (!user) return rejectWithValue("Échec de la connexion");

      const userDetails = toUser(user, "standard");
      storeUser(userDetails, rememberMe);
      return userDetails;
    } catch (error) {
      return rejectWithValue(
        getAuthErrorMessage(error, "Échec de la connexion")
      );
    }
  }
);

export const resetPasswordThunk = createAsyncThunk(
  "auth/resetPassword",
  async (email: string, { rejectWithValue }) => {
    try {
      const firebase = await loadFirebase();
      await firebase.auth().sendPasswordResetEmail(email);
    } catch (error) {
      // Don't reveal whether an account exists for this address.
      if (getErrorCode(error) === "auth/user-not-found") return;
      return rejectWithValue(
        getAuthErrorMessage(error, "L'email n'a pas pu être envoyé")
      );
    }
  }
);

export const logoutUserThunk = createAsyncThunk(
  "auth/logout",
  async (_, { rejectWithValue, dispatch }) => {
    try {
      const firebase = await loadFirebase();
      await firebase.auth().signOut();

      // Ici, déclencher l'action 'logout' pour réinitialiser l'état Redux
      dispatch(logout());

      return null;
    } catch (error) {
      return rejectWithValue(
        getAuthErrorMessage(error, "Échec de la déconnexion")
      );
    }
  }
);

export const deleteAccountThunk = createAsyncThunk(
  "auth/deleteAccount",
  async (uid: string, { rejectWithValue, dispatch }) => {
    try {
      await apiFetch(`/user/account/${encodeURIComponent(uid)}`, {
        method: "DELETE",
        authenticated: true,
      });
    } catch (error) {
      return rejectWithValue(
        error instanceof ApiError && error.status === 401
          ? "Ta session a expiré. Déconnecte-toi, reconnecte-toi, puis réessaie."
          : "Ton compte n'a pas été supprimé. Vérifie ta connexion, puis réessaie."
      );
    }
    // Le compte n'existe plus : ce navigateur l'oublie, même si Firebase répond mal.
    await loadFirebase().then((firebase) => firebase.auth().signOut()).catch(() => undefined);
    dispatch(logout());
    forgetAccount(uid);
  }
);

const userExists = async (email: string): Promise<boolean> => {
  try {
    await apiFetch(`/user/userExists/${encodeURIComponent(email)}`, {
      authenticated: true,
    });
    return true;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return false;
    throw error;
  }
};

export const googleSignInThunk = createAsyncThunk(
  "auth/googleSignIn",
  async (_, { rejectWithValue, getState }) => {
    const { rememberMe } = (getState() as RootState).login;

    try {
      const firebase = await loadFirebase();
      await setPersistence(firebase, rememberMe);
      const provider = new firebase.auth.GoogleAuthProvider();
      const { user } = await firebase.auth().signInWithPopup(provider);
      if (!user?.email) return rejectWithValue("Échec de la connexion Google");

      const userDetails = toUser(user, "google");
      if (!(await userExists(user.email))) {
        await apiFetch("/user/createUser", {
          method: "POST",
          body: userDetails,
          authenticated: true,
        });
      }

      storeUser(userDetails, rememberMe);
      return userDetails;
    } catch (error) {
      return rejectWithValue(
        getAuthErrorMessage(error, "Échec de la connexion Google")
      );
    }
  }
);
