import { describe, expect, it } from "vitest";
import { clampToPage, pageAt } from "@/components/bloom/diary/geometry";
import {
  allDeskStars,
  checkinDays,
  emptyCheckin,
  openableDays,
  readDiary,
  readDeskStars,
  saveCheckin,
  saveEntry,
  saveStickers,
  writeDeskStars,
  type Sticker,
} from "@/lib/bloom-diary";

const memory = (initial: Record<string, string> = {}) => {
  const data = { ...initial };
  return {
    getItem: (key: string) => data[key] ?? null,
    setItem: (key: string, value: string) => void (data[key] = value),
  };
};
const day = "2026-12-28";
const sticker: Sticker = { id: "s", star: 2, section: "entries", page: 1, x: 0.6, y: 0.5 };

describe("Star stickers", () => {
  it("stay on their day whatever is written there later", () => {
    const storage = memory();
    saveStickers(storage, day, [sticker]);
    saveEntry(storage, day, { id: "a", time: "10:00", text: "x", sessionId: "s" });
    saveCheckin(storage, day, { ...emptyCheckin, mood: 1 });
    expect(readDiary(storage).days[day]!.stickers).toEqual([sticker]);
    saveStickers(storage, day, []);
    expect(readDiary(storage).days[day]).toMatchObject({ checkin: { mood: 1 } });
    expect(readDiary(storage).days[day]!.stickers).toBeUndefined();
  });

  it("keep a past page open even without words", () => {
    const storage = memory();
    saveStickers(storage, "2026-12-20", [sticker]);
    saveStickers(storage, "2026-12-21", [{ ...sticker, section: "checkin" }]);
    const diary = readDiary(storage);
    expect(openableDays(diary, day)).toEqual(["2026-12-20", day]);
    expect(checkinDays(diary, day)).toEqual(["2026-12-21", day]);
  });

  it("drop broken ones", () => {
    const stickers = [sticker, { ...sticker, star: 9 }, { ...sticker, x: 4 }, "star", null];
    const storage = memory({ "bloom.diary.v1": JSON.stringify({ days: { [day]: { stickers } } }) });
    expect(readDiary(storage).days[day]!.stickers).toEqual([sticker]);
  });

  it("remember which stars lie on the desk and where", () => {
    const storage = memory();
    const left = [{ id: "a", star: 3 as const, at: [0.1, 0.9] as [number, number] }];
    writeDeskStars(storage, left);
    expect(readDeskStars(storage)).toEqual(left);
    writeDeskStars(storage, []);
    expect(readDeskStars(storage)).toEqual([]);
    expect(readDeskStars(memory())).toEqual(allDeskStars);
    expect(readDeskStars(memory({ "bloom.desk-stars.v1": "oops" }))).toEqual(allDeskStars);
  });

  it("know the pages from the desk and never hang over the edge", () => {
    expect(pageAt([500, 500])).toBe("left");
    expect(pageAt([1000, 500])).toBe("right");
    expect(pageAt([100, 500])).toBeNull();
    expect(pageAt([1320, 480])).toBeNull();
    const [x, y] = clampToPage("left", [262, 812]);
    expect(x).toBeGreaterThan(262);
    expect(y).toBeLessThan(720);
    expect(clampToPage("right", [1000, 500])).toEqual([1000, 500]);
  });
});
