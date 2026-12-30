import type { DiaryEntry } from "./bloom-diary";

/** Rows of a ruled page. The date takes the first row, the second one stays empty. */
export const PAGE_ROWS = 15;
export const FIRST_ROW = 2;

export type PageItem =
  | { type: "time"; row: number; entry: DiaryEntry }
  | {
      type: "text";
      row: number;
      rows: number;
      entry: DiaryEntry;
      start: number;
      end: number;
      /** The segment ends with a line break that is not shown, because the page ends there. */
      glued: boolean;
      last: boolean;
    }
  | { type: "add"; row: number };

export type DiaryPage = PageItem[];

/** Returns the offsets at which the rows of one paragraph begin; the first is 0. */
export type WrapParagraph = (paragraph: string) => number[];

export function rowStarts(text: string, wrap: WrapParagraph): number[] {
  const starts: number[] = [];
  let offset = 0;
  for (const paragraph of text.split("\n")) {
    for (const start of wrap(paragraph)) starts.push(offset + start);
    offset += paragraph.length + 1;
  }
  return starts;
}

/** Lays the entries of one day out on as many pages as they need, like on real paper. */
export function layoutDay(
  entries: DiaryEntry[],
  wrap: WrapParagraph,
  withAdd = false,
): DiaryPage[] {
  let page: DiaryPage = [];
  const pages = [page];
  let row = FIRST_ROW;
  const turn = () => {
    page = [];
    pages.push(page);
    row = FIRST_ROW;
  };

  entries.forEach((entry, index) => {
    if (index > 0 && row > FIRST_ROW) row += 1;
    // The time never stays alone at the foot of a page.
    if (row + 2 > PAGE_ROWS) turn();
    page.push({ type: "time", row, entry });
    row += 1;

    const starts = rowStarts(entry.text, wrap);
    for (let from = 0; from < starts.length;) {
      if (row >= PAGE_ROWS) turn();
      const to = Math.min(starts.length, from + PAGE_ROWS - row);
      const last = to === starts.length;
      const start = starts[from]!;
      const end = last ? entry.text.length : starts[to]!;
      const glued = !last && entry.text[end - 1] === "\n";
      page.push({ type: "text", row, rows: to - from, entry, start, end, glued, last });
      row += to - from;
      from = to;
    }
  });

  if (withAdd) {
    if (row > FIRST_ROW) row += 1;
    if (row >= PAGE_ROWS) turn();
    page.push({ type: "add", row });
  }
  return pages;
}

/** Index of the page on which the caret of an entry stands. */
export function pageOfCaret(pages: DiaryPage[], entryId: string, position: number): number {
  let found = -1;
  pages.forEach((page, index) => {
    if (page.some((item) => holdsCaret(item, entryId, position))) found = index;
  });
  return found;
}

export function holdsCaret(item: PageItem, entryId: string, position: number): boolean {
  if (item.type !== "text" || item.entry.id !== entryId || position < item.start) return false;
  return item.last || position < item.end;
}
