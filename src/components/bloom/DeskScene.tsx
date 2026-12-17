import type { BloomLanguage } from "@/lib/bloom-settings";
import { SceneArt } from "./SceneArt";
import { getSceneItemCopy, type SceneItemId } from "./scene-items";

export type { SceneItemId } from "./scene-items";

interface DeskSceneProps {
  theme: "day" | "night";
  language: BloomLanguage;
  lampOn: boolean;
  previewItem: SceneItemId | null;
  activeItem: SceneItemId | null;
  onPreviewItem: (item: SceneItemId | null) => void;
  onActivateItem: (item: SceneItemId) => void;
  onToggleLamp: () => void;
}

export function DeskScene({
  theme,
  language,
  lampOn,
  previewItem,
  activeItem,
  onPreviewItem,
  onActivateItem,
  onToggleLamp,
}: DeskSceneProps) {
  const visibleItem = previewItem ?? activeItem;
  const copy = visibleItem ? getSceneItemCopy(visibleItem, language) : undefined;

  return (
    <section
      className="desk-section"
      aria-label={language === "en" ? "Bloom interactive desk" : "Интерактивный стол Bloom"}
    >
      <div className="scene-canvas">
        <SceneArt
          theme={theme}
          language={language}
          lampOn={lampOn}
          onPreviewItem={onPreviewItem}
          onActivateItem={onActivateItem}
          onToggleLamp={onToggleLamp}
        />
      </div>
      <div className="scene-caption" aria-live="polite">
        <span className="caption-sparkle" aria-hidden="true">
          ✦
        </span>
        {copy ? (
          <p>
            <strong>{copy.title}</strong>
            <span aria-hidden="true"> · </span>
            <span>{copy.description}</span>
          </p>
        ) : (
          <p>
            {language === "en"
              ? "Hover over an object to discover where it leads"
              : "Наведи на предмет — он подскажет, куда ведёт"}
          </p>
        )}
        <span className="caption-sparkle" aria-hidden="true">
          ✦
        </span>
      </div>
    </section>
  );
}
