import { Menu, Moon, Sun, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { BloomTheme } from "@/lib/bloom-settings";

interface SettingsMenuProps {
  theme: BloomTheme;
  onThemeChange: (theme: BloomTheme) => void;
}

export function SettingsMenu({ theme, onThemeChange }: SettingsMenuProps) {
  const [open, setOpen] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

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
        aria-label="Открыть меню"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <Menu aria-hidden="true" size={25} strokeWidth={1.7} />
      </button>

      {open ? (
        <div className="menu-layer">
          <button
            className="menu-backdrop"
            type="button"
            aria-label="Закрыть меню"
            onClick={closeMenu}
          />
          <aside
            className="settings-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Настройки Bloom"
          >
            <div className="settings-heading">
              <div>
                <span className="settings-eyebrow">твоё безопасное место</span>
                <h2>Атмосфера</h2>
              </div>
              <button
                ref={closeButtonRef}
                className="menu-close"
                type="button"
                aria-label="Закрыть меню"
                onClick={closeMenu}
              >
                <X aria-hidden="true" size={22} strokeWidth={1.7} />
              </button>
            </div>

            <div className="theme-setting">
              <span className="setting-label">Время суток</span>
              <div className="theme-options" role="group" aria-label="Время суток">
                <button
                  type="button"
                  className="theme-option"
                  aria-pressed={theme === "day"}
                  onClick={() => onThemeChange("day")}
                >
                  <Sun aria-hidden="true" size={20} strokeWidth={1.6} />
                  День
                </button>
                <button
                  type="button"
                  className="theme-option"
                  aria-pressed={theme === "night"}
                  onClick={() => onThemeChange("night")}
                >
                  <Moon aria-hidden="true" size={19} strokeWidth={1.6} />
                  Ночь
                </button>
              </div>
            </div>

            <p className="settings-note">Bloom хранит твои настройки только на этом устройстве.</p>
          </aside>
        </div>
      ) : null}
    </>
  );
}
