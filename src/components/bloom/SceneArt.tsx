import dayDeskAsset from "@/assets/desk_clean_day.png.asset.json";
import nightDeskAsset from "@/assets/desk_clean_night.png.asset.json";
import type { BloomLanguage } from "@/lib/bloom-settings";
import { SceneObject } from "./SceneObject";
import { getSceneItemCopy, type LiftedSceneItemId, type SceneItemId } from "./scene-items";

interface SceneArtProps {
  theme: "day" | "night";
  language: BloomLanguage;
  lampOn: boolean;
  onPreviewItem: (item: SceneItemId | null) => void;
  onActivateItem: (item: SceneItemId) => void;
  onToggleLamp: () => void;
}

const objectIds: LiftedSceneItemId[] = [
  "diary",
  "pen",
  "notes",
  "binder",
  "star-1",
  "star-2",
  "star-3",
  "star-4",
  "star-5",
];

export function SceneArt({
  theme,
  language,
  lampOn,
  onPreviewItem,
  onActivateItem,
  onToggleLamp,
}: SceneArtProps) {
  const sceneLabel = language === "en" ? "A cosy desk with a diary" : "Уютный стол с дневником";
  const lampCopy = getSceneItemCopy("lamp", language);
  const lampLabel = lampOn
    ? language === "en"
      ? "Turn off the lamp"
      : "Выключить лампу"
    : language === "en"
      ? "Turn on the lamp"
      : "Включить лампу";

  return (
    <div
      className="desk-art photo-scene"
      role="group"
      aria-label={sceneLabel}
      data-lamp={lampOn ? "on" : "off"}
    >
      <img
        className={`desk-photo night-photo ${theme === "night" ? "is-visible" : ""}`}
        data-testid="night-layer"
        src={nightDeskAsset.url}
        alt=""
        width={1536}
        height={864}
        draggable={false}
        fetchPriority="high"
      />
      <img
        className={`desk-photo day-photo ${theme === "day" ? "is-visible" : ""}`}
        data-testid="day-layer"
        src={dayDeskAsset.url}
        alt=""
        width={1536}
        height={864}
        draggable={false}
        fetchPriority="high"
      />

      {objectIds.map((id) => {
        const copy = getSceneItemCopy(id, language);
        const starNumber = id.startsWith("star-") ? ` ${id.slice(-1)}` : "";
        return (
          <SceneObject
            key={id}
            id={id}
            label={`${copy.title}${starNumber}`}
            theme={theme}
            onPreviewItem={onPreviewItem}
            onActivateItem={onActivateItem}
          />
        );
      })}

      <div className={`lamp-light ${lampOn ? "" : "is-off"}`} aria-hidden="true" />
      <div className={`lamp-off-shade ${lampOn ? "" : "is-visible"}`} aria-hidden="true" />

      <div className={`live-steam ${theme === "day" ? "day-steam" : ""}`} aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className={`scene-dust ${theme === "day" ? "is-visible" : ""}`} aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>

      <button
        type="button"
        className="scene-hotspot hotspot-lamp"
        style={{ left: "6.2%", top: "0.5%", width: "28%", height: "36.5%" }}
        aria-label={lampLabel}
        aria-pressed={lampOn}
        data-testid="scene-lamp"
        onPointerEnter={() => onPreviewItem("lamp")}
        onPointerLeave={() => onPreviewItem(null)}
        onFocus={() => onPreviewItem("lamp")}
        onBlur={() => onPreviewItem(null)}
        onClick={() => {
          onToggleLamp();
          onActivateItem("lamp");
        }}
      >
        <span className="sr-only">{lampCopy.title}</span>
      </button>
    </div>
  );
}
