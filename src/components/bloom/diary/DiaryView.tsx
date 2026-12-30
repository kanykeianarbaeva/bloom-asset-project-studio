import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { hasCheckin, isEditable, openableDays, type DiaryEntry } from "@/lib/bloom-diary";
import { holdsCaret, layoutDay, pageOfCaret } from "@/lib/diary-layout";
import { DiaryPageView, type DiaryWriting } from "./DiaryPageView";
import { playPenStroke } from "@/lib/bloom-sound";
import { BookView, usePageTurn, type BookProps } from "./BookView";
import { PAGE_WIDTH, type Side } from "./geometry";
import { useDiary } from "./useDiary";
import { usePageWrap } from "./usePageWrap";
import { usePhone } from "./usePhone";

interface DiaryViewProps extends BookProps {
  /** The pen starts a new entry, the diary opens today's page as it is. */
  startNewEntry: boolean;
}

/** A spread is two pages of one day: part 0 holds pages 0 and 1, part 1 holds 2 and 3. */
interface Spread {
  day: string;
  part: number;
}

export function DiaryView({
  language,
  startNewEntry,
  initialDay,
  onSwitch,
  ...book
}: DiaryViewProps) {
  const { diary, today, timeNow, sessionId, saveFailed, writeText, addEntry } =
    useDiary(startNewEntry);

  const [chosen, setChosen] = useState<Spread | null>(
    initialDay ? { day: initialDay, part: 0 } : null,
  );
  const phone = usePhone();
  const { turn, startTurn } = usePageTurn<Spread>();
  const caret = useRef<{ entryId: string; position: number } | "end" | null>(
    // A phone would cover the page with its keyboard, so there a tap starts the writing.
    phone || (initialDay && initialDay !== today) ? null : "end",
  );
  const { ruler, wrap, measured } = usePageWrap(() => {
    // Rows may move to another page, so remember where the person is writing.
    const input = document.activeElement;
    if (caret.current || !(input instanceof HTMLTextAreaElement) || !input.dataset["entry"]) return;
    caret.current = {
      entryId: input.dataset["entry"],
      position: Number(input.dataset["start"]) + input.selectionStart,
    };
  });

  const pagesOf = useMemo(() => {
    const known = new Map<string, ReturnType<typeof layoutDay>>();
    return (day: string) => {
      const ready = known.get(day);
      if (ready) return ready;
      const entries = diary.days[day]?.entries ?? [];
      const pages = layoutDay(
        entries,
        wrap,
        day === today && entries.length > 0 && entries.every((entry) => entry.text.trim() !== ""),
      );
      known.set(day, pages);
      return pages;
    };
  }, [diary, today, wrap]);

  const days = useMemo(() => openableDays(diary, today), [diary, today]);
  const partsOf = useCallback((day: string) => Math.ceil(pagesOf(day).length / 2), [pagesOf]);

  const spread = useMemo<Spread>(() => {
    const day = chosen && days.includes(chosen.day) ? chosen.day : today;
    const lastPart = partsOf(day) - 1;
    return { day, part: chosen?.day === day ? Math.min(chosen.part, lastPart) : lastPart };
  }, [chosen, days, today, partsOf]);

  const dayIndex = days.indexOf(spread.day);
  const previousDay = days[dayIndex - 1];
  const nextDay = days[dayIndex + 1];
  const previous: Spread | null =
    spread.part > 0
      ? { day: spread.day, part: spread.part - 1 }
      : previousDay
        ? { day: previousDay, part: partsOf(previousDay) - 1 }
        : null;
  const next: Spread | null =
    spread.part + 1 < partsOf(spread.day)
      ? { day: spread.day, part: spread.part + 1 }
      : nextDay
        ? { day: nextDay, part: 0 }
        : null;

  const goTo = useCallback(
    (target: Spread, forward: boolean) => {
      setChosen(target);
      startTurn(spread, forward);
    },
    [spread, startTurn],
  );

  // Puts the caret where the writing goes on, turning the page when the text moves over.
  useLayoutEffect(() => {
    const wanted = caret.current;
    if (!wanted || !measured) return;
    const entries = diary.days[today]?.entries ?? [];
    const mine = entries.filter((entry) => isEditable(entry, today, today, sessionId));
    const entry =
      wanted === "end" ? mine[mine.length - 1] : mine.find((item) => item.id === wanted.entryId);
    if (!entry) return;
    const position = wanted === "end" ? entry.text.length : wanted.position;
    const pages = pagesOf(today);
    const pageIndex = pageOfCaret(pages, entry.id, position);
    if (pageIndex < 0) return;
    const part = Math.floor(pageIndex / 2);
    if (spread.day !== today || spread.part !== part) {
      goTo({ day: today, part }, spread.day !== today || part > spread.part);
      return;
    }
    const item = pages[pageIndex]!.find((candidate) => holdsCaret(candidate, entry.id, position));
    if (item?.type !== "text") return;
    const input = document.querySelector<HTMLTextAreaElement>(
      `textarea[data-entry="${entry.id}"][data-start="${item.start}"]`,
    );
    if (!input) return;
    if (document.activeElement !== input) input.focus({ preventScroll: true });
    const offset = Math.min(position - item.start, input.value.length);
    if (input.selectionStart !== offset || input.selectionEnd !== offset) {
      input.setSelectionRange(offset, offset);
    }
    caret.current = null;
  });

  const writing: DiaryWriting = {
    canEdit: (entry: DiaryEntry) => isEditable(entry, spread.day, today, sessionId),
    onText: (entry, value, position) => {
      if (value.length > entry.text.length) playPenStroke();
      if (writeText(entry, value)) caret.current = { entryId: entry.id, position };
    },
    onCaret: (entry, position) => {
      caret.current = { entryId: entry.id, position };
      // Only the caret moves, so ask for a render by hand.
      setChosen({ ...spread });
    },
    onAdd: () => {
      caret.current = "end";
      addEntry();
    },
  };

  const page = (side: Side, at: Spread, live: boolean) => (
    <DiaryPageView
      side={side}
      day={at.day}
      page={pagesOf(at.day)[at.part * 2 + (side === "left" ? 0 : 1)]}
      language={language}
      timeNow={timeNow}
      writing={live ? writing : undefined}
    />
  );
  return (
    <BookView
      {...book}
      language={language}
      section="entries"
      pageOf={(side, at) => ({
        day: at.day,
        page: at.part * 2 + (side === "left" ? 0 : 1),
        isLast: side === "right" && at.part === partsOf(at.day) - 1,
      })}
      bookmark={{
        label: language === "en" ? "Check-in" : "Чек-ин дня",
        empty:
          spread.day === today || hasCheckin(diary.days[spread.day])
            ? null
            : language === "en"
              ? "No check-in on this day"
              : "В этот день чек-ина нет",
        onClick: () => onSwitch(spread.day),
      }}
      isBlank={(side, at) =>
        at.day !== today && !pagesOf(at.day)[at.part * 2 + (side === "left" ? 0 : 1)]?.length
      }
      startSide={
        spread.day === today && pagesOf(today).length > spread.part * 2 + 1 ? "right" : "left"
      }
      label={language === "en" ? "Diary" : "Дневник"}
      spread={spread}
      previous={previous}
      next={next}
      turn={turn}
      onTurn={goTo}
      renderPage={page}
      saveFailed={saveFailed}
      onPaperClick={() => {
        // A click on empty paper goes on with the last entry of the day.
        if (spread.day !== today || window.getSelection()?.toString()) return;
        if (document.activeElement instanceof HTMLTextAreaElement) return;
        caret.current = "end";
        setChosen({ ...spread });
      }}
    >
      <div
        ref={ruler}
        className="diary-text diary-ruler"
        style={{ width: PAGE_WIDTH }}
        aria-hidden="true"
      />
    </BookView>
  );
}
