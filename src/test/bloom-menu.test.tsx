import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SettingsMenu } from "@/components/bloom/SettingsMenu";

afterEach(cleanup);

describe("Bloom menu actions", () => {
  it.each(["ru", "en"] as const)(
    "switches from %s to the language offered by the button",
    (language) => {
      const onLanguageChange = vi.fn();
      render(
        <SettingsMenu
          theme="night"
          language={language}
          soundEnabled={false}
          onThemeChange={vi.fn()}
          onLanguageChange={onLanguageChange}
          onSoundToggle={vi.fn()}
          onLetter={vi.fn()}
        />,
      );
      fireEvent.click(
        screen.getByRole("button", { name: language === "ru" ? "Открыть меню" : "Open menu" }),
      );
      const dialog = within(screen.getByRole("dialog"));
      fireEvent.click(dialog.getByText(language === "ru" ? "EN" : "RU"));
      expect(onLanguageChange).toHaveBeenCalledWith(language === "ru" ? "en" : "ru");
    },
  );

  it.each([false, true])("toggles sound when current state is %s", (soundEnabled) => {
    const onSoundToggle = vi.fn();
    render(
      <SettingsMenu
        theme="night"
        language="ru"
        soundEnabled={soundEnabled}
        onThemeChange={vi.fn()}
        onLanguageChange={vi.fn()}
        onSoundToggle={onSoundToggle}
        onLetter={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Открыть меню" }));
    fireEvent.click(
      within(screen.getByRole("dialog")).getByRole("button", {
        name: soundEnabled ? "Выключить звуки" : "Включить звуки",
      }),
    );
    expect(onSoundToggle).toHaveBeenCalledTimes(1);
  });
});
