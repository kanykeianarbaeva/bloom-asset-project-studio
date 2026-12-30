import type { BloomLanguage } from "@/lib/bloom-settings";
import type { DiarySection, StarId } from "@/lib/bloom-diary";
import { usePhone } from "./diary/usePhone";
import { SceneArt } from "./SceneArt";
import { getSceneItemCopy, type SceneItemId } from "./scene-items";

export type { SceneItemId } from "./scene-items";

interface DeskSceneProps {
  theme: "day" | "night";
  language: BloomLanguage;
  previewItem: SceneItemId | null;
  activeItem: SceneItemId | null;
  onPreviewItem: (item: SceneItemId | null) => void;
  onActivateItem: (item: SceneItemId) => void;
  /** Stars that lie on the desk now. */
  stars: StarId[];
  onDropStar: (star: StarId, section: DiarySection) => void;
}

export function DeskScene({
  theme,
  language,
  previewItem,
  activeItem,
  onPreviewItem,
  onActivateItem,
  stars,
  onDropStar,
}: DeskSceneProps) {
  const phone = usePhone();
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
          onPreviewItem={onPreviewItem}
          onActivateItem={onActivateItem}
          stars={stars}
          onDropStar={onDropStar}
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
              ? phone
                ? "Tap a thing to open it"
                : "Hover over things to see what they do"
              : phone
                ? "Коснись предмета, чтобы открыть его"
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
