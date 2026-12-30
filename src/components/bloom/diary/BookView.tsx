import {
  useCallback,
  useEffect,
  useState,
  type FocusEvent,
  type MouseEventHandler,
  type ReactNode,
} from "react";
import curlLeftDay from "@/assets/curl-left_day.webp";
import curlLeftNight from "@/assets/curl-left_night.webp";
import curlRightDay from "@/assets/curl-right_day.webp";
import curlRightNight from "@/assets/curl-right_night.webp";
import spreadDay from "@/assets/spread_day.webp";
import spreadNight from "@/assets/spread_night.webp";
import type { BloomLanguage, BloomTheme } from "@/lib/bloom-settings";
import { playPageTurn } from "@/lib/bloom-sound";
import { bookFocus, papers, type Side } from "./geometry";
import { SectionTab, type Bookmark } from "./SectionTab";
import { PhoneBar } from "./PhoneBar";
import { StageView } from "./StageView";
import { isPhone, usePhone } from "./usePhone";
import type { PageSteps } from "./useSwipe";
import { PrintedStickers, StickerLayer } from "./StickerLayer";
import type { Stars } from "./useStars";
import type { DiarySection, StarId } from "@/lib/bloom-diary";

export interface BookProps {
  theme: BloomTheme;
  language: BloomLanguage;
  closing: boolean;
  onClose: () => void;
  /** The day to open; today when there is none. */
  initialDay: string | null;
  /** The book is open already, only its part changes. */
  instant: boolean;
  stars: Stars;
  /** A star that was dropped onto the closed diary. */
  incoming: StarId | null;
  onIncoming: () => void;
  /** Opens the other part of the diary at the same day. */
  onSwitch: (day: string) => void;
}

export interface PageTurn<S> {
  from: S;
  forward: boolean;
}

interface BookViewProps<S> extends Omit<BookProps, "initialDay" | "onSwitch"> {
  bookmark: Bookmark;
  section: DiarySection;
  /** Which page of which day a side of the spread shows, and the last one of that spread. */
  pageOf: (side: Side, spread: S) => { day: string; page: number; isLast: boolean };
  /** A page with nothing on it, which a phone passes by. */
  isBlank?: (side: Side, spread: S) => boolean;
  /** Where a phone opens the spread. */
  startSide?: Side;
  label: string;
  spread: S;
  previous: S | null;
  next: S | null;
  turn: PageTurn<S> | null;
  onTurn: (target: S, forward: boolean) => void;
  /** A page that is not live only pictures itself, for the turning leaf. */
  renderPage: (side: Side, spread: S, live: boolean) => ReactNode;
  onPaperClick?: MouseEventHandler;
  saveFailed: boolean;
  /** Measuring tools that must share the scale of the page. */
  children?: ReactNode;
}

const copy = {
  ru: {
    back: "Предыдущая страница",
    forward: "Следующая страница",
    saveFailed: "Запись не сохраняется: в браузере нет места или хранение выключено",
  },
  en: {
    back: "Previous page",
    forward: "Next page",
    saveFailed: "Your entry is not being saved: browser storage is full or turned off",
  },
};

const TURN_MS = 850;
/** A page is as wide as a phone, so there it turns slower; the same time is in the styles. */
const PHONE_TURN_MS = 1150;

/** Where a phone looked last: another part of the day opens from there without a jump. */
let lastSide: Side = "left";
const scenes = { day: spreadDay, night: spreadNight };
const curls = {
  left: { day: curlLeftDay, night: curlLeftNight },
  right: { day: curlRightDay, night: curlRightNight },
};
const themes = ["night", "day"] as const;

/** Keeps the leaf in the air for as long as the page turns. */
export function usePageTurn<S>() {
  const [turn, setTurn] = useState<PageTurn<S> | null>(null);
  const startTurn = useCallback((from: S, forward: boolean) => {
    playPageTurn();
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    setTurn(still ? null : { from, forward });
  }, []);
  useEffect(() => {
    if (!turn) return;
    const timer = window.setTimeout(() => setTurn(null), isPhone() ? PHONE_TURN_MS : TURN_MS);
    return () => window.clearTimeout(timer);
  }, [turn]);
  return { turn, startTurn };
}

