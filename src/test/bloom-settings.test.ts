import { describe, expect, it, vi } from "vitest";
import {
  BLOOM_SETTINGS_KEY,
  defaultBloomSettings,
  readBloomSettings,
  writeBloomSettings,
} from "@/lib/bloom-settings";

describe("Bloom settings", () => {
  it("opens in the native night atmosphere by default", () => {
    const storage = { getItem: vi.fn(() => null) };
    expect(readBloomSettings(storage)).toEqual(defaultBloomSettings);
  });

  it("restores the chosen day theme", () => {
    const storage = {
      getItem: vi.fn(() => JSON.stringify({ theme: "day", language: "ru", lampOn: true })),
    };
    expect(readBloomSettings(storage)).toEqual({ theme: "day", language: "ru", lampOn: true });
  });

  it("restores language but keeps the lamp lit even with an old off preference", () => {
    const storage = {
      getItem: vi.fn(() => JSON.stringify({ theme: "night", language: "en", lampOn: false })),
    };
    expect(readBloomSettings(storage)).toEqual({ theme: "night", language: "en", lampOn: true });
  });

  it("keeps safe defaults when reading settings from the first version", () => {
    const storage = { getItem: vi.fn(() => JSON.stringify({ theme: "day" })) };
    expect(readBloomSettings(storage)).toEqual({ theme: "day", language: "ru", lampOn: true });
  });

  it("falls back safely when stored settings are damaged", () => {
    const storage = { getItem: vi.fn(() => "not-json") };
    expect(readBloomSettings(storage)).toEqual(defaultBloomSettings);
  });

  it("persists the selected settings locally", () => {
    const storage = { setItem: vi.fn() };
    const settings = { theme: "day", language: "en", lampOn: false } as const;
    writeBloomSettings(storage, settings);
    expect(storage.setItem).toHaveBeenCalledWith(BLOOM_SETTINGS_KEY, JSON.stringify(settings));
  });
});
