import { describe, expect, it } from "vitest";
import {
  affirmationGroup,
  affirmations,
  findAffirmation,
  pickAffirmation,
} from "@/lib/affirmations";
import {
  checkinDays,
  emptyCheckin,
  parseCheckin,
  readDiary,
  saveCheckin,
  saveEntry,
  type Checkin,
} from "@/lib/bloom-diary";
import { fitInsertion } from "@/lib/fit-text";

const memory = () => {
  const data: Record<string, string> = {};
  return {
    getItem: (key: string) => data[key] ?? null,
    setItem: (key: string, value: string) => void (data[key] = value),
  };
};
const day = "2026-12-28";
const checkin: Checkin = { ...emptyCheckin, mood: 2, grateful: ["чай", "", ""] };
const entry = { id: "a", time: "10:00", text: "x", sessionId: "s" };

describe("Check-in storage", () => {
  it("lives in one day with the entries and neither erases the other", () => {
    const storage = memory();
    saveEntry(storage, day, entry);
    saveCheckin(storage, day, checkin);
    saveEntry(storage, day, { ...entry, text: "xy" });
    expect(readDiary(storage).days[day]).toEqual({ entries: [{ ...entry, text: "xy" }], checkin });
  });

  it("forgets a check-in from which every answer was taken back", () => {
    const storage = memory();
    saveCheckin(storage, day, checkin);
    saveCheckin(storage, day, emptyCheckin);
    expect(readDiary(storage).days[day]!.checkin).toBeUndefined();
  });

  it("ignores broken fields", () => {
    expect(parseCheckin({ mood: 9, heart: "2", grateful: "no", best: 4 })).toBeUndefined();
    expect(parseCheckin({ mood: 5, heart: 0, grateful: [1, "б"] })).toEqual({
      ...emptyCheckin,
      mood: 5,
      grateful: ["", "б", ""],
    });
  });

  it("opens only days with a check-in, and today", () => {
    const storage = memory();
    saveEntry(storage, "2026-12-20", entry);
    saveCheckin(storage, "2026-12-21", checkin);
    expect(checkinDays(readDiary(storage), day)).toEqual(["2026-12-21", day]);
  });
});

describe("Affirmations", () => {
  it("follow the mood and the heart", () => {
    expect(affirmationGroup(null, null)).toBe("calm");
    expect(affirmationGroup(1, 2)).toBe("bright");
    expect(affirmationGroup(1, 3)).toBe("soft");
    expect(affirmationGroup(4, 1)).toBe("soft");
    expect(affirmationGroup(5, null)).toBe("soft");
    expect(affirmationGroup(2, 1)).toBe("calm");
    expect(affirmationGroup(null, 1)).toBe("bright");
  });

  it("never repeat the phrase on the page, and stay in the group", () => {
    for (const group of ["soft", "calm", "bright"] as const) {
      for (const { id } of affirmations.filter((item) => item.group === group)) {
        for (const random of [0, 0.5, 0.999]) {
          const next = pickAffirmation(group, id, () => random);
          expect(next.group).toBe(group);
          expect(next.id).not.toBe(id);
        }
      }
    }
  });

  it("have unique ids and both languages", () => {
    expect(new Set(affirmations.map((item) => item.id)).size).toBe(affirmations.length);
    expect(affirmations.every((item) => item.ru && item.en)).toBe(true);
    expect(findAffirmation("nope")).toBeUndefined();
  });
});

describe("Lines with limited room", () => {
  const five = (text: string) => text.length <= 5;
  it("lets in what fits and stops the rest", () => {
    expect(fitInsertion("abc", "abcd", 4, five)).toEqual({ text: "abcd", caret: 4 });
    expect(fitInsertion("abcde", "abcdef", 6, five)).toEqual({ text: "abcde", caret: 5 });
    expect(fitInsertion("abcde", "abXcde", 3, five)).toEqual({ text: "abcde", caret: 2 });
    expect(fitInsertion("ab", "aLONGPASTEb", 10, five)).toEqual({ text: "aLONb", caret: 4 });
  });
});
