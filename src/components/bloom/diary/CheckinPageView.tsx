import type { ReactNode, RefObject } from "react";
import heart1 from "@/assets/heart1.webp";
import heart2 from "@/assets/heart2.webp";
import heart3 from "@/assets/heart3.webp";
import { affirmationGroup, findAffirmation, pickAffirmation } from "@/lib/affirmations";
import { formatDiaryDate, type Checkin, type Heart, type Mood } from "@/lib/bloom-diary";
import type { BloomLanguage } from "@/lib/bloom-settings";
import { playPenStroke } from "@/lib/bloom-sound";
import { fitInsertion } from "@/lib/fit-text";
import { HandCircle } from "./HandCircle";
import { moodIcons, moodNames } from "./moods";
import { PAGE_HEIGHT, PAGE_WIDTH, ROW_HEIGHT, pageMatrix, type Side } from "./geometry";

/** Numbers stand to the left of the grateful lines. */
export const GRATEFUL_INDENT = 30;
const GRATEFUL_ROWS = 2;
const BEST_ROWS = 5;

const icons = { mood: moodIcons, heart: [heart1, heart2, heart3] };

const copy = {
  ru: {
    mood: "Как настроение сегодня?",
    heart: "Как ты себя чувствуешь?",
    hearts: ["Много сил", "Нормально", "Совсем нет сил"],
    affirmation: "Аффирмация",
    grateful: "За что я благодарен(-на) сегодня?",
    best: "Лучший момент дня",
  },
  en: {
    mood: "How's your mood today?",
    heart: "How are you feeling?",
    hearts: ["Full of energy", "Doing okay", "Running on empty"],
    affirmation: "Affirmation",
    grateful: "What am I grateful for today?",
    best: "Best moment of the day",
  },
};

export interface CheckinRows {
  grateful: (text: string) => number;
  best: (text: string) => number;
}

interface CheckinPageViewProps {
  side: Side;
  day: string;
  checkin: Checkin;
  language: BloomLanguage;
  /** Today's page changes; a past one, and a page in the air, only shows its answers. */
  onChange?: ((next: Checkin) => void) | undefined;
  rows: RefObject<CheckinRows>;
  /** The phrase was asked for just now, so it writes itself. */
  freshPhrase: boolean;
  live: boolean;
}

const at = (row: number) => ({ top: row * ROW_HEIGHT });

