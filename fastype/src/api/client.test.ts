import firebase from "firebase/compat/app";
import "firebase/compat/auth";
import { apiFetch } from "./client";

const mockUser = (user: unknown) =>
  jest.spyOn(firebase, "auth").mockReturnValue({
    onAuthStateChanged: (callback: (user: unknown) => void) => {
      Promise.resolve().then(() => callback(user));
      return () => undefined;
    },
  } as unknown as firebase.auth.Auth);

const sentHeaders = () => (global.fetch as jest.Mock).mock.calls[0][1].headers;

describe("apiFetch", () => {
  beforeEach(() => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true });
  });
  afterEach(() => jest.restoreAllMocks());

  test("sends the Firebase token on authenticated calls", async () => {
    mockUser({ getIdToken: async () => "abc" });
    await apiFetch("/x", { authenticated: true });
    expect(sentHeaders().Authorization).toBe("Bearer abc");
  });

  test("sends no token on public calls", async () => {
    await apiFetch("/x");
    expect(sentHeaders().Authorization).toBeUndefined();
  });

  test("throws an ApiError carrying the status", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      status: 409,
      text: async () => "User already exists",
    });
    await expect(apiFetch("/x")).rejects.toMatchObject({ status: 409 });
  });
});
