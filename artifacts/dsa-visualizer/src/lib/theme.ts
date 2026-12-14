import { markSyncDirty } from "./sync";

export type ThemeChoice = "system" | "light" | "dark";

const STORAGE_KEY = "dsa-trace-theme";

/** Read the stored theme choice ("system" by default). */
export function getStoredTheme(): ThemeChoice {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    if (value === "system" || value === "light" || value === "dark") {
      return value;
    }
  } catch {
    // localStorage unavailable (private mode etc.) — fall through.
  }
  return "system";
}

/** Persist the theme choice. */
export function storeTheme(choice: ThemeChoice): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    // ignore write failures
  }
  markSyncDirty();
}

/** Resolve a choice to the concrete theme. */
export function resolveTheme(choice: ThemeChoice): "light" | "dark" {
  if (choice === "light") return "light";
  if (choice === "dark") return "dark";
  if (window.matchMedia("(prefers-color-scheme: light)").matches) {
    return "light";
  }
  return "dark";
}

/** Apply a choice: set data-theme and notify listeners. */
export function applyTheme(choice: ThemeChoice): void {
  const resolved = resolveTheme(choice);
  document.documentElement.setAttribute("data-theme", resolved);
  window.dispatchEvent(new Event("dsa-trace-theme"));
}
