import { X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import {
  BLOOM_SETTINGS_KEY,
  chooseTheme,
  languageOfBrowser,
  nextThemeChange,
  readBloomSettings,
  resolveTheme,
  writeBloomSettings,
  type BloomLanguage,
  type BloomTheme,
  type BloomThemeChoice,
} from "@/lib/bloom-settings";
import { BloomLogo } from "./BloomLogo";
import { DeskScene, type SceneItemId } from "./DeskScene";
import type { DiarySection, StarId } from "@/lib/bloom-diary";
import { CalendarView } from "./diary/CalendarView";
import { CheckinView } from "./diary/CheckinView";
import { DiaryView } from "./diary/DiaryView";
import { LetterView, letterScenes } from "./diary/LetterView";
import { SettingsMenu } from "./SettingsMenu";
import { useStars } from "./diary/useStars";
import { setBloomAmbience, setBloomSound } from "@/lib/bloom-sound";

interface OpenBook {
  /** What was clicked, to give the focus back to it. */
  opener: string;
  section: DiarySection;
  day: string | null;
  startNewEntry: boolean;
  instant: boolean;
  /** A star dropped onto the closed diary, on its way to the page. */
  incoming: StarId | null;
  closing: boolean;
}

const CLOSE_MS = 380;
/** The guest sees the desk first, then the diary opens on the letter. */
const LETTER_MS = 1300;

function focusOn(selector: string) {
  // The next frame: until then the thing may still be covered.
  window.requestAnimationFrame(() => document.querySelector<HTMLElement>(selector)?.focus());
}

const closeLabels = {
  ru: { book: "Закрыть дневник", calendar: "Закрыть календарь", letter: "Закрыть письмо" },
  en: { book: "Close the diary", calendar: "Close the calendar", letter: "Close the letter" },
};

export function BloomApp() {
  const [theme, setTheme] = useState<BloomTheme>("night");
  const [themeChoice, setThemeChoice] = useState<BloomThemeChoice | null>(null);
  const [language, setLanguage] = useState<BloomLanguage>("ru");
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [previewItem, setPreviewItem] = useState<SceneItemId | null>(null);
  const [activeItem, setActiveItem] = useState<SceneItemId | null>(null);
  const [calendar, setCalendar] = useState<{ closing: boolean } | null>(null);
  const [book, setBook] = useState<OpenBook | null>(null);
  const stars = useStars();
  const [sound, setSound] = useState(false);
  const [welcomed, setWelcomed] = useState(true);
  const [letter, setLetter] = useState<{ first: boolean; closing: boolean } | null>(null);

  useEffect(() => {
    const settings = readBloomSettings(window.localStorage);
    let known = true;
    try {
      known = window.localStorage.getItem(BLOOM_SETTINGS_KEY) !== null;
    } catch {
      known = false;
    }
    setLanguage(known ? settings.language : languageOfBrowser(window.navigator.language));
    setThemeChoice(settings.themeChoice);
    setSound(settings.sound);
    setWelcomed(settings.welcomed);
    setTheme(resolveTheme(settings.themeChoice, new Date()));
    setSettingsLoaded(true);
  }, []);

  // Follow the clock: switch at 7:00 and 19:00, and catch up when the tab wakes.
  useEffect(() => {
    if (!settingsLoaded) return;
    let timer = 0;
    const sync = () => {
      const now = new Date();
      window.clearTimeout(timer);
      setTheme(resolveTheme(themeChoice, now));
      timer = window.setTimeout(sync, nextThemeChange(now).getTime() - now.getTime() + 50);
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [settingsLoaded, themeChoice]);

  useEffect(() => {
    if (!settingsLoaded) return;
    writeBloomSettings(window.localStorage, { language, themeChoice, sound, welcomed });
    document.documentElement.lang = language;
  }, [settingsLoaded, themeChoice, language, sound, welcomed]);

  useEffect(() => {
    if (!settingsLoaded) return;
    setBloomAmbience(theme);
    setBloomSound(sound);
  }, [settingsLoaded, theme, sound]);
  useEffect(() => () => setBloomSound(false), []);

  const closeBook = useCallback(
    () => setBook((current) => current && { ...current, closing: true }),
    [],
  );
  const closeCalendar = useCallback(
    () => setCalendar((current) => current && { closing: true }),
    [],
  );

  const closeLetter = useCallback(() => {
    setWelcomed(true);
    setLetter((current) => current && { ...current, closing: true });
  }, []);

  // The first visit: the letter waits for its picture and never covers what was opened by hand.
  const deskIsClear = !book && !calendar && !letter;
  useEffect(() => {
    if (!settingsLoaded || welcomed || !deskIsClear) return;
    const picture = new Image();
    picture.src = letterScenes[theme];
    const timer = window.setInterval(() => {
      if (!picture.complete || document.querySelector(".menu-layer")) return;
      setLetter({ first: true, closing: false });
    }, LETTER_MS);
    return () => window.clearInterval(timer);
  }, [settingsLoaded, welcomed, deskIsClear, theme]);

  // Things go back to their place before they disappear.
  useEffect(() => {
    if (!book?.closing) return;
    const timer = window.setTimeout(() => {
      setBook(null);
      focusOn(book.opener);
    }, CLOSE_MS);
    return () => window.clearTimeout(timer);
  }, [book]);
  useEffect(() => {
    if (!calendar?.closing) return;
    const timer = window.setTimeout(() => {
      setCalendar(null);
      focusOn('[data-testid="scene-binder"]');
    }, CLOSE_MS);
    return () => window.clearTimeout(timer);
  }, [calendar]);

  useEffect(() => {
    if (!letter?.closing) return;
    const timer = window.setTimeout(() => {
      setLetter(null);
      focusOn('[data-testid="scene-diary"]');
    }, CLOSE_MS);
    return () => window.clearTimeout(timer);
  }, [letter]);

  const openBook = (opener: string, section: DiarySection, options?: Partial<OpenBook>) =>
    setBook({
      opener,
      section,
      day: null,
      startNewEntry: false,
      instant: false,
      incoming: null,
      closing: false,
      ...options,
    });

  const activateItem = (item: SceneItemId) => {
    const opener = `[data-testid="scene-${item}"]`;
    if (item === "diary") openBook(opener, "entries");
    else if (item === "pen") openBook(opener, "entries", { startNewEntry: true });
    else if (item === "notes") openBook(opener, "checkin");
    else if (item === "binder") setCalendar({ closing: false });
    else {
      setActiveItem(item);
      return;
    }
    setPreviewItem(null);
    setActiveItem(null);
  };

  const bookOpen = book !== null && !book.closing;
  const calendarOpen = calendar !== null && !calendar.closing;
  const letterOpen = letter !== null && !letter.closing;
  const away = bookOpen || calendarOpen || letterOpen;
  const closeLabel = closeLabels[language][letterOpen ? "letter" : bookOpen ? "book" : "calendar"];
  const bookProps = book && {
    theme,
    language,
    closing: book.closing,
    onClose: closeBook,
    initialDay: book.day,
    instant: book.instant,
    stars,
    incoming: book.incoming,
    onIncoming: () => setBook((current) => current && { ...current, incoming: null }),
    onSwitch: (day: string) =>
      setBook({
        ...book,
        section: book.section === "checkin" ? "entries" : "checkin",
        day,
        startNewEntry: false,
        instant: true,
        incoming: null,
      }),
  };

  return (
    <div
      className="bloom-app"
      data-theme={theme}
      data-lamp="on"
      data-view={away ? "diary" : "desk"}
    >
      <header className="bloom-header">
        <BloomLogo />
        <h1>Your safe space</h1>
        <div className="header-actions">
          {away ? (
            <button
              type="button"
              className="menu-trigger"
              aria-label={closeLabel}
              title={closeLabel}
              onClick={letterOpen ? closeLetter : bookOpen ? closeBook : closeCalendar}
            >
              <X aria-hidden="true" size={23} strokeWidth={1.7} />
            </button>
          ) : null}
          <SettingsMenu
            theme={theme}
            language={language}
            soundEnabled={sound}
            onThemeChange={(next) => setThemeChoice(chooseTheme(next, new Date()))}
            onLanguageChange={setLanguage}
            onSoundToggle={() => {
              // Right in the click: some browsers let a page sound only from there.
              setBloomSound(!sound);
              setSound(!sound);
            }}
            onLetter={() => {
              setBook(null);
              setCalendar(null);
              setPreviewItem(null);
              setLetter({ first: false, closing: false });
            }}
          />
        </div>
      </header>

      <main className="bloom-main" inert={away}>
        <DeskScene
          theme={theme}
          language={language}
          previewItem={previewItem}
          activeItem={activeItem}
          onPreviewItem={setPreviewItem}
          onActivateItem={activateItem}
          stars={stars.colours}
          onDropStar={(star, section) => {
            setPreviewItem(null);
            openBook(
              `[data-testid="scene-${section === "checkin" ? "notes" : "diary"}"]`,
              section,
              {
                incoming: star,
              },
            );
          }}
        />
      </main>

      {calendar ? (
        <CalendarView
          theme={theme}
          language={language}
          closing={calendar.closing}
          covered={bookOpen}
          stars={stars.colours}
          onClose={closeCalendar}
          onOpenDay={(day, section) => openBook(`[data-day="${day}"]`, section, { day })}
        />
      ) : null}

      {book && bookProps ? (
        book.section === "checkin" ? (
          <CheckinView {...bookProps} />
        ) : (
          <DiaryView {...bookProps} startNewEntry={book.startNewEntry} />
        )
      ) : null}

      {letter ? (
        <LetterView
          theme={theme}
          language={language}
          closing={letter.closing}
          first={letter.first}
          stars={stars.colours}
          onClose={closeLetter}
        />
      ) : null}

      {settingsLoaded ? (
        <span data-testid="bloom-ready" className="sr-only">
          {language === "en" ? "Bloom is ready" : "Bloom готов"}
        </span>
      ) : null}
    </div>
  );
}
