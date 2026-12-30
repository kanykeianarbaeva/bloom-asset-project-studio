import { describe, expect, it } from "vitest";
import {
  dateKey,
  emptyCheckin,
  formatDiaryDate,
  isEditable,
  openableDays,
  putEntry,
  readDiary,
  readSessionId,
  saveEntry,
  type DiaryEntry,
} from "@/lib/bloom-diary";
import { FIRST_ROW, PAGE_ROWS, layoutDay, pageOfCaret, rowStarts } from "@/lib/diary-layout";

const entry = (id: string, text: string, sessionId = "s1"): DiaryEntry => ({
  id,
  time: "14:32",
  text,
  sessionId,
});
const memory = (initial: Record<string, string> = {}) => {
  const data = { ...initial };
  return {
    data,
    getItem: (key: string) => data[key] ?? null,
    setItem: (key: string, value: string) => void (data[key] = value),
  };
};
const wrapTen = (paragraph: string) =>
  Array.from({ length: Math.max(1, Math.ceil(paragraph.length / 10)) }, (_, i) => i * 10);

describe("Diary storage", () => {
  it("uses the local date and names it in both languages", () => {
    expect(dateKey(new Date(2026, 11, 17, 0, 1))).toBe("2026-12-17");
    expect(formatDiaryDate("2026-12-17", "ru")).toBe("17 декабря 2026, четверг");
    expect(formatDiaryDate("2026-12-17", "en")).toBe("Thursday, December 17, 2026");
  });

  it("saves, updates and removes an entry without touching the rest of the day", () => {
    const storage = memory({
      "bloom.diary.v1": JSON.stringify({
        days: { "2026-12-17": { checkin: { mood: 2 }, later: ["x"] } },
      }),
    });
    saveEntry(storage, "2026-12-17", entry("a", "one"));
    saveEntry(storage, "2026-12-17", entry("b", "two"));
    saveEntry(storage, "2026-12-17", entry("a", "one!"));
    expect(readDiary(storage).days["2026-12-17"]).toEqual({
      checkin: { ...emptyCheckin, mood: 2 },
      later: ["x"],
      entries: [entry("a", "one!"), entry("b", "two")],
    });
    saveEntry(storage, "2026-12-17", entry("a", ""));
    expect(readDiary(storage).days["2026-12-17"]!.entries).toEqual([entry("b", "two")]);
  });

  it("opens a damaged store as an empty diary and reports a full one", () => {
    expect(readDiary({ getItem: () => "{oops" })).toEqual({ days: {} });
    const full = {
      getItem: () => null,
      setItem: () => {
        throw new Error("quota");
      },
    };
    expect(saveEntry(full, "2026-12-17", entry("a", "x"))).toBe(false);
  });

  it("skips empty and future days, and always has today", () => {
    let diary = putEntry({ days: {} }, "2026-12-10", entry("a", "x"));
    diary = putEntry(diary, "2026-12-12", entry("b", "  "));
    diary = putEntry(diary, "2026-12-30", entry("c", "x"));
    expect(openableDays(diary, "2026-12-17")).toEqual(["2026-12-10", "2026-12-17"]);
  });

  it("allows editing only today and only in the session that wrote the entry", () => {
    const written = entry("a", "x", "s1");
    expect(isEditable(written, "2026-12-17", "2026-12-17", "s1")).toBe(true);
    expect(isEditable(written, "2026-12-17", "2026-12-17", "s2")).toBe(false);
    expect(isEditable(written, "2026-12-17", "2026-12-18", "s1")).toBe(false);
  });

  it("keeps one session id per tab", () => {
    const storage = memory();
    expect(readSessionId(storage)).toBe(readSessionId(storage));
    expect(readSessionId(memory())).not.toBe(readSessionId(storage));
  });
});

describe("Diary pages", () => {
  it("counts wrapped rows, empty rows and a trailing line break", () => {
    expect(rowStarts("", wrapTen)).toEqual([0]);
    expect(rowStarts("0123456789ab\n\nx\n", wrapTen)).toEqual([0, 10, 13, 14, 16]);
  });

  it("continues a long entry on the next pages without losing a letter", () => {
    const text = Array.from({ length: 40 }, (_, i) => `line ${i}`).join("\n");
    const pages = layoutDay([entry("a", text)], wrapTen);
    expect(pages.length).toBe(4);
    const parts = pages.flat().filter((item) => item.type === "text");
    expect(parts.map((part) => text.slice(part.start, part.end)).join("")).toBe(text);
    for (const part of parts) expect(part.row + part.rows).toBeLessThanOrEqual(PAGE_ROWS);
    expect(pages[1]![0]!.row).toBe(FIRST_ROW);
  });

  it("moves the caret to the next page when the text passes the edge", () => {
    const text = "x\n".repeat(20);
    const pages = layoutDay([entry("a", text)], wrapTen);
    expect(pageOfCaret(pages, "a", 0)).toBe(0);
    expect(pageOfCaret(pages, "a", text.length)).toBe(1);
  });

  it("never leaves a time alone at the foot of a page", () => {
    const first = "x\n".repeat(PAGE_ROWS - FIRST_ROW - 4) + "x";
    const pages = layoutDay([entry("a", first), entry("b", "y")], wrapTen);
    expect(pages[1]![0]).toMatchObject({ type: "time", row: FIRST_ROW });
  });
});
