import diaryDayAsset from "@/assets/diary_day.png.asset.json";
import diaryNightAsset from "@/assets/diary_night.png.asset.json";
import penDayAsset from "@/assets/pen_day.png.asset.json";
import penNightAsset from "@/assets/pen_night.png.asset.json";
import notesDayAsset from "@/assets/notes_day.png.asset.json";
import notesNightAsset from "@/assets/notes_night.png.asset.json";
import binderDayAsset from "@/assets/binder_day.png.asset.json";
import binderNightAsset from "@/assets/binder_night.png.asset.json";
import star1DayAsset from "@/assets/star-1_day.png.asset.json";
import star1NightAsset from "@/assets/star-1_night.png.asset.json";
import star2DayAsset from "@/assets/star-2_day.png.asset.json";
import star2NightAsset from "@/assets/star-2_night.png.asset.json";
import star3DayAsset from "@/assets/star-3_day.png.asset.json";
import star3NightAsset from "@/assets/star-3_night.png.asset.json";
import star4DayAsset from "@/assets/star-4_day.png.asset.json";
import star4NightAsset from "@/assets/star-4_night.png.asset.json";
import star5DayAsset from "@/assets/star-5_day.png.asset.json";
import star5NightAsset from "@/assets/star-5_night.png.asset.json";
import type { LiftedSceneItemId } from "./scene-items";

interface SceneObjectProps {
  id: LiftedSceneItemId;
  label: string;
  theme: "day" | "night";
  onPreviewItem: (item: LiftedSceneItemId | null) => void;
  onActivateItem: (item: LiftedSceneItemId) => void;
}

const objectAssets: Record<LiftedSceneItemId, { day: string; night: string }> = {
  diary: { day: diaryDayAsset.url, night: diaryNightAsset.url },
  pen: { day: penDayAsset.url, night: penNightAsset.url },
  notes: { day: notesDayAsset.url, night: notesNightAsset.url },
  binder: { day: binderDayAsset.url, night: binderNightAsset.url },
  "star-1": { day: star1DayAsset.url, night: star1NightAsset.url },
  "star-2": { day: star2DayAsset.url, night: star2NightAsset.url },
  "star-3": { day: star3DayAsset.url, night: star3NightAsset.url },
  "star-4": { day: star4DayAsset.url, night: star4NightAsset.url },
  "star-5": { day: star5DayAsset.url, night: star5NightAsset.url },
};

const objectShapes: Record<LiftedSceneItemId, string> = {
  diary:
    "polygon(36.39% 25%, 37.37% 23.96%, 53.97% 23.73%, 55.21% 24.65%, 55.86% 26.16%, 56.12% 40.28%, 57.1% 41.09%, 57.75% 42.71%, 57.88% 46.53%, 57.49% 48.38%, 57.81% 67.94%, 58.01% 69.91%, 57.29% 71.41%, 38.54% 73.03%, 38.35% 76.85%, 37.44% 77.55%, 36.65% 76.39%, 36.59% 72.69%, 35.61% 71.41%, 35.09% 69.79%, 34.96% 28.47%, 35.22% 26.62%)",
  pen: "polygon(62.17% 32.99%, 62.82% 33.1%, 63.41% 34.72%, 63.67% 37.38%, 63.48% 47.69%, 63.22% 58.45%, 62.76% 62.04%, 62.3% 62.96%, 62.04% 65.16%, 61.52% 67.13%, 60.87% 65.39%, 60.87% 63.43%, 60.68% 62.15%, 61% 55.9%, 61.26% 45.02%, 61.39% 37.38%, 61.65% 34.72%)",
  notes:
    "polygon(68.03% 30.9%, 76.37% 29.4%, 78.06% 41.9%, 78% 44.91%, 69.08% 47.34%, 68.62% 45.72%, 67.64% 33.45%)",
  binder:
    "polygon(92.45% 47.69%, 93.75% 47.92%, 94.92% 49.65%, 95.38% 51.74%, 95.18% 53.82%, 94.4% 55.32%, 94.14% 56.25%, 95.38% 57.06%, 96.29% 57.87%, 96.55% 59.61%, 95.77% 63.08%, 94.86% 63.66%, 88.8% 59.49%, 88.35% 58.33%, 88.67% 55.21%, 89.84% 53.94%, 90.95% 53.47%, 91.21% 50.69%, 91.6% 48.84%)",
  "star-1":
    "polygon(31.64% 20.49%, 32.36% 22.22%, 33.59% 22.34%, 32.55% 23.61%, 32.81% 25.23%, 31.64% 24.77%, 30.6% 25.46%, 30.47% 23.73%, 29.43% 22.8%, 30.6% 22.11%)",
  "star-2":
    "polygon(87.24% 36.81%, 87.89% 38.43%, 89.06% 38.54%, 88.28% 39.93%, 88.54% 41.55%, 87.24% 41.09%, 85.94% 41.9%, 85.81% 40.16%, 84.57% 39.24%, 85.68% 38.31%)",
  "star-3":
    "polygon(28.84% 62.04%, 29.69% 63.89%, 31.05% 64%, 29.95% 65.51%, 30.21% 67.36%, 28.84% 66.9%, 27.6% 67.71%, 27.41% 65.86%, 26.11% 64.81%, 27.34% 63.89%)",
  "star-4":
    "polygon(69.47% 66.67%, 70.31% 68.52%, 71.68% 68.63%, 70.57% 70.14%, 70.83% 71.99%, 69.47% 71.53%, 68.16% 72.34%, 68.03% 70.49%, 66.73% 69.44%, 67.97% 68.52%)",
  "star-5":
    "polygon(79.1% 71.53%, 79.95% 73.38%, 81.31% 73.5%, 80.21% 75%, 80.47% 76.85%, 79.1% 76.39%, 77.8% 77.2%, 77.6% 75.35%, 76.3% 74.31%, 77.54% 73.38%)",
};

export function SceneObject({ id, label, theme, onPreviewItem, onActivateItem }: SceneObjectProps) {
  const assets = objectAssets[id];

  return (
    <button
      type="button"
      className={`scene-object scene-object-${id}`}
      style={{ clipPath: objectShapes[id] }}
      aria-label={label}
      data-testid={`scene-${id}`}
      onPointerEnter={() => onPreviewItem(id)}
      onPointerLeave={() => onPreviewItem(null)}
      onFocus={() => onPreviewItem(id)}
      onBlur={() => onPreviewItem(null)}
      onClick={() => onActivateItem(id)}
    >
      <img
        className={`scene-object-image ${theme === "night" ? "is-visible" : ""}`}
        src={assets.night}
        alt=""
        width={1536}
        height={864}
        draggable={false}
      />
      <img
        className={`scene-object-image ${theme === "day" ? "is-visible" : ""}`}
        src={assets.day}
        alt=""
        width={1536}
        height={864}
        draggable={false}
      />
    </button>
  );
}
