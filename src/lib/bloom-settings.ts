export type BloomTheme = "day" | "night";

export interface BloomSettings {
  theme: BloomTheme;
}

export const BLOOM_SETTINGS_KEY = "bloom.settings.v1";
export const defaultBloomSettings: BloomSettings = { theme: "night" };

type ReadableStorage = Pick<Storage, "getItem">;
type WritableStorage = Pick<Storage, "setItem">;

export function readBloomSettings(storage: ReadableStorage): BloomSettings {
  try {
    const raw = storage.getItem(BLOOM_SETTINGS_KEY);
    if (!raw) return { ...defaultBloomSettings };

    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || !("theme" in parsed)) {
      return { ...defaultBloomSettings };
    }

    const theme = (parsed as { theme: unknown }).theme;
    if (theme === "day" || theme === "night") return { theme };
  } catch {
    // A damaged or unavailable local store should never block the diary.
  }

  return { ...defaultBloomSettings };
}

export function writeBloomSettings(storage: WritableStorage, settings: BloomSettings): void {
  try {
    storage.setItem(BLOOM_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Private browsing and storage quotas must not interrupt the scene.
  }
}
