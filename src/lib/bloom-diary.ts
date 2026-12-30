export interface DiaryEntry {
  id: string;
  /** Local time of creation, HH:MM. */
  time: string;
  text: string;
  sessionId: string;
}

export type Mood = 1 | 2 | 3 | 4 | 5;
export type Heart = 1 | 2 | 3;

export interface Checkin {
  /** 1 very good, 2 calm, 3 neutral, 4 sad, 5 angry. */
  mood: Mood | null;
  /** 1 full of energy, 2 fine, 3 burnt out. */
  heart: Heart | null;
  /** Id of the affirmation that was shown. */
  affirmation: string | null;
  grateful: [string, string, string];
  best: string;
}

export type DiarySection = "entries" | "checkin";
export type StarId = 1 | 2 | 3 | 4 | 5;

export interface Sticker {
  id: string;
  star: StarId;
  section: DiarySection;
  /** Page of the day in its section: 0 is the left page of the first spread. */
  page: number;
  /** Centre of the star, as a share of the picture of the open diary. */
  x: number;
  y: number;
}

export interface DiaryDay {
  entries: DiaryEntry[];
  checkin?: Checkin;
  stickers?: Sticker[];
}

export const emptyCheckin: Checkin = {
  mood: null,
  heart: null,
  affirmation: null,
  grateful: ["", "", ""],
  best: "",
};

export interface Diary {
  /** Keys are local dates, YYYY-MM-DD. */
  days: Record<string, DiaryDay>;
}

export const BLOOM_DIARY_KEY = "bloom.diary.v1";
export const BLOOM_SESSION_KEY = "bloom.session.v1";
export const BLOOM_DESK_STARS_KEY = "bloom.desk-stars.v1";

type ReadableStorage = Pick<Storage, "getItem">;
type DiaryStorage = Pick<Storage, "getItem" | "setItem">;

const pad = (value: number) => String(value).padStart(2, "0");

export function dateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function timeLabel(date: Date): string {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function formatDiaryDate(key: string, language: "ru" | "en"): string {
  const [year = 1970, month = 1, day = 1] = key.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  if (language === "en") {
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }
  const dayAndMonth = date.toLocaleDateString("ru-RU", { day: "numeric", month: "long" });
  return `${dayAndMonth} ${year}, ${date.toLocaleDateString("ru-RU", { weekday: "long" })}`;
}

export function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/** One id for as long as the tab lives: it survives a reload, but not closing. */
export function readSessionId(storage: DiaryStorage): string {
  const fresh = newId();
  try {
    const stored = storage.getItem(BLOOM_SESSION_KEY);
    if (stored) return stored;
    storage.setItem(BLOOM_SESSION_KEY, fresh);
  } catch {
    // Without session storage the entries stay editable until the page closes.
  }
  return fresh;
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function isEntry(value: unknown): value is DiaryEntry {
  return (
    isObject(value) &&
    ["id", "time", "text", "sessionId"].every((field) => typeof value[field] === "string")
  );
}

/** Reads a stored check-in field by field; undefined when there is nothing in it. */
export function parseCheckin(value: unknown): Checkin | undefined {
  if (!isObject(value)) return undefined;
  const scale = (field: unknown, max: number) =>
    typeof field === "number" && Number.isInteger(field) && field >= 1 && field <= max
      ? field
      : null;
  const line = (field: unknown) => (typeof field === "string" ? field : "");
  const grateful = Array.isArray(value["grateful"]) ? value["grateful"] : [];
  const checkin: Checkin = {
    mood: scale(value["mood"], 5) as Mood | null,
    heart: scale(value["heart"], 3) as Heart | null,
    affirmation: line(value["affirmation"]) || null,
    grateful: [line(grateful[0]), line(grateful[1]), line(grateful[2])],
    best: line(value["best"]),
  };
  return isCheckinEmpty(checkin) ? undefined : checkin;
}

export function isCheckinEmpty({ mood, heart, affirmation, grateful, best }: Checkin): boolean {
  return !mood && !heart && !affirmation && [...grateful, best].every((text) => text === "");
}

function isSticker(value: unknown): value is Sticker {
  if (!isObject(value)) return false;
  const { id, star, section, page, x, y } = value;
  const share = (part: unknown) => typeof part === "number" && part >= 0 && part <= 1;
  return (
    typeof id === "string" &&
    [1, 2, 3, 4, 5].includes(star as number) &&
    (section === "entries" || section === "checkin") &&
    Number.isInteger(page) &&
    (page as number) >= 0 &&
    share(x) &&
    share(y)
  );
}

export function readDiary(storage: ReadableStorage): Diary {
  const diary: Diary = { days: {} };
  try {
    const parsed: unknown = JSON.parse(storage.getItem(BLOOM_DIARY_KEY) ?? "null");
    if (!isObject(parsed) || !isObject(parsed["days"])) return diary;
    for (const [key, day] of Object.entries(parsed["days"])) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(key) || !isObject(day)) continue;
      // Other fields of a day belong to other parts of Bloom and are kept as they are.
      const { checkin: storedCheckin, stickers: storedStickers, ...rest } = day;
      const checkin = parseCheckin(storedCheckin);
      const stickers = Array.isArray(storedStickers) ? storedStickers.filter(isSticker) : [];
      diary.days[key] = {
        ...rest,
        ...(checkin ? { checkin } : {}),
        ...(stickers.length > 0 ? { stickers } : {}),
        entries: Array.isArray(day["entries"]) ? day["entries"].filter(isEntry) : [],
      };
    }
  } catch {
    // A damaged store opens as an empty diary.
  }
  return diary;
}

