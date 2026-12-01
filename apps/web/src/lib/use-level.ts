"use client";
// Display level (Simple / Detailed / Nerd) on static pages: `?level=` in the URL wins, else the
// level remembered by Explore (LEVEL_KEY), else "detailed". Static pages are built once, so the
// server snapshot is always "detailed" and the browser switches after hydration.
import { useSyncExternalStore } from "react";
import { readStorage, writeStorage } from "./storage";
import { LEVEL_KEY, LEVELS, type Level } from "./state";

const listeners = new Set<() => void>();

/** Pure: the level from a query string and a stored value. Exported for tests. */
export function resolveLevel(search: string, stored: string | null): Level {
  const q = new URLSearchParams(search).get("level");
  if (q && (LEVELS as readonly string[]).includes(q)) return q as Level;
  if (stored && (LEVELS as readonly string[]).includes(stored)) return stored as Level;
  return "detailed";
}

/** Pure: URL search string with `?level=` updated (omitted for the default "detailed"). Exported for tests. */
export function levelSearch(search: string, next: Level): string {
  const p = new URLSearchParams(search);
  if (next === "detailed") p.delete("level");
  else p.set("level", next);
  const s = p.toString();
  return s ? `?${s}` : "";
}

/** Switch the display level on a static page: remembers in localStorage, updates `?level=`, re-renders useLevel(). */
export function setPageLevel(next: Level): void {
  writeStorage(LEVEL_KEY, next);
  if (typeof window !== "undefined") {
    const s = levelSearch(window.location.search, next);
    window.history.replaceState(null, "", `${window.location.pathname}${s}${window.location.hash}`);
  }
  for (const fn of listeners) fn();
}

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
    window.removeEventListener("popstate", onChange);
  };
}

const snapshot = (): Level => resolveLevel(window.location.search, readStorage(LEVEL_KEY));
const serverSnapshot = (): Level => "detailed";

export function useLevel(): Level {
  return useSyncExternalStore(subscribe, snapshot, serverSnapshot);
}