export function CheckinPageView({
  side,
  day,
  checkin,
  language,
  onChange,
  rows,
  freshPhrase,
  live,
}: CheckinPageViewProps) {
  const text = copy[language];

  const choices = (kind: "mood" | "heart", row: number) => {
    const names = kind === "mood" ? moodNames[language] : text.hearts;
    const value = checkin[kind];
    return (
      <div
        className={`checkin-choices checkin-choices--${kind} ${value ? "has-choice" : ""}`}
        style={at(row)}
        role="group"
        aria-label={text[kind]}
      >
        {icons[kind].map((icon, index) => {
          const chosen = value === index + 1;
          const next = chosen ? null : index + 1;
          return (
            <button
              key={icon}
              type="button"
              className="checkin-choice"
              aria-label={names[index]}
              title={names[index]}
              aria-pressed={chosen}
              disabled={!onChange}
              onClick={() =>
                onChange?.(
                  kind === "mood"
                    ? { ...checkin, mood: next as Mood | null }
                    : { ...checkin, heart: next as Heart | null },
                )
              }
            >
              <img src={icon} alt="" draggable={false} />
              {chosen ? <HandCircle /> : null}
            </button>
          );
        })}
      </div>
    );
  };

  const field = (
    label: string,
    value: string,
    row: number,
    count: number,
    measure: keyof CheckinRows,
    save: (value: string) => void,
    singleLine = false,
  ): ReactNode => {
    const style = {
      ...at(row),
      height: count * ROW_HEIGHT,
      ...(measure === "grateful"
        ? { left: GRATEFUL_INDENT, width: PAGE_WIDTH - GRATEFUL_INDENT }
        : {}),
    };
    if (!onChange) {
      return (
        <p className="diary-text" style={style}>
          {value}
        </p>
      );
    }
    return (
      <textarea
        className="diary-text diary-input"
        style={style}
        rows={count}
        value={value}
        aria-label={label}
        spellCheck={false}
        onChange={(event) => {
          const input = event.target;
          const typed = singleLine ? input.value.replace(/\n/g, " ") : input.value;
          const fitted = fitInsertion(
            value,
            typed,
            input.selectionStart,
            (candidate) => (rows.current?.[measure](candidate) ?? 1) <= count,
          );
          // Written by hand first, so that the caret stays where the paper ended.
          input.value = fitted.text;
          input.setSelectionRange(fitted.caret, fitted.caret);
          input.scrollTop = 0;
          if (fitted.text.length > value.length) playPenStroke();
          save(fitted.text);
        }}
        onKeyDown={(event) => {
          if (!singleLine || event.key !== "Enter" || event.nativeEvent.isComposing) return;
          // Enter goes to the next line of the list, as on paper.
          event.preventDefault();
          const inputs = [
            ...(event.currentTarget
              .closest(".diary-page")
              ?.querySelectorAll<HTMLTextAreaElement>("textarea") ?? []),
          ];
          inputs[inputs.indexOf(event.currentTarget) + 1]?.focus();
        }}
      />
    );
  };

  const phrase = findAffirmation(checkin.affirmation);

  return (
    <div
      className={`diary-page diary-page--${side} diary-page--checkin-${side}`}
      style={{ width: PAGE_WIDTH, height: PAGE_HEIGHT, transform: pageMatrix[side] }}
      data-testid={live ? `diary-page-${side}` : undefined}
    >
      {side === "left" ? (
        <>
          <p className="diary-date">{formatDiaryDate(day, language)}</p>
          <span className="checkin-rule" style={{ top: 30 }} />
          <p className="checkin-title checkin-title--center" style={at(1.6)}>
            {text.mood}
          </p>
          {choices("mood", 2.85)}
          <p className="checkin-title checkin-title--center" style={at(5.95)}>
            {text.heart}
          </p>
          {choices("heart", 7.2)}
          {onChange ? (
            <button
              type="button"
              className="checkin-affirm"
              style={at(10.45)}
              onClick={() =>
                onChange({
                  ...checkin,
                  affirmation: pickAffirmation(
                    affirmationGroup(checkin.mood, checkin.heart),
                    checkin.affirmation,
                  ).id,
                })
              }
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 1.8c1 6.2 3.2 8.6 9.2 10.2-6 1.6-8.2 4-9.2 10.2-1-6.2-3.2-8.6-9.2-10.2C8.8 10.4 11 8 12 1.8Z" />
              </svg>
              {text.affirmation}
            </button>
          ) : null}
          <p
            key={phrase?.id}
            className={`checkin-phrase ${freshPhrase ? "is-fresh" : ""}`}
            style={at(12.4)}
            aria-live={live ? "polite" : undefined}
          >
            <span>{phrase?.[language]}</span>
          </p>
        </>
      ) : (
        <>
          <p className="checkin-title" style={at(0)}>
            {text.grateful}
          </p>
          {checkin.grateful.map((value, index) => (
            <div key={index}>
              <span className="checkin-number" style={at(2 + index * GRATEFUL_ROWS)}>
                {index + 1}
              </span>
              {field(
                `${text.grateful} ${index + 1}`,
                value,
                2 + index * GRATEFUL_ROWS,
                GRATEFUL_ROWS,
                "grateful",
                (next) => {
                  const grateful = [...checkin.grateful] as Checkin["grateful"];
                  grateful[index] = next;
                  onChange?.({ ...checkin, grateful });
                },
                true,
              )}
            </div>
          ))}
          <p className="checkin-title" style={at(9)}>
            {text.best}
          </p>
          {field(text.best, checkin.best, 10, BEST_ROWS, "best", (best) =>
            onChange?.({ ...checkin, best }),
          )}
        </>
      )}
    </div>
  );
}
