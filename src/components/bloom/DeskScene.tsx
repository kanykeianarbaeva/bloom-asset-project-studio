import { SceneArt } from "./SceneArt";
import { sceneItemCopy, type SceneItemId } from "./scene-items";

export type { SceneItemId } from "./scene-items";

interface DeskSceneProps {
  theme: "day" | "night";
  previewItem: SceneItemId | null;
  activeItem: SceneItemId | null;
  onPreviewItem: (item: SceneItemId | null) => void;
  onActivateItem: (item: SceneItemId) => void;
}

export function DeskScene({
  theme,
  previewItem,
  activeItem,
  onPreviewItem,
  onActivateItem,
}: DeskSceneProps) {
  const visibleItem = previewItem ?? activeItem;
  const copy = visibleItem ? sceneItemCopy[visibleItem] : undefined;

  return (
    <section className="desk-section" aria-label="Интерактивный стол Bloom">
      <div className="scene-canvas">
        <SceneArt theme={theme} onPreviewItem={onPreviewItem} onActivateItem={onActivateItem} />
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
          <p>Наведи на предмет — он подскажет, куда ведёт</p>
        )}
        <span className="caption-sparkle" aria-hidden="true">
          ✦
        </span>
      </div>
    </section>
  );
}
