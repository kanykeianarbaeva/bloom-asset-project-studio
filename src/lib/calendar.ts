import type { BloomLanguage } from "./bloom-settings";

export interface Month {
  year: number;
  /** 0 is January. */
  month: number;
}

const pad = (value: number) => String(value).padStart(2, "0");

export function monthOf(key: string): Month {
  const [year = 1970, month = 1] = key.split("-").map(Number);
  return { year, month: month - 1 };
}

export function shiftMonth({ year, month }: Month, by: number): Month {
  const date = new Date(year, month + by, 1);
  return { year: date.getFullYear(), month: date.getMonth() };
}

export function isSameMonth(a: Month, b: Month): boolean {
  return a.year === b.year && a.month === b.month;
}

/** Weeks from Monday to Sunday; null stands for a cell outside the month. */
export function monthCells({ year, month }: Month): (string | null)[] {
  const before = (new Date(year, month, 1).getDay() + 6) % 7;
  const length = new Date(year, month + 1, 0).getDate();
  const cells: (string | null)[] = Array<null>(before).fill(null);
  for (let day = 1; day <= length; day += 1) cells.push(`${year}-${pad(month + 1)}-${pad(day)}`);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export function monthTitle({ year, month }: Month, language: BloomLanguage): string {
  const name = new Date(year, month, 1).toLocaleDateString(language === "en" ? "en-US" : "ru-RU", {
    month: "long",
  });
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} ${year}`;
}
