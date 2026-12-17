import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BloomLogo } from "@/components/bloom/BloomLogo";
import { DeskScene, type SceneItemId } from "@/components/bloom/DeskScene";
import { SettingsMenu } from "@/components/bloom/SettingsMenu";
import { useAmbientSound } from "@/components/bloom/useAmbientSound";
import {
  readBloomSettings,
  writeBloomSettings,
  type BloomLanguage,
  type BloomTheme,
} from "@/lib/bloom-settings";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Bloom — Your safe space" },
      {
        name: "description",
        content: "Уютный интерактивный дневник для бережной заботы о своём настроении.",
      },
      { property: "og:title", content: "Bloom — Your safe space" },
      {
        property: "og:description",
        content: "Уютный интерактивный дневник для бережной заботы о своём настроении.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [theme, setTheme] = useState<BloomTheme>("night");
  const [language, setLanguage] = useState<BloomLanguage>("ru");
  const [lampOn, setLampOn] = useState(true);
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [previewItem, setPreviewItem] = useState<SceneItemId | null>(null);
  const [activeItem, setActiveItem] = useState<SceneItemId | null>(null);
  const { soundEnabled, toggleSound } = useAmbientSound();

  useEffect(() => {
    const settings = readBloomSettings(window.localStorage);
    setTheme(settings.theme);
    setLanguage(settings.language);
    setLampOn(settings.lampOn);
    setSettingsLoaded(true);
  }, []);

  useEffect(() => {
    if (!settingsLoaded) return;
    writeBloomSettings(window.localStorage, { theme, language, lampOn });
    document.documentElement.lang = language;
  }, [settingsLoaded, theme, language, lampOn]);

  return (
    <div className="bloom-app" data-theme={theme} data-lamp={lampOn ? "on" : "off"}>
      <header className="bloom-header">
        <BloomLogo />
        <h1>Your safe space</h1>
        <SettingsMenu
          theme={theme}
          language={language}
          soundEnabled={soundEnabled}
          onThemeChange={setTheme}
          onLanguageChange={setLanguage}
          onSoundToggle={() => void toggleSound()}
        />
      </header>

      <main className="bloom-main">
        <DeskScene
          theme={theme}
          language={language}
          lampOn={lampOn}
          previewItem={previewItem}
          activeItem={activeItem}
          onPreviewItem={setPreviewItem}
          onActivateItem={setActiveItem}
          onToggleLamp={() => setLampOn((current) => !current)}
        />
      </main>

      {settingsLoaded ? (
        <span data-testid="bloom-ready" className="sr-only">
          Bloom готов
        </span>
      ) : null}
    </div>
  );
}
