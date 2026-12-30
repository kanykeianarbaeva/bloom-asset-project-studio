import { describe, expect, it, vi } from "vitest";
import {
  BLOOM_SETTINGS_KEY,
  chooseTheme,
  defaultBloomSettings,
  nextThemeChange,
  languageOfBrowser,
  readBloomSettings,
  resolveTheme,
  themeByTime,
  writeBloomSettings,
} from "@/lib/bloom-settings";

const at = (hour: number, minute = 0) => new Date(2026, 11, 28, hour, minute);
const stored = (value: unknown) => ({ getItem: vi.fn(() => JSON.stringify(value)) });

describe("Theme by time of day", () => {
  it.each([
    [0, 0, "night"],
    [6, 59, "night"],
    [7, 0, "day"],
    [18, 59, "day"],
    [19, 0, "night"],
  ] as const)("%i:%i is %s", (hour, minute, theme) => {
    expect(themeByTime(at(hour, minute))).toBe(theme);
  });

  it("finds the next change, also past midnight", () => {
    expect(nextThemeChange(at(3))).toEqual(at(7));
    expect(nextThemeChange(at(12))).toEqual(at(19));
    expect(nextThemeChange(at(22))).toEqual(new Date(2026, 11, 29, 7));
  });

  it("keeps a choice made by hand until the next change, then follows the clock", () => {
    const choice = chooseTheme("night", at(12));
    expect(resolveTheme(choice, at(18, 59))).toBe("night");
    expect(resolveTheme(choice, new Date(2026, 11, 29, 8))).toBe("day");
  });

  it("goes back to the clock when the choice matches it", () => {
    expect(chooseTheme("day", at(12))).toBeNull();
  });
});

describe("Bloom settings", () => {
  it("starts in Russian and follows the clock", () => {
    expect(readBloomSettings({ getItem: () => null })).toEqual(defaultBloomSettings);
  });

  it("greets a new guest in the language of the browser", () => {
    expect(["ru", "ru-RU", "ky-KG", undefined].map(languageOfBrowser)).toEqual(Array(4).fill("ru"));
    expect(["en-US", "de", "run"].map(languageOfBrowser)).toEqual(Array(3).fill("en"));
  });

  it("restores the language and the chosen theme", () => {
    const settings = {
      language: "en",
      themeChoice: { theme: "day", until: 5 },
      sound: true,
      welcomed: true,
    };
    expect(readBloomSettings(stored(settings))).toEqual(settings);
  });

  it("reads settings saved by the first version", () => {
    expect(readBloomSettings(stored({ theme: "day", language: "en", lampOn: true }))).toEqual({
      language: "en",
      themeChoice: null,
      sound: false,
      welcomed: false,
    });
  });

  it("falls back safely when stored settings are damaged", () => {
    expect(readBloomSettings({ getItem: () => "not-json" })).toEqual(defaultBloomSettings);
  });

  it("persists the selected settings locally", () => {
    const storage = { setItem: vi.fn() };
    writeBloomSettings(storage, defaultBloomSettings);
    expect(storage.setItem).toHaveBeenCalledWith(
      BLOOM_SETTINGS_KEY,
      JSON.stringify(defaultBloomSettings),
    );
  });
});
