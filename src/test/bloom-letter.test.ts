import { describe, expect, it } from "vitest";
import { letterCopy } from "@/lib/letter";

describe("welcome letter", () => {
  it("says the same number of things in both languages", () => {
    expect(letterCopy.en.paragraphs).toHaveLength(letterCopy.ru.paragraphs.length);
    expect(letterCopy.en.things).toHaveLength(letterCopy.ru.things.length);
  });
});
