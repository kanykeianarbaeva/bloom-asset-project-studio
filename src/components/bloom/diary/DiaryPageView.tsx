import type { KeyboardEvent } from "react";
import { formatDiaryDate, type DiaryEntry } from "@/lib/bloom-diary";
import type { BloomLanguage } from "@/lib/bloom-settings";
import type { DiaryPage, PageItem } from "@/lib/diary-layout";
import { PAGE_HEIGHT, PAGE_WIDTH, ROW_HEIGHT, pageMatrix, type Side } from "./geometry";

type TextItem = Extract<PageItem, { type: "text" }>;

export interface DiaryWriting {
  canEdit: (entry: DiaryEntry) => boolean;
  onText: (entry: DiaryEntry, text: string, caret: number) => void;
  onCaret: (entry: DiaryEntry, caret: number) => void;
  onAdd: () => void;
}

interface DiaryPageViewProps {
  side: Side;
  day: string;
  page: DiaryPage | undefined;
  language: BloomLanguage;
  timeNow: string;
  /** Without it the page is only a picture of itself, for the turning leaf. */
  writing?: DiaryWriting | undefined;
}

const copy = {
  ru: { entry: "Запись", placeholder: "Пиши всё, что на душе…", add: "+ новая запись" },
  en: { entry: "Entry", placeholder: "What's on your mind?", add: "+ new entry" },
};

export function DiaryPageView({ side, day, page, language, timeNow, writing }: DiaryPageViewProps) {
  const text = copy[language];

  const segment = (item: TextItem) => {
    const { entry, start, end, glued, last } = item;
    const shown = entry.text.slice(start, glued ? end - 1 : end);
    const box = { top: item.row * ROW_HEIGHT, height: item.rows * ROW_HEIGHT };
    if (!writing?.canEdit(entry)) {
      return (
        <p key={`${entry.id}-${start}`} className="diary-text" style={box}>
          {shown}
        </p>
      );
    }

    const change = (value: string, caret: number) =>
      writing.onText(
        entry,
        entry.text.slice(0, start) + value + (glued ? "\n" : "") + entry.text.slice(end),
        start + caret,
      );

    const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
      const { selectionStart: from, selectionEnd: to, value } = event.currentTarget;
      if (from !== to || event.shiftKey || event.nativeEvent.isComposing) return;
      const atStart = from === 0 && start > 0;
      const atEnd = to === value.length && !last;
      if (atStart && (event.key === "ArrowLeft" || event.key === "ArrowUp")) {
        event.preventDefault();
        writing.onCaret(entry, start - 1);
      } else if (atEnd && (event.key === "ArrowRight" || event.key === "ArrowDown")) {
        event.preventDefault();
        writing.onCaret(entry, end);
      } else if (atStart && event.key === "Backspace") {
        event.preventDefault();
        writing.onText(entry, entry.text.slice(0, start - 1) + entry.text.slice(start), start - 1);
      } else if (atEnd && event.key === "Delete") {
        event.preventDefault();
        const cut = glued ? end - 1 : end;
        writing.onText(entry, entry.text.slice(0, cut) + entry.text.slice(cut + 1), cut);
      }
    };

    return (
      <textarea
        // The key stays the same while the entry grows, so typing is never interrupted.
        key={`${entry.id}-${start === 0 ? "first" : "next"}`}
        className="diary-text diary-input"
        style={box}
        rows={item.rows}
        value={shown}
        placeholder={entry.text === "" ? text.placeholder : undefined}
        aria-label={`${text.entry} ${entry.time || timeNow}`}
        data-entry={entry.id}
        data-start={start}
        spellCheck={false}
        onChange={(event) => change(event.target.value, event.target.selectionStart)}
        onKeyDown={onKeyDown}
      />
    );
  };

  return (
    <div
      className={`diary-page diary-page--${side}`}
      style={{ width: PAGE_WIDTH, height: PAGE_HEIGHT, transform: pageMatrix[side] }}
      data-testid={writing ? `diary-page-${side}` : undefined}
    >
      {page ? <p className="diary-date">{formatDiaryDate(day, language)}</p> : null}
      {page?.map((item) => {
        if (item.type === "text") return segment(item);
        const top = item.row * ROW_HEIGHT;
        if (item.type === "time") {
          return (
            <p key={`${item.entry.id}-time`} className="diary-time" style={{ top }}>
              {item.entry.time || timeNow}
            </p>
          );
        }
        return (
          <button
            key="add"
            type="button"
            className="diary-add"
            style={{ top }}
            onClick={writing?.onAdd}
            tabIndex={writing ? undefined : -1}
          >
            {text.add}
          </button>
        );
      })}
    </div>
  );
}
