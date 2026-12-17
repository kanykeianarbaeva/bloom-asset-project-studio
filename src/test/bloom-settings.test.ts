import { describe, expect, it, vi } from "vitest";
import { BLOOM_SETTINGS_KEY, readBloomSettings, writeBloomSettings } from "@/lib/bloom-settings";

describe("Bloom settings", () => {
  it("opens in the native night atmosphere by default", () => {
    const storage = { getItem: vi.fn(() => null) };
    expect(readBloomSettings(storage)).toEqual({ theme: "night" });
  });

  it("restores the chosen day theme", () => {
    const storage = {
      getItem: vi.fn(() => JSON.stringify({ theme: "day" })),
    };
    expect(readBloomSettings(storage)).toEqual({ theme: "day" });
  });

  it("falls back safely when stored settings are damaged", () => {
    const storage = { getItem: vi.fn(() => "not-json") };
    expect(readBloomSettings(storage)).toEqual({ theme: "night" });
  });

  it("persists the selected theme locally", () => {
    const storage = { setItem: vi.fn() };
    writeBloomSettings(storage, { theme: "day" });
    expect(storage.setItem).toHaveBeenCalledWith(
      BLOOM_SETTINGS_KEY,
      JSON.stringify({ theme: "day" }),
    );
  });
});
