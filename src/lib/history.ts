export type HistoryItem = {
  id: string;
  vars: 2 | 3;
  rows: number[][];
  label: string;
  summary: string;
  at: number;
};

const KEY = "muadil:history";
const EMPTY: HistoryItem[] = [];
const EVENT = "muadil:history";

let cache: HistoryItem[] | null = null;
let cacheRaw: string | null = null;

function parse(raw: string): HistoryItem[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY;
    return parsed.filter(
      (item) =>
        item &&
        typeof item.id === "string" &&
        (item.vars === 2 || item.vars === 3) &&
        Array.isArray(item.rows) &&
        typeof item.label === "string"
    ) as HistoryItem[];
  } catch {
    return EMPTY;
  }
}

export function getHistorySnapshot(): HistoryItem[] {
  if (typeof window === "undefined") return EMPTY;
  const raw = window.localStorage.getItem(KEY) ?? "";
  if (raw !== cacheRaw) {
    cacheRaw = raw;
    cache = raw ? parse(raw) : EMPTY;
  }
  return cache ?? EMPTY;
}

export function getServerHistorySnapshot(): HistoryItem[] {
  return EMPTY;
}

export function subscribeHistory(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

export function saveHistory(items: HistoryItem[]): void {
  if (typeof window === "undefined") return;
  const next = items.slice(0, 6);
  try {
    const raw = JSON.stringify(next);
    window.localStorage.setItem(KEY, raw);
    cacheRaw = raw;
    cache = next;
    window.dispatchEvent(new Event(EVENT));
  } catch {
    /* storage unavailable — ignore */
  }
}
