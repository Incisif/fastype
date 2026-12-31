import { ApiError, apiFetch } from "../../api/client";
import {
  EMPTY_PROGRESS, getProgress, mergeProgress, Progress, saveProgress, withResult,
} from "./progress";
import { startSync } from "./sync";

jest.mock("../../api/client", () => ({
  ...jest.requireActual("../../api/client"),
  apiFetch: jest.fn(),
}));

const lesson = (progress: Progress, index: number, date: number) =>
  withResult(progress, index, { seconds: 30, accuracy: 100, speed: 60, keys: { f: [5, 0] } }, date);

// Un petit serveur qui réunit les progressions, comme la vraie API.
let server: Record<string, Progress> = {};
let online = true;
let puts: Progress[] = [];
(apiFetch as jest.Mock).mockImplementation(async (path: string, options) => {
  if (!online) throw new ApiError(500, "hors ligne");
  const uid = path.split("/").pop() as string;
  const stored = server[uid] ?? EMPTY_PROGRESS;
  if (options.method !== "PUT") return { json: async () => stored };
  puts.push(options.body);
  server[uid] = mergeProgress(stored, options.body);
  return { json: async () => ({}) };
});

let user: string | null = null;
let userChanged: () => void = () => undefined;
startSync(() => user, (listener) => (userChanged = listener));

const wait = () => new Promise((resolve) => setTimeout(resolve, 20));
const logIn = async (uid: string | null) => {
  user = uid;
  userChanged();
  await wait();
};

beforeEach(async () => {
  online = true;
  await logIn(null);
  saveProgress(EMPTY_PROGRESS);
  localStorage.clear();
  server = {};
  puts = [];
});

describe("progression dans le compte", () => {
  it("n'envoie rien sans compte", async () => {
    saveProgress(lesson(EMPTY_PROGRESS, 0, 1));
    await wait();
    expect(puts).toHaveLength(0);
  });

  it("réunit le navigateur et le compte à la connexion", async () => {
    server.alice = lesson(EMPTY_PROGRESS, 1, 5);
    saveProgress(lesson(EMPTY_PROGRESS, 0, 1));
    await logIn("alice");
    expect(getProgress().stars).toEqual({ 0: 3, 1: 3 });
    expect(server.alice).toEqual(getProgress());
    expect(puts[0].sessions).toHaveLength(1);
  });

  it("n'envoie que la nouvelle séance", async () => {
    server.alice = lesson(EMPTY_PROGRESS, 0, 1);
    await logIn("alice");
    expect(puts).toHaveLength(0);
    saveProgress(lesson(getProgress(), 1, 2));
    await wait();
    expect(puts).toHaveLength(1);
    expect(puts[0].sessions.map((s) => s.date)).toEqual([2]);
    expect(server.alice.sessions).toHaveLength(2);
  });

  it("ne mélange pas deux comptes sur le même ordinateur", async () => {
    await logIn("alice");
    saveProgress(lesson(getProgress(), 0, 1));
    await wait();
    await logIn(null);
    expect(getProgress()).toEqual(EMPTY_PROGRESS);
    expect(localStorage).toHaveLength(0);
    await logIn("bob");
    expect(getProgress()).toEqual(EMPTY_PROGRESS);
    expect(server.bob).toBeUndefined();
  });

  it("ne perd rien hors ligne, même après une déconnexion", async () => {
    await logIn("alice");
    online = false;
    saveProgress(lesson(getProgress(), 0, 1));
    await wait();
    await logIn(null);
    expect(getProgress()).toEqual(EMPTY_PROGRESS);
    online = true;
    await logIn("alice");
    expect(getProgress().stars).toEqual({ 0: 3 });
    expect(server.alice.stars).toEqual({ 0: 3 });
  });

  it("réessaie quand le réseau revient", async () => {
    online = false;
    await logIn("alice");
    saveProgress(lesson(getProgress(), 0, 1));
    await wait();
    expect(server.alice).toBeUndefined();
    online = true;
    window.dispatchEvent(new Event("online"));
    await wait();
    expect(server.alice.sessions).toHaveLength(1);
  });

  it("envoie une longue progression en plusieurs fois", async () => {
    let long = EMPTY_PROGRESS;
    for (let i = 0; i < 700; i++) long = lesson(long, 0, i);
    saveProgress(long);
    await logIn("alice");
    expect(puts.map((put) => put.sessions.length)).toEqual([300, 300, 100]);
    expect(server.alice.sessions).toHaveLength(700);
  });
});
