import diaryDay from "@/assets/diary_day.webp";
import diaryNight from "@/assets/diary_night.webp";
import penDay from "@/assets/pen_day.webp";
import penNight from "@/assets/pen_night.webp";
import notesDay from "@/assets/notes_day.webp";
import notesNight from "@/assets/notes_night.webp";
import binderDay from "@/assets/binder_day.webp";
import binderNight from "@/assets/binder_night.webp";
import star1Day from "@/assets/star-1_day.webp";
import star1Night from "@/assets/star-1_night.webp";
import star2Day from "@/assets/star-2_day.webp";
import star2Night from "@/assets/star-2_night.webp";
import star3Day from "@/assets/star-3_day.webp";
import star3Night from "@/assets/star-3_night.webp";
import star4Day from "@/assets/star-4_day.webp";
import star4Night from "@/assets/star-4_night.webp";
import star5Day from "@/assets/star-5_day.webp";
import star5Night from "@/assets/star-5_night.webp";
import type { CSSProperties } from "react";
import type { DiarySection, StarId } from "@/lib/bloom-diary";
import type { LiftedSceneItemId } from "./scene-items";
import { useDrag } from "./useDrag";

interface SceneObjectProps {
  id: LiftedSceneItemId;
  label: string;
  theme: "day" | "night";
  /** The tall desk of a phone. */
  tall: boolean;
  onPreviewItem: (item: LiftedSceneItemId | null) => void;
  onActivateItem: (item: LiftedSceneItemId) => void;
  onDropStar: (star: StarId, section: DiarySection) => void;
}

const SCENE_WIDTH = 1536;
const SCENE_HEIGHT = 864;

/** box: x, y, width and height of the cut-out in the 1536 x 864 desk picture. */
const objects: Record<
  LiftedSceneItemId,
  { day: string; night: string; box: [number, number, number, number] }
> = {
  diary: { day: diaryDay, night: diaryNight, box: [537, 204, 358, 464] },
  pen: { day: penDay, night: penNight, box: [931, 281, 54, 302] },
  notes: { day: notesDay, night: notesNight, box: [1037, 250, 165, 161] },
  binder: { day: binderDay, night: binderNight, box: [1355, 409, 127, 141] },
  "star-1": { day: star1Day, night: star1Night, box: [457, 175, 58, 51] },
  "star-2": { day: star2Day, night: star2Night, box: [1311, 315, 57, 53] },
  "star-3": { day: star3Day, night: star3Night, box: [413, 532, 59, 56] },
  "star-4": { day: star4Day, night: star4Night, box: [1038, 573, 58, 57] },
  "star-5": { day: star5Day, night: star5Night, box: [1185, 614, 61, 58] },
};

type Box = [number, number, number, number];

/** The same things on the tall 1228 x 1450 desk. */
const tallBoxes: Record<LiftedSceneItemId, Box> = {
  diary: [537, 204, 358, 464],
  notes: [270, 752, 173, 169],
  pen: [556, 735, 50, 280],
  binder: [716, 758, 144, 160],
  "star-1": [448, 226, 74, 65],
  "star-2": [446, 612, 74, 69],
  "star-3": [268, 566, 74, 70],
  "star-4": [452, 890, 74, 73],
  "star-5": [630, 832, 74, 70],
};
/** These stand lower when the screen is taller. */
const isMovable = (id: LiftedSceneItemId) => tallBoxes[id][1] > 700;

function tallStyle([x, y, width, height]: Box, movable: boolean): CSSProperties {
  return {
    left: `calc(${x} * var(--u))`,
    top: `calc(${y} * var(--u)${movable ? " + var(--air)" : ""})`,
    width: `calc(${width} * var(--u))`,
    height: `calc(${height} * var(--u))`,
  };
}

function boxStyle([x, y, width, height]: [number, number, number, number]): CSSProperties {
  return {
    left: `${(x / SCENE_WIDTH) * 100}%`,
    top: `${(y / SCENE_HEIGHT) * 100}%`,
    width: `${(width / SCENE_WIDTH) * 100}%`,
    height: `${(height / SCENE_HEIGHT) * 100}%`,
  };
}

/** The thing on the desk that takes a star dropped at this point. */
function starTarget(x: number, y: number): HTMLElement | null {
  for (const element of document.elementsFromPoint(x, y)) {
    const target = element.closest<HTMLElement>("[data-takes-star]");
    if (target) return target;
  }
  return null;
}

function highlight(target: HTMLElement | null) {
  document.querySelectorAll("[data-star-over]").forEach((element) => {
    if (element !== target) element.removeAttribute("data-star-over");
  });
  target?.setAttribute("data-star-over", "");
}

export function SceneObject({
  id,
  label,
  theme,
  tall,
  onPreviewItem,
  onActivateItem,
  onDropStar,
}: SceneObjectProps) {
  const isStar = id.startsWith("star-");
  const { phase, offset, fade, handlers } = useDrag({
    onMove: (event) => highlight(starTarget(event.clientX, event.clientY)),
    onDrop: (current, event) => {
      const target = event && starTarget(event.clientX, event.clientY);
      highlight(null);
      if (!target) return { x: 0, y: 0 };
      onDropStar(Number(id.slice(-1)) as StarId, target.dataset["takesStar"] as DiarySection);
      // It goes into the diary, which opens at this moment.
      return { ...current, fade: true };
    },
  });

  const object = objects[id];
  const kind = isStar ? "star" : id;

  // The button stays still and only the picture inside it lifts, so the pointer
  // never falls off the object while it moves.
  return (
    <button
      type="button"
      className={`scene-object scene-object--${kind} ${isStar ? `is-${phase}` : ""} ${
        fade ? "is-fading" : ""
      }`}
      style={{
        ...(tall ? tallStyle(tallBoxes[id], isMovable(id)) : boxStyle(object.box)),
        ...(isStar ? { transform: `translate(${offset.x}px, ${offset.y}px)` } : {}),
      }}
      data-takes-star={id === "notes" ? "checkin" : id === "diary" ? "entries" : undefined}
      {...(isStar ? handlers : {})}
      aria-label={label}
      data-testid={`scene-${id}`}
      onPointerEnter={() => onPreviewItem(id)}
      onPointerLeave={() => onPreviewItem(null)}
      onFocus={() => onPreviewItem(id)}
      onBlur={() => onPreviewItem(null)}
      onClick={() => onActivateItem(id)}
    >
      <span className="scene-object-lift">
        <img
          className={`scene-object-image ${theme === "night" ? "is-visible" : ""}`}
          src={object.night}
          alt=""
          draggable={false}
        />
        <img
          className={`scene-object-image ${theme === "day" ? "is-visible" : ""}`}
          src={object.day}
          alt=""
          draggable={false}
        />
      </span>
    </button>
  );
}
