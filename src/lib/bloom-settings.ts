export type BloomTheme = "day" | "night";
export type BloomLanguage = "ru" | "en";

export interface BloomSettings {
  theme: BloomTheme;
  language: BloomLanguage;
  lampOn: boolean;
}

export const BLOOM_SETTINGS_KEY = "bloom.settings.v1";
export const defaultBloomSettings: BloomSettings = {
  theme: "night",
  language: "ru",
  lampOn: true,
};

type ReadableStorage = Pick<Storage, "getItem">;
type WritableStorage = Pick<Storage, "setItem">;

export function readBloomSettings(storage: ReadableStorage): BloomSettings {
  try {
    const raw = storage.getItem(BLOOM_SETTINGS_KEY);
    if (!raw) return { ...defaultBloomSettings };

    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return { ...defaultBloomSettings };

    const stored = parsed as { theme?: unknown; language?: unknown; lampOn?: unknown };
    return {
      theme: stored.theme === "day" || stored.theme === "night" ? stored.theme : "night",
      language: stored.language === "en" ? "en" : "ru",
      lampOn: typeof stored.lampOn === "boolean" ? stored.lampOn : true,
    };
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
