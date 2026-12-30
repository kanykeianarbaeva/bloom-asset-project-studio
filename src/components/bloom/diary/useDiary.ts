import { useCallback, useEffect, useState } from "react";
import { useClock } from "./useClock";
import {
  BLOOM_DIARY_KEY,
  dateKey,
  newId,
  readDiary,
  readSessionId,
  saveEntry,
  timeLabel,
  type Diary,
  type DiaryEntry,
} from "@/lib/bloom-diary";

const entriesOf = (diary: Diary, day: string) => diary.days[day]?.entries ?? [];

const withEntries = (diary: Diary, day: string, entries: DiaryEntry[]): Diary => ({
  days: { ...diary.days, [day]: { ...diary.days[day], entries } },
});

/** Today's page always has a place to write: an entry without text, which is not saved yet. */
function withBlankEntry(diary: Diary, day: string, sessionId: string, fresh: boolean): Diary {
  const entries = entriesOf(diary, day).filter((entry) => entry.text !== "" || !fresh);
  if (!fresh && entries.some((entry) => entry.sessionId === sessionId)) return diary;
  return withEntries(diary, day, [...entries, { id: newId(), time: "", text: "", sessionId }]);
}

export function useDiary(startNewEntry: boolean) {
  const [sessionId] = useState(() => readSessionId(window.sessionStorage));
  const [clock, setClock] = useClock();
  const today = dateKey(clock);
  const [diary, setDiary] = useState(() =>
    withBlankEntry(readDiary(window.localStorage), today, sessionId, startNewEntry),
  );
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    setDiary((current) => withBlankEntry(current, today, sessionId, false));
  }, [today, sessionId]);

  // Another tab has written something.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== BLOOM_DIARY_KEY && event.key !== null) return;
      setDiary((current) => {
        const stored = readDiary(window.localStorage);
        const mine = entriesOf(current, today).filter((entry) => entry.text === "");
        return withEntries(stored, today, [...entriesOf(stored, today), ...mine]);
      });
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [today]);

  const writeText = useCallback(
    (entry: DiaryEntry, text: string) => {
      const now = new Date();
      if (dateKey(now) !== today) {
        // Midnight has passed: this page is already yesterday's.
        setClock(now);
        return false;
      }
      const next = { ...entry, text, time: entry.time || timeLabel(now) };
      setDiary((current) =>
        withEntries(
          current,
          today,
          entriesOf(current, today).map((item) => (item.id === entry.id ? next : item)),
        ),
      );
      setSaveFailed(!saveEntry(window.localStorage, today, next));
      return true;
    },
    [today, setClock],
  );

  const addEntry = useCallback(
    () => setDiary((current) => withBlankEntry(current, today, sessionId, true)),
    [today, sessionId],
  );

  return { diary, today, timeNow: timeLabel(clock), sessionId, saveFailed, writeText, addEntry };
}
