import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { DeskScene, type SceneItemId } from "@/components/bloom/DeskScene";
import { SettingsMenu } from "@/components/bloom/SettingsMenu";
import { readBloomSettings, writeBloomSettings, type BloomTheme } from "@/lib/bloom-settings";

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

function BloomMark() {
  return (
    <svg className="bloom-mark" viewBox="0 0 40 40" aria-hidden="true">
      <g fill="var(--color-coral)" stroke="var(--color-coffee)" strokeWidth="1.5">
        <ellipse cx="20" cy="10" rx="6" ry="8" />
        <ellipse cx="20" cy="10" rx="6" ry="8" transform="rotate(72 20 20)" />
        <ellipse cx="20" cy="10" rx="6" ry="8" transform="rotate(144 20 20)" />
        <ellipse cx="20" cy="10" rx="6" ry="8" transform="rotate(216 20 20)" />
        <ellipse cx="20" cy="10" rx="6" ry="8" transform="rotate(288 20 20)" />
      </g>
      <circle
        cx="20"
        cy="20"
        r="5"
        fill="var(--color-sun)"
        stroke="var(--color-coffee)"
        strokeWidth="1.5"
      />
    </svg>
  );
}

function Index() {
  const [theme, setTheme] = useState<BloomTheme>("night");
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [previewItem, setPreviewItem] = useState<SceneItemId | null>(null);
  const [activeItem, setActiveItem] = useState<SceneItemId | null>(null);

  useEffect(() => {
    setTheme(readBloomSettings(window.localStorage).theme);
    setSettingsLoaded(true);
  }, []);

  useEffect(() => {
    if (settingsLoaded) writeBloomSettings(window.localStorage, { theme });
  }, [settingsLoaded, theme]);

  return (
    <div className="bloom-app" data-theme={theme}>
      <header className="bloom-header">
        <div className="brand" aria-label="Bloom">
          <BloomMark />
          <span>bloom</span>
        </div>
        <h1>Your safe space</h1>
        <SettingsMenu theme={theme} onThemeChange={setTheme} />
      </header>

      <main className="bloom-main">
        <DeskScene
          theme={theme}
          previewItem={previewItem}
          activeItem={activeItem}
          onPreviewItem={setPreviewItem}
          onActivateItem={setActiveItem}
        />
      </main>

      <footer className="bloom-footer">
        <span>здесь можно выдохнуть</span>
        <span aria-hidden="true">·</span>
        <span>только ты и твои мысли</span>
      </footer>

      {settingsLoaded ? (
        <span data-testid="bloom-ready" className="sr-only">
          Bloom готов
        </span>
      ) : null}
    </div>
  );
}
