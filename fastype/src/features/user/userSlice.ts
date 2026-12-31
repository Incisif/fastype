import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import {
  createUserThunk,
  googleSignInThunk,
  loginUserThunk,
  resetPasswordThunk,
} from "./userThunks";

export interface User {
  uid: string | null;
  email: string | null ;
  firstName?: string | null;
  lastName?: string | null;
  profilePictureUrl?: string | null;
  createdAt?: string | null;
  signInMethod?: string | null;
}

export interface LoginState {
  user: User | null;
  rememberMe: boolean;
  message: string | null;
  isError?: boolean;
}

const setError = (state: LoginState, payload: unknown, fallback: string) => {
  state.message = typeof payload === "string" ? payload : fallback;
  state.isError = true;
};

const isUser = (value: unknown): value is User =>
  typeof value === "object" && value !== null && "uid" in value && typeof value.uid === "string";

/** L'utilisateur gardé dans le navigateur. Une donnée illisible compte comme « pas connecté ». */
export const readStoredUser = (): User | null => {
  try {
    const user: unknown = JSON.parse(
      localStorage.getItem("user") ?? sessionStorage.getItem("user") ?? "null"
    );
    return isUser(user) ? user : null;
  } catch {
    return null;
  }
};

const initialState: LoginState = {
  user: readStoredUser(),
  message: null,
  rememberMe: false,
  isError: false,
};

export const loginSlice = createSlice({
  name: "login",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User | null>) => {
      state.user = action.payload;

    },
    logout: (state) => {
      state.user = null;
      localStorage.removeItem("user");
      sessionStorage.removeItem("user");
    },
    rememberMe: (state, action: PayloadAction<boolean>) => {
      state.rememberMe = action.payload;
    },
    clearMessage: (state) => {
      state.message = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUserThunk.fulfilled, (state, action) => {
        state.user = action.payload;
        state.message = "Connexion réussie !";
        state.isError = false;
      })
      .addCase(googleSignInThunk.fulfilled, (state, action) => {
        state.user = action.payload;
        state.message = "Connexion Google réussie !";
        state.isError = false;
      })
      .addCase(resetPasswordThunk.fulfilled, (state) => {
        state.message =
          "Si un compte existe avec cet email, un lien vient d'être envoyé";
        state.isError = false;
      })
      .addCase(loginUserThunk.rejected, (state, action) => {
        state.user = null;
        setError(state, action.payload, "Échec de la connexion");
      })
      .addCase(googleSignInThunk.rejected, (state, action) => {
        state.user = null;
        setError(state, action.payload, "Échec de la connexion Google");
      })
      .addCase(createUserThunk.rejected, (state, action) => {
        setError(state, action.payload, "Échec de l'inscription");
      })
      .addCase(resetPasswordThunk.rejected, (state, action) => {
        setError(state, action.payload, "L'email n'a pas pu être envoyé");
      });
  },
});

export const { setUser, logout, rememberMe, clearMessage } = loginSlice.actions;

export default loginSlice.reducer;
