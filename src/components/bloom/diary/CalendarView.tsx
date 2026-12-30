import { useEffect, useMemo, useState } from "react";
import woodDay from "@/assets/desk-phone_day.webp";
import woodNight from "@/assets/desk-phone_night.webp";
import clipboardDay from "@/assets/clipboard_day.webp";
import clipboardNight from "@/assets/clipboard_night.webp";
import {
  BLOOM_DIARY_KEY,
  dateKey,
  formatDiaryDate,
  hasCheckin,
  hasEntries,
  readDiary,
  type DiarySection,
  type StarId,
} from "@/lib/bloom-diary";
import type { BloomLanguage, BloomTheme } from "@/lib/bloom-settings";
import {
  isSameMonth,
  monthCells,
  monthOf,
  monthTitle,
  shiftMonth,
  type Month,
} from "@/lib/calendar";
import { moodIcons, moodNames } from "./moods";
import { HandCircle } from "./HandCircle";
import {
  SHEET_HEIGHT,
  SHEET_WIDTH,
  clipboardFocus,
  clipboardStars,
  phoneClipboard,
  sheetMatrix,
} from "./geometry";
import { StarSticker } from "./StarSticker";
import { StageView } from "./StageView";
import { useClock } from "./useClock";

interface CalendarViewProps {
  theme: BloomTheme;
  language: BloomLanguage;
  closing: boolean;
  /** The diary lies on top of the calendar. */
  covered: boolean;
  /** Stars that lie on the desk now. */
  stars: StarId[];
  onClose: () => void;
  onOpenDay: (day: string, section: DiarySection) => void;
}

const copy = {
  ru: {
    label: "Календарь настроения",
    weekdays: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"],
    back: "Предыдущий месяц",
    forward: "Следующий месяц",
    legend: "Что значат цвета",
    today: "сегодня",
    checkin: "есть чек-ин",
    entries: "есть записи",
  },
  en: {
    label: "Mood calendar",
    weekdays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    back: "Previous month",
    forward: "Next month",
    legend: "What the colors mean",
    today: "today",
    checkin: "has a check-in",
    entries: "has entries",
  },
};

const wood = { day: woodDay, night: woodNight };
const scenes = { day: clipboardDay, night: clipboardNight };

export function CalendarView({
  theme,
  language,
  closing,
  covered,
  stars,
  onClose,
  onOpenDay,
}: CalendarViewProps) {
  const text = copy[language];
  const [clock] = useClock();
  const today = dateKey(clock);
  const thisMonth = useMemo(() => monthOf(today), [today]);
  const [chosen, setChosen] = useState<Month | null>(null);
  const [diary, setDiary] = useState(() => readDiary(window.localStorage));

  // Whatever was written in the diary shows up as soon as it is put away.
  useEffect(() => {
    if (!covered) setDiary(readDiary(window.localStorage));
  }, [covered]);
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === BLOOM_DIARY_KEY || event.key === null) {
        setDiary(readDiary(window.localStorage));
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const month = chosen ?? thisMonth;
  const isLast = isSameMonth(month, thisMonth);
  const go = (by: number) => {
    const next = shiftMonth(month, by);
    setChosen(isSameMonth(next, thisMonth) ? null : next);
  };

  useEffect(() => {
    if (covered || closing) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (document.querySelector(".menu-layer")) return;
      if (event.key !== "PageUp" && event.key !== "PageDown") return;
      event.preventDefault();
      if (event.key === "PageUp") go(-1);
      else if (!isLast) go(1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const cell = (key: string | null, index: number) => {
    if (!key) return <span key={`blank-${index}`} className="calendar-cell" />;
    const day = diary.days[key];
    const mood = key <= today ? day?.checkin?.mood : null;
    const written = hasEntries(day);
    const checked = hasCheckin(day);
    const openable = key <= today && (checked || written);
    const section: DiarySection = checked ? "checkin" : "entries";
    // A dot for a day with only one of the two, and for one that has no mood to show.
    const dot = openable && (checked !== written || !mood);
    const number = (
      <>
        {mood ? <span className={`calendar-mood calendar-mood--${mood}`} /> : null}
        <span className={`calendar-number ${dot ? "has-dot" : ""}`}>{Number(key.slice(-2))}</span>
        {key === today ? <HandCircle /> : null}
      </>
    );
    if (!openable) {
      return (
        <span
          key={key}
          className={`calendar-cell ${key > today ? "is-future" : ""}`}
          data-date={key}
          aria-current={key === today ? "date" : undefined}
        >
          {number}
        </span>
      );
    }
    const label = [
      formatDiaryDate(key, language),
      key === today ? text.today : null,
      mood ? moodNames[language][mood - 1] : null,
      checked ? text.checkin : null,
      written ? text.entries : null,
    ]
      .filter(Boolean)
      .join(", ");
    return (
      <button
        key={key}
        type="button"
        className="calendar-cell calendar-day"
        data-day={key}
        aria-label={label}
        aria-current={key === today ? "date" : undefined}
        onClick={() => onOpenDay(key, section)}
      >
        {number}
      </button>
    );
  };

  return (
    <StageView
      theme={theme}
      scenes={scenes}
      focus={clipboardFocus}
      label={text.label}
      testId="calendar"
      closing={closing}
      covered={covered}
      onClose={onClose}
      phoneFocus={phoneClipboard}
      phoneWood={wood}
      steps={{ back: () => go(-1), forward: isLast ? null : () => go(1) }}
    >
      <div className="calendar-board" />
      <div className="sticker-layer" aria-hidden="true">
        {stars.map((star) => (
          <span
            key={star}
            className="sticker is-loose"
            style={{ left: clipboardStars[star][0], top: clipboardStars[star][1] }}
          >
            <StarSticker star={star} />
          </span>
        ))}
      </div>
      <div
        className="calendar-sheet"
        style={{ width: SHEET_WIDTH, height: SHEET_HEIGHT, transform: sheetMatrix }}
      >
        <div className="calendar-head">
          <button
            type="button"
            className="calendar-arrow"
            aria-label={text.back}
            title={text.back}
            onClick={() => go(-1)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M16 3.5C12.6 6.6 9.4 9.2 6.4 12c3.2 2.7 6.4 5.4 9.8 8.4" />
            </svg>
          </button>
          <h2 aria-live="polite">{monthTitle(month, language)}</h2>
          <button
            type="button"
            className="calendar-arrow"
            aria-label={text.forward}
            title={text.forward}
            disabled={isLast}
            onClick={() => go(1)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M8 3.5c3.4 3.1 6.6 5.7 9.6 8.5-3.2 2.7-6.4 5.4-9.8 8.4" />
            </svg>
          </button>
        </div>
        <div className="calendar-weekdays" aria-hidden="true">
          {text.weekdays.map((name) => (
            <span key={name}>{name}</span>
          ))}
        </div>
        <div key={`${month.year}-${month.month}`} className="calendar-grid">
          {monthCells(month).map(cell)}
        </div>
        <ul className="calendar-legend" aria-label={text.legend}>
          {moodIcons.map((icon, index) => (
            <li key={icon} title={moodNames[language][index]}>
              <img src={icon} alt={moodNames[language][index]} draggable={false} />
            </li>
          ))}
        </ul>
      </div>
    </StageView>
  );
}
