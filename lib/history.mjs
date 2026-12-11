const HISTORY_KEY = "astraea-history";
const MAX_ENTRIES = 12;

export function readHistory() {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistoryEntry(entry) {
  try {
    const current = readHistory();
    const next = [
      entry,
      ...current.filter((item) => item.id !== entry.id),
    ].slice(0, MAX_ENTRIES);
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    return next;
  } catch {
    return null;
  }
}

export function clearHistory() {
  try {
    window.localStorage.removeItem(HISTORY_KEY);
  } catch {
    // Storage may be unavailable. The rest of the app still works.
  }
}
