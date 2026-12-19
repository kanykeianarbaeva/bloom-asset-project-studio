import { Menu, Moon, Sun, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { BloomLanguage, BloomTheme } from "@/lib/bloom-settings";
import { BloomLogo } from "./BloomLogo";

interface SettingsMenuProps {
  theme: BloomTheme;
  language: BloomLanguage;
  soundEnabled: boolean;
  onThemeChange: (theme: BloomTheme) => void;
  onLanguageChange: (language: BloomLanguage) => void;
  onSoundToggle: () => void;
}

const menuCopy = {
  ru: {
    open: "Открыть меню",
    close: "Закрыть меню",
    settings: "Настройки Bloom",
    time: "Время суток",
    day: "День",
    night: "Ночь",
    language: "Переключить на английский",
    soundOn: "Включить звуки",
    soundOff: "Выключить звуки",
  },
  en: {
    open: "Open menu",
    close: "Close menu",
    settings: "Bloom settings",
    time: "Time of day",
    day: "Day",
    night: "Night",
    language: "Switch to Russian",
    soundOn: "Turn sounds on",
    soundOff: "Turn sounds off",
  },
};

export function SettingsMenu({
  theme,
  language,
  soundEnabled,
  onThemeChange,
  onLanguageChange,
  onSoundToggle,
}: SettingsMenuProps) {
  const [open, setOpen] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const copy = menuCopy[language];

  useEffect(() => {
    if (!open) return;

    closeButtonRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const closeMenu = () => {
    setOpen(false);
    menuButtonRef.current?.focus();
  };

  return (
    <>
      <button
        ref={menuButtonRef}
        className="menu-trigger"
        type="button"
        aria-label={copy.open}
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <Menu aria-hidden="true" size={24} strokeWidth={1.7} />
      </button>

      {open ? (
        <div className="menu-layer">
          <button
            className="menu-backdrop"
            type="button"
            aria-label={copy.close}
            onClick={closeMenu}
          />
          <aside
            className="settings-panel"
            role="dialog"
            aria-modal="true"
            aria-label={copy.settings}
            data-testid="settings-panel"
          >
            <div className="settings-heading">
              <BloomLogo compact />
              <button
                ref={closeButtonRef}
                className="menu-close"
                type="button"
                aria-label={copy.close}
                onClick={closeMenu}
              >
                <X aria-hidden="true" size={21} strokeWidth={1.7} />
              </button>
            </div>

            <div className="settings-controls">
              <div className="theme-options" role="group" aria-label={copy.time}>
                <button
                  type="button"
                  className="theme-option"
                  aria-label={copy.day}
                  aria-pressed={theme === "day"}
                  title={copy.day}
                  onClick={() => onThemeChange("day")}
                >
                  <Sun aria-hidden="true" size={23} strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  className="theme-option"
                  aria-label={copy.night}
                  aria-pressed={theme === "night"}
                  title={copy.night}
                  onClick={() => onThemeChange("night")}
                >
                  <Moon aria-hidden="true" size={22} strokeWidth={1.5} />
                </button>
              </div>

              <div className="menu-toggles">
                <button
                  type="button"
                  className="menu-icon-button language-option"
                  aria-label={copy.language}
                  title={copy.language}
                  onClick={() => onLanguageChange(language === "ru" ? "en" : "ru")}
                >
                  {language === "ru" ? "EN" : "RU"}
                </button>
                <button
                  type="button"
                  className="menu-icon-button"
                  aria-label={soundEnabled ? copy.soundOff : copy.soundOn}
                  aria-pressed={soundEnabled}
                  title={soundEnabled ? copy.soundOff : copy.soundOn}
                  onClick={onSoundToggle}
                >
                  {soundEnabled ? (
                    <VolumeX aria-hidden="true" size={22} strokeWidth={1.6} />
                  ) : (
                    <Volume2 aria-hidden="true" size={22} strokeWidth={1.6} />
                  )}
                </button>
              </div>
            </div>
          </aside>
        </div>
      ) : null}
    </>
  );
}
