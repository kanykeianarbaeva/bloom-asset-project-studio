import dayDesk from "@/assets/desk_day.webp";
import tallDayDesk from "@/assets/desk-phone_day.webp";
import tallNightDesk from "@/assets/desk-phone_night.webp";
import nightDesk from "@/assets/desk_night.webp";
import type { BloomLanguage } from "@/lib/bloom-settings";
import type { DiarySection, StarId } from "@/lib/bloom-diary";
import { usePhone } from "./diary/usePhone";
import { SceneObject } from "./SceneObject";
import { getSceneItemCopy, type LiftedSceneItemId, type SceneItemId } from "./scene-items";

interface SceneArtProps {
  theme: "day" | "night";
  language: BloomLanguage;
  onPreviewItem: (item: SceneItemId | null) => void;
  onActivateItem: (item: SceneItemId) => void;
  /** Stars that lie on the desk now. */
  stars: StarId[];
  onDropStar: (star: StarId, section: DiarySection) => void;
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

/** Cut-out stars of the lampshade, in pixels of the 1536 x 864 desk picture. */
const lampStars: [number, number][] = [
  [370, 62],
  [493, 75],
  [484, 106],
  [457, 141],
  [377, 178],
  [433, 163],
];

export function SceneArt({
  theme,
  language,
  stars,
  onPreviewItem,
  onActivateItem,
  onDropStar,
}: SceneArtProps) {
  const tall = usePhone();
  const size = tall ? { width: 1228, height: 1450 } : { width: 1536, height: 864 };
  const sceneLabel = language === "en" ? "A cozy desk with a diary" : "Уютный стол с дневником";

  return (
    <div
      className={`desk-art photo-scene ${tall ? "is-tall" : ""}`}
      role="group"
      aria-label={sceneLabel}
      data-lamp="on"
    >
      <img
        className={`desk-photo night-photo ${theme === "night" ? "is-visible" : ""}`}
        data-testid="night-layer"
        src={tall ? tallNightDesk : nightDesk}
        alt=""
        {...size}
        draggable={false}
        fetchPriority="high"
      />
      <img
        className={`desk-photo day-photo ${theme === "day" ? "is-visible" : ""}`}
        data-testid="day-layer"
        src={tall ? tallDayDesk : dayDesk}
        alt=""
        {...size}
        draggable={false}
        fetchPriority="high"
      />

      {objectIds.map((id) => {
        if (id.startsWith("star-") && !stars.includes(Number(id.slice(-1)) as StarId)) return null;
        const copy = getSceneItemCopy(id, language);
        const starNumber = id.startsWith("star-") ? ` ${id.slice(-1)}` : "";
        return (
          <SceneObject
            key={id}
            id={id}
            label={`${copy.title}${starNumber}`}
            theme={theme}
            tall={tall}
            onPreviewItem={onPreviewItem}
            onActivateItem={onActivateItem}
            onDropStar={onDropStar}
          />
        );
      })}

      {/* Laid out on the wide picture, which the tall one repeats at the top. */}
      <div className="desk-lights">
        <div className="lamp-light" aria-hidden="true" />

        <div className={`lamp-stars ${theme === "night" ? "is-visible" : ""}`} aria-hidden="true">
          {lampStars.map(([x, y], index) => (
            <span
              key={`${x}-${y}`}
              style={{
                left: `${(x / 1536) * 100}%`,
                top: `${(y / 864) * 100}%`,
                animationDelay: `${index * -0.9}s`,
              }}
            />
          ))}
        </div>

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
      </div>
    </div>
  );
}
