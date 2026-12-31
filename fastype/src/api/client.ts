import firebase from "firebase/compat/app";
import "firebase/compat/auth";
import { initFirebase } from "../firebaseConfig";

const API_URL = "https://us-central1-text-hub-api.cloudfunctions.net/apiV2";

export class ApiError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
    this.name = "ApiError";
  }
}

// After a page reload Firebase restores the session asynchronously, so
// currentUser can't be read right away.
const getCurrentUser = (): Promise<firebase.User | null> => {
  initFirebase();
  return new Promise((resolve, reject) => {
    const unsubscribe = firebase.auth().onAuthStateChanged((user) => {
      unsubscribe();
      resolve(user);
    }, reject);
  });
};

interface ApiOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  authenticated?: boolean;
}

export const apiFetch = async (
  path: string,
  { method = "GET", body, authenticated = false }: ApiOptions = {}
): Promise<Response> => {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (authenticated) {
    const token = await (await getCurrentUser())?.getIdToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) {
    throw new ApiError(response.status, await response.text());
  }
  return response;
};