/** The open diary on the desk: the picture, the turning leaf and the ways to turn it. */
export function BookView<S>({
  theme,
  language,
  closing,
  onClose,
  instant,
  bookmark,
  section,
  pageOf,
  stars,
  incoming,
  onIncoming,
  isBlank,
  startSide = "left",
  label,
  spread,
  previous,
  next,
  turn,
  onTurn,
  renderPage,
  onPaperClick,
  saveFailed,
  children,
}: BookViewProps<S>) {
  const text = copy[language];

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (document.querySelector(".menu-layer")) return;
      if (event.key === "PageUp" && previous && !turn) {
        event.preventDefault();
        onTurn(previous, false);
      } else if (event.key === "PageDown" && next && !turn) {
        event.preventDefault();
        onTurn(next, true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  // A sticker whose page is gone, because the text got shorter, moves to the last page.
  const stickersOn = (side: Side, at: S) => {
    const { day, page, isLast } = pageOf(side, at);
    return stars
      .stickersOf(day)
      .filter(
        (sticker) =>
          sticker.section === section && (sticker.page === page || (isLast && sticker.page > page)),
      );
  };

  const phone = usePhone();
  const [chosenSide, setChosenSide] = useState<Side | null>(instant ? lastSide : null);
  const side = chosenSide ?? startSide;
  useEffect(() => {
    lastSide = side;
  }, [side]);
  useEffect(() => {
    if (!instant) return;
    let frame = window.requestAnimationFrame(() => {
      frame = window.requestAnimationFrame(() => setChosenSide(null));
    });
    return () => window.cancelAnimationFrame(frame);
  }, [instant]);
  const holds = (which: Side, at: S) => !isBlank?.(which, at) || stickersOn(which, at).length > 0;
  const look = (to: Side) => {
    if (document.activeElement instanceof HTMLTextAreaElement) document.activeElement.blur();
    setChosenSide(to);
  };
  // While a page is in the air the arrows look as usual, they only wait.
  const steps: PageSteps = {
    back:
      side === "right"
        ? () => {
            if (turn) return;
            playPageTurn();
            look("left");
          }
        : previous
          ? () => {
              if (turn) return;
              look(holds("right", previous) ? "right" : "left");
              onTurn(previous, false);
            }
          : null,
    forward:
      side === "left" && holds("right", spread)
        ? () => {
            if (turn) return;
            playPageTurn();
            look("right");
          }
        : next
          ? () => {
              if (turn) return;
              look("left");
              onTurn(next, true);
            }
          : null,
  };

  // The text may go over to the other page, and the phone looks where the caret is.
  const followFocus = (event: FocusEvent) => {
    const page = event.target.closest(".diary-page");
    if (page) setChosenSide(page.classList.contains("diary-page--right") ? "right" : "left");
  };

  const paper = (side: Side, at: S, className: string) => {
    const { left, top, ...box } = papers[side];
    return (
      <div
        className={`diary-paper ${className}`}
        style={{
          left,
          top,
          ...box,
          backgroundImage: `url("${scenes[theme]}")`,
          backgroundPosition: `${-left}px ${-top}px`,
        }}
      >
        <div className="diary-paper-content" style={{ left: -left, top: -top }}>
          {renderPage(side, at, false)}
          <PrintedStickers stickers={stickersOn(side, at)} />
        </div>
        <span className={`diary-shade diary-shade--${side}`} />
      </div>
    );
  };

  return (
    <StageView
      theme={theme}
      scenes={scenes}
      focus={bookFocus}
      label={label}
      testId="diary"
      closing={closing}
      onClose={onClose}
      instant={instant}
      notice={saveFailed || stars.saveFailed ? text.saveFailed : null}
      side={side}
      steps={steps}
      bar={
        <PhoneBar language={language} steps={steps}>
          <SectionTab {...bookmark} />
        </PhoneBar>
      }
    >
      <div className="diary-book" onClick={onPaperClick} />
      {(["left", "right"] as const).map((side) =>
        themes.map((name) => (
          <img
            key={`${side}-${name}`}
            className={`diary-curl diary-curl--${side} ${
              theme === name && (side === "left" ? previous : next) ? "is-visible" : ""
            }`}
            src={curls[side][name]}
            alt=""
            draggable={false}
          />
        )),
      )}

      <div className="diary-pages" onFocus={followFocus}>
        {renderPage("left", spread, true)}
        {renderPage("right", spread, true)}
      </div>

      {previous && !(phone && side === "right") ? (
        <button
          type="button"
          className="diary-turn diary-turn--back"
          aria-label={text.back}
          title={text.back}
          disabled={turn !== null}
          onClick={() => (phone ? steps.back?.() : onTurn(previous, false))}
        />
      ) : null}
      {next && !(phone && side === "left") ? (
        <button
          type="button"
          className="diary-turn diary-turn--forward"
          aria-label={text.forward}
          title={text.forward}
          disabled={turn !== null}
          onClick={() => (phone ? steps.forward?.() : onTurn(next, true))}
        />
      ) : null}

      {phone ? null : <SectionTab {...bookmark} />}

      <StickerLayer
        language={language}
        stars={stars}
        day={pageOf("left", spread).day}
        section={section}
        pages={{ left: pageOf("left", spread).page, right: pageOf("right", spread).page }}
        shown={[...stickersOn("left", spread), ...stickersOn("right", spread)]}
        incoming={incoming}
        onIncoming={onIncoming}
        busy={turn !== null}
      />

      {turn ? (
        <div className="diary-flip" aria-hidden="true">
          {turn.forward
            ? paper("left", turn.from, "diary-cover")
            : paper("right", turn.from, "diary-cover")}
          <div className={`diary-leaf ${turn.forward ? "is-forward" : "is-back"}`}>
            {paper("right", turn.forward ? turn.from : spread, "diary-face")}
            {paper("left", turn.forward ? spread : turn.from, "diary-face diary-face--back")}
          </div>
        </div>
      ) : null}

      {children}
    </StageView>
  );
}
