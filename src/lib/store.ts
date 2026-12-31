import { useSyncExternalStore } from "react";
import type { Attempt } from "@/lib/pyq/types";

export type PrepState = {
  name: string;
  attempts: Attempt[];
};

const STORAGE_KEY = "prepwise.v1";
const EMPTY: PrepState = { name: "Aarav", attempts: [] };

let state: PrepState = EMPTY;
let hydrated = false;
const listeners = new Set<() => void>();

function sanitize(value: unknown): PrepState {
  if (!value || typeof value !== "object") return EMPTY;
  const record = value as Partial<PrepState>;
  const name = typeof record.name === "string" && record.name.trim() ? record.name.slice(0, 40) : EMPTY.name;
  const attempts = Array.isArray(record.attempts) ? record.attempts.filter(isAttempt) : [];
  return { name, attempts };
}

function isAttempt(value: unknown): value is Attempt {
  if (!value || typeof value !== "object") return false;
  const attempt = value as Attempt;
  return (
    typeof attempt.id === "string" &&
    (attempt.status === "in-progress" || attempt.status === "submitted") &&
    Array.isArray(attempt.questions) &&
    Array.isArray(attempt.answers) &&
    Array.isArray(attempt.marked)
  );
}

function readStorage(): PrepState {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    return sanitize(JSON.parse(raw));
  } catch {
    return EMPTY;
  }
}

function hydrate() {
  if (hydrated || typeof window === "undefined") return;
  state = readStorage();
  hydrated = true;
}

function persist() {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function emit(next: PrepState) {
  state = next;
  persist();
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  hydrate();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  hydrate();
  return state;
}

function getServerSnapshot() {
  return EMPTY;
}

export function usePrepState() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function useHydrated() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

export function setDisplayName(name: string) {
  const current = getSnapshot();
  emit({ ...current, name: name.slice(0, 40) });
}

export function saveAttempt(attempt: Attempt) {
  const current = getSnapshot();
  const exists = current.attempts.some((item) => item.id === attempt.id);
  const attempts = exists
    ? current.attempts.map((item) => (item.id === attempt.id ? attempt : item))
    : [attempt, ...current.attempts];
  emit({ ...current, attempts });
}

export function patchAttempt(
  id: string,
  patch: Pick<Attempt, "answers" | "marked" | "remainingSec"> & Partial<Pick<Attempt, "status" | "endedBy" | "submittedAt">>,
) {
  const current = getSnapshot();
  const attempt = current.attempts.find((item) => item.id === id);
  if (!attempt || attempt.status === "submitted") return;
  saveAttempt({ ...attempt, ...patch });
}

export function submitStoredAttempt(
  id: string,
  patch: Pick<Attempt, "answers" | "marked" | "remainingSec" | "endedBy">,
) {
  const current = getSnapshot();
  const attempt = current.attempts.find((item) => item.id === id);
  if (!attempt || attempt.status === "submitted") return;
  saveAttempt({
    ...attempt,
    ...patch,
    status: "submitted",
    submittedAt: new Date().toISOString(),
  });
}

export function clearAttempts() {
  const current = getSnapshot();
  emit({ ...current, attempts: [] });
}
