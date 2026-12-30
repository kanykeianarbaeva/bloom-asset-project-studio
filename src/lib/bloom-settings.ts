export type BloomTheme = "day" | "night";
export type BloomLanguage = "ru" | "en";

/** A theme picked by hand; it holds until the next change of day or night. */
export interface BloomThemeChoice {
  theme: BloomTheme;
  until: number;
}

export interface BloomSettings {
  language: BloomLanguage;
  themeChoice: BloomThemeChoice | null;
  sound: boolean;
  /** The welcome letter has been read; it opens by itself only once. */
  welcomed: boolean;
}

export const BLOOM_SETTINGS_KEY = "bloom.settings.v1";
export const DAY_STARTS_AT = 7;
export const NIGHT_STARTS_AT = 19;

export const defaultBloomSettings: BloomSettings = {
  language: "ru",
  themeChoice: null,
  sound: false,
  welcomed: false,
};

/** The language for a first visit: Russian for Russian and Kyrgyz browsers, English for others. */
export function languageOfBrowser(tag: string | undefined): BloomLanguage {
  return !tag || /^(ru|ky)\b/i.test(tag) ? "ru" : "en";
}

type ReadableStorage = Pick<Storage, "getItem">;
type WritableStorage = Pick<Storage, "setItem">;

/** Day from 7:00 to 19:00 by the clock of the device, night otherwise. */
export function themeByTime(now: Date): BloomTheme {
  const hour = now.getHours();
  return hour >= DAY_STARTS_AT && hour < NIGHT_STARTS_AT ? "day" : "night";
}

/** The next moment when day becomes night or night becomes day. */
export function nextThemeChange(now: Date): Date {
  const next = new Date(now);
  const hour = now.getHours();
  if (hour < DAY_STARTS_AT) next.setHours(DAY_STARTS_AT, 0, 0, 0);
  else if (hour < NIGHT_STARTS_AT) next.setHours(NIGHT_STARTS_AT, 0, 0, 0);
  else {
    next.setDate(next.getDate() + 1);
    next.setHours(DAY_STARTS_AT, 0, 0, 0);
  }
  return next;
}

export function resolveTheme(choice: BloomThemeChoice | null, now: Date): BloomTheme {
  return choice && now.getTime() < choice.until ? choice.theme : themeByTime(now);
}

export function chooseTheme(theme: BloomTheme, now: Date): BloomThemeChoice | null {
  return theme === themeByTime(now) ? null : { theme, until: nextThemeChange(now).getTime() };
}

export function readBloomSettings(storage: ReadableStorage): BloomSettings {
  try {
    const parsed: unknown = JSON.parse(storage.getItem(BLOOM_SETTINGS_KEY) ?? "null");
    if (typeof parsed !== "object" || parsed === null) return { ...defaultBloomSettings };

    const stored = parsed as {
      language?: unknown;
      themeChoice?: Partial<BloomThemeChoice> | null;
      sound?: unknown;
      welcomed?: unknown;
    };
    const choice = stored.themeChoice;
    const validChoice =
      choice &&
      (choice.theme === "day" || choice.theme === "night") &&
      typeof choice.until === "number";
    return {
      language: stored.language === "en" ? "en" : "ru",
      themeChoice: validChoice ? { theme: choice.theme!, until: choice.until! } : null,
      sound: stored.sound === true,
      welcomed: stored.welcomed === true,
    };
  } catch {
    // A damaged or unavailable local store should never block the diary.
    return { ...defaultBloomSettings };
  }
}

export function writeBloomSettings(storage: WritableStorage, settings: BloomSettings): void {
  try {
    storage.setItem(BLOOM_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Private browsing and storage quotas must not interrupt the scene.
  }
}
