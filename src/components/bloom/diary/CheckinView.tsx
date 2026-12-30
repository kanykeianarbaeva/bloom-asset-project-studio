import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BLOOM_DIARY_KEY,
  checkinDays,
  dateKey,
  emptyCheckin,
  hasEntries,
  readDiary,
  saveCheckin,
  type Checkin,
} from "@/lib/bloom-diary";
import { rowStarts } from "@/lib/diary-layout";
import { BookView, usePageTurn, type BookProps } from "./BookView";
import { CheckinPageView, GRATEFUL_INDENT, type CheckinRows } from "./CheckinPageView";
import { PAGE_WIDTH } from "./geometry";
import { useClock } from "./useClock";
import { usePageWrap } from "./usePageWrap";

const nothing = () => undefined;

/** One check-in a day: it can be changed until midnight, the past ones can only be read. */
export function CheckinView({ language, initialDay, onSwitch, ...book }: BookProps) {
  const [clock, setClock] = useClock();
  const today = dateKey(clock);
  const [diary, setDiary] = useState(() => readDiary(window.localStorage));
  const [chosen, setChosen] = useState<string | null>(initialDay);
  const [saveFailed, setSaveFailed] = useState(false);
  const [freshPhrase, setFreshPhrase] = useState(false);
  const { turn, startTurn } = usePageTurn<string>();

  const grateful = usePageWrap(nothing);
  const best = usePageWrap(nothing);
  const rows = useRef<CheckinRows>({ grateful: () => 1, best: () => 1 });
  rows.current = {
    grateful: (text) => rowStarts(text, grateful.wrap).length,
    best: (text) => rowStarts(text, best.wrap).length,
  };

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === BLOOM_DIARY_KEY || event.key === null) {
        setDiary(readDiary(window.localStorage));
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const days = useMemo(() => checkinDays(diary, today), [diary, today]);
  const day = chosen && days.includes(chosen) ? chosen : today;
  const index = days.indexOf(day);

  const shownPhrase = diary.days[today]?.checkin?.affirmation ?? null;
  const change = useCallback(
    (next: Checkin) => {
      const now = new Date();
      if (dateKey(now) !== today) {
        // Midnight has passed: this page is already yesterday's.
        setClock(now);
        return;
      }
      setFreshPhrase(next.affirmation !== shownPhrase);
      setDiary((current) => ({
        days: {
          ...current.days,
          [today]: { entries: [], ...current.days[today], checkin: next },
        },
      }));
      setSaveFailed(!saveCheckin(window.localStorage, today, next));
    },
    [today, shownPhrase, setClock],
  );

  return (
    <BookView
      {...book}
      language={language}
      section="checkin"
      pageOf={(side, at) => ({
        day: at,
        page: side === "left" ? 0 : 1,
        isLast: side === "right",
      })}
      bookmark={{
        label: language === "en" ? "Entries" : "Записи дня",
        empty:
          day === today || hasEntries(diary.days[day])
            ? null
            : language === "en"
              ? "No entries on this day"
              : "В этот день записей нет",
        onClick: () => onSwitch(day),
      }}
      label={language === "en" ? "Daily check-in" : "Чек-ин дня"}
      spread={day}
      previous={days[index - 1] ?? null}
      next={days[index + 1] ?? null}
      turn={turn}
      onTurn={(target, forward) => {
        startTurn(day, forward);
        setFreshPhrase(false);
        setChosen(target === today ? null : target);
      }}
      renderPage={(side, shown, live) => (
        <CheckinPageView
          side={side}
          day={shown}
          checkin={diary.days[shown]?.checkin ?? emptyCheckin}
          language={language}
          onChange={live && shown === today ? change : undefined}
          rows={rows}
          freshPhrase={live && freshPhrase}
          live={live}
        />
      )}
      saveFailed={saveFailed}
    >
      <div
        ref={grateful.ruler}
        className="diary-text diary-ruler"
        style={{ width: PAGE_WIDTH - GRATEFUL_INDENT }}
        aria-hidden="true"
      />
      <div
        ref={best.ruler}
        className="diary-text diary-ruler"
        style={{ width: PAGE_WIDTH }}
        aria-hidden="true"
      />
    </BookView>
  );
}
