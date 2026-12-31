// Garde la progression du parcours dans le compte, en plus du navigateur.
// L'API réunit ce qu'elle reçoit avec ce qu'elle a déjà : on n'envoie que le nouveau.
import { useSyncExternalStore } from "react";
import { apiFetch } from "../../api/client";
import {
  forgetAccount, getProgress, mergeProgress, openAccount, Progress, saveProgress,
  sessionId, subscribe, toProgress,
} from "./progress";

/** visitor : pas de compte. waiting : pas encore envoyé, on réessaiera. */
export type SyncStatus = "visitor" | "sending" | "saved" | "waiting";

const SESSIONS_PER_CALL = 300;
const REFRESH_AFTER = 60_000;

let uid: string | null = null;
let busy = false;
let again = false;
/** Ce que le compte contient déjà. null tant qu'on ne l'a pas lu. */
let sent: { sessions: Set<string>; summary: string } | null = null;
let readAt = 0;

let status: SyncStatus = "visitor";
const listeners = new Set<() => void>();
const setStatus = (next: SyncStatus) => {
  if (next === status) return;
  status = next;
  listeners.forEach((listener) => listener());
};

const summaryOf = ({ stars, open, from, fromDate }: Progress) =>
  JSON.stringify([stars, open, from, fromDate]);

const unsentSessions = () => getProgress().sessions.filter((s) => !sent?.sessions.has(sessionId(s)));

const isUpToDate = () =>
  sent !== null && sent.summary === summaryOf(getProgress()) && !unsentSessions().length;

const exchange = async (user: string) => {
  const path = `/user/progress/${encodeURIComponent(user)}`;

  if (!sent) {
    const response = await apiFetch(path, { authenticated: true });
    const remote = toProgress(await response.json());
    if (user !== uid) return;
    sent = { sessions: new Set(remote.sessions.map(sessionId)), summary: summaryOf(remote) };
    readAt = Date.now();
    saveProgress(mergeProgress(remote, getProgress()));
  }

  while (user === uid && !isUpToDate()) {
    const progress = getProgress();
    const sessions = unsentSessions().slice(0, SESSIONS_PER_CALL);
    await apiFetch(path, { method: "PUT", body: { ...progress, sessions }, authenticated: true });
    if (user !== uid || !sent) return;
    for (const session of sessions) sent.sessions.add(sessionId(session));
    sent.summary = summaryOf(progress);
  }
};

const sync = async () => {
  if (!uid) return;
  if (busy) {
    again = true;
    return;
  }
  if (isUpToDate()) return;
  busy = true;
  setStatus("sending");
  try {
    await exchange(uid);
    if (isUpToDate()) setStatus("saved");
  } catch {
    // Pas de réseau ou session expirée : tout reste dans le navigateur jusqu'au prochain essai.
    if (uid) setStatus("waiting");
  }
  busy = false;
  if (again) {
    again = false;
    void sync();
  }
};

const setUser = (next: string | null) => {
  if (next === uid) return;
  const previous = uid;
  const canForget = previous !== null && isUpToDate();
  uid = next;
  sent = null;
  openAccount(next);
  if (previous && canForget) forgetAccount(previous);
  setStatus(next ? "sending" : "visitor");
  void sync();
};

/** À appeler une fois, avant le premier affichage. */
export const startSync = (
  getUid: () => string | null,
  onUserChange: (listener: () => void) => void
) => {
  setUser(getUid());
  onUserChange(() => setUser(getUid()));
  subscribe(() => void sync());
  window.addEventListener("online", () => void sync());
  // De retour sur l'onglet : un autre appareil a peut-être avancé.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible") return;
    if (!busy && Date.now() - readAt > REFRESH_AFTER) sent = null;
    void sync();
  });
};

export const useSyncStatus = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => status
  );