/** Puts an entry into its day; an entry left empty is removed. */
export function putEntry(diary: Diary, key: string, entry: DiaryEntry): Diary {
  const day = diary.days[key] ?? { entries: [] };
  const index = day.entries.findIndex((item) => item.id === entry.id);
  let entries: DiaryEntry[];
  if (entry.text === "") entries = day.entries.filter((item) => item.id !== entry.id);
  else if (index < 0) entries = [...day.entries, entry];
  else entries = day.entries.map((item) => (item.id === entry.id ? entry : item));
  return { days: { ...diary.days, [key]: { ...day, entries } } };
}

/** Saves one entry over the freshest stored diary, so that two tabs do not erase each other. */
export function saveEntry(storage: DiaryStorage, key: string, entry: DiaryEntry): boolean {
  try {
    storage.setItem(BLOOM_DIARY_KEY, JSON.stringify(putEntry(readDiary(storage), key, entry)));
    return true;
  } catch {
    return false;
  }
}

/** Saves the check-in of a day over the freshest stored diary. */
export function saveCheckin(storage: DiaryStorage, key: string, checkin: Checkin): boolean {
  try {
    const { days } = readDiary(storage);
    const { checkin: _old, ...day } = days[key] ?? { entries: [] };
    const next: DiaryDay = isCheckinEmpty(checkin) ? day : { ...day, checkin };
    storage.setItem(BLOOM_DIARY_KEY, JSON.stringify({ days: { ...days, [key]: next } }));
    return true;
  } catch {
    return false;
  }
}

/** Days with a check-in, and always today. */
export function checkinDays(diary: Diary, today: string): string[] {
  const days = Object.keys(diary.days).filter((key) => key < today && hasCheckin(diary.days[key]));
  return [...days.sort(), today];
}

function hasStickers(day: DiaryDay | undefined, section: DiarySection): boolean {
  return day?.stickers?.some((sticker) => sticker.section === section) ?? false;
}

/** There is something to see on the pages for writing: words or a star. */
export function hasEntries(day: DiaryDay | undefined): boolean {
  return (
    (day?.entries.some((entry) => entry.text.trim() !== "") ?? false) || hasStickers(day, "entries")
  );
}

export function hasCheckin(day: DiaryDay | undefined): boolean {
  return Boolean(day?.checkin) || hasStickers(day, "checkin");
}

export function saveStickers(storage: DiaryStorage, key: string, stickers: Sticker[]): boolean {
  try {
    const { days } = readDiary(storage);
    const { stickers: _old, ...day } = days[key] ?? { entries: [] };
    const next: DiaryDay = stickers.length > 0 ? { ...day, stickers } : day;
    storage.setItem(BLOOM_DIARY_KEY, JSON.stringify({ days: { ...days, [key]: next } }));
    return true;
  } catch {
    return false;
  }
}

export interface DeskStar {
  id: string;
  star: StarId;
  /** Where it was left beside the open diary, in shares of the picture; null is its own place. */
  at: [number, number] | null;
}

export const allDeskStars: DeskStar[] = ([1, 2, 3, 4, 5] as const).map((star) => ({
  id: `desk-${star}`,
  star,
  at: null,
}));

function isDeskStar(value: unknown): value is DeskStar {
  if (!isObject(value)) return false;
  const { id, star, at } = value;
  const place =
    at === null ||
    (Array.isArray(at) &&
      at.length === 2 &&
      at.every((part) => typeof part === "number" && part >= 0 && part <= 1));
  return typeof id === "string" && [1, 2, 3, 4, 5].includes(star as number) && place;
}

/** Stars on the desk in this tab; after it is closed all five are back in their places. */
export function readDeskStars(storage: ReadableStorage): DeskStar[] {
  try {
    const parsed: unknown = JSON.parse(storage.getItem(BLOOM_DESK_STARS_KEY) ?? "null");
    return Array.isArray(parsed) ? parsed.filter(isDeskStar) : allDeskStars;
  } catch {
    return allDeskStars;
  }
}

export function writeDeskStars(storage: Pick<Storage, "setItem">, stars: DeskStar[]): void {
  try {
    storage.setItem(BLOOM_DESK_STARS_KEY, JSON.stringify(stars));
  } catch {
    // Without session storage the desk simply has all its stars after a reload.
  }
}

/** Days that can be opened: those with entries, and always today. Never the future. */
export function openableDays(diary: Diary, today: string): string[] {
  const days = Object.keys(diary.days).filter((key) => key < today && hasEntries(diary.days[key]));
  return [...days.sort(), today];
}

export function isEditable(
  entry: DiaryEntry,
  key: string,
  today: string,
  sessionId: string,
): boolean {
  return key === today && entry.sessionId === sessionId;
}
