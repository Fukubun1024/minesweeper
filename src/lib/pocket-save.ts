import type { DiffId } from "@/lib/mines";

const KEY = "pocket-sokai-v1";

export type FitMode = "thumb" | "all";
export type InputMode = "open" | "flag";

export type Save = {
  version: 1;
  best: Partial<Record<DiffId, number>>;
  sound: boolean;
  mode: InputMode;
  fit: FitMode;
  diff: DiffId;
};

export const defaultSave = (): Save => ({
  version: 1,
  best: {},
  sound: true,
  mode: "open",
  fit: "thumb",
  diff: "easy",
});

function isDiff(value: unknown): value is DiffId {
  return value === "easy" || value === "normal" || value === "hard";
}

export function loadSave(): Save {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultSave();
    const parsed = JSON.parse(raw) as Partial<Save> | null;
    if (!parsed || typeof parsed !== "object") return defaultSave();
    const best: Save["best"] = {};
    if (parsed.best && typeof parsed.best === "object") {
      for (const id of ["easy", "normal", "hard"] as const) {
        const ms = parsed.best[id];
        if (typeof ms === "number" && Number.isFinite(ms) && ms >= 0) best[id] = ms;
      }
    }
    return {
      version: 1,
      best,
      sound: parsed.sound !== false,
      mode: parsed.mode === "flag" ? "flag" : "open",
      fit: parsed.fit === "all" ? "all" : "thumb",
      diff: isDiff(parsed.diff) ? parsed.diff : "easy",
    };
  } catch {
    return defaultSave();
  }
}

export function writeSave(save: Save) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...save, version: 1 }));
  } catch {
    /* private mode / quota */
  }
}
