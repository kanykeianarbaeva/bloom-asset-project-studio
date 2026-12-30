import { useContext, useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { DeskStar, DiarySection, StarId, Sticker } from "@/lib/bloom-diary";
import type { BloomLanguage } from "@/lib/bloom-settings";
import { useDrag, type Landing } from "../useDrag";
import {
  STAGE_HEIGHT,
  STAGE_WIDTH,
  bookStars,
  clampToPage,
  pageAt,
  type Point,
  type Side,
} from "./geometry";
import { StagePhoneContext } from "./stage-phone";
import { StarSticker } from "./StarSticker";
import type { Stars } from "./useStars";

const copy = {
  ru: {
    star: "Звезда-стикер",
    take: "Перетащи на страницу, чтобы приклеить",
    stuck: "Можно передвинуть или положить на стол",
  },
  en: {
    star: "Star sticker",
    take: "Drag it onto a page to stick it",
    stuck: "Move it or put it back on the desk",
  },
};

const stageScale = (element: HTMLElement) =>
  (element.closest(".diary-stage")?.getBoundingClientRect().width ?? STAGE_WIDTH) / STAGE_WIDTH;

const place = ([x, y]: Point) => ({ left: x, top: y });

/** Stickers as they are printed on a page, for the turning leaf. */
export function PrintedStickers({ stickers }: { stickers: Sticker[] }) {
  return stickers.map((sticker) => (
    <span
      key={sticker.id}
      className="sticker is-stuck"
      style={place([sticker.x * STAGE_WIDTH, sticker.y * STAGE_HEIGHT])}
    >
      <StarSticker star={sticker.star} />
    </span>
  ));
}

interface DraggableStarProps {
  star: StarId;
  at: Point;
  stuck: boolean;
  label: string;
  title: string;
  fresh?: boolean;
  disabled: boolean;
  onDrop: (point: Point) => Landing;
  onStep?: (by: Point) => void;
  /** Enter on a star of the desk, Delete on a sticker. */
  onKey: () => Landing | null;
}

function DraggableStar({
  star,
  at,
  stuck,
  label,
  title,
  fresh = false,
  disabled,
  onDrop,
  onStep,
  onKey,
}: DraggableStarProps) {
  const { phase, offset, fade, land, handlers } = useDrag({
    scale: stageScale,
    onDrop: ({ x, y }) => onDrop([at[0] + x, at[1] + y]),
  });

  const onKeyDown = (event: KeyboardEvent) => {
    const steps: Record<string, Point> = {
      ArrowLeft: [-10, 0],
      ArrowRight: [10, 0],
      ArrowUp: [0, -10],
      ArrowDown: [0, 10],
    };
    const step = steps[event.key];
    const acts = stuck
      ? event.key === "Delete" || event.key === "Backspace"
      : event.key === "Enter" || event.key === " ";
    if (step && onStep) {
      event.preventDefault();
      onStep(step);
    } else if (acts) {
      event.preventDefault();
      const landing = onKey();
      if (landing) land(landing);
    }
  };

  return (
    <button
      type="button"
      className={`sticker is-${phase} ${stuck ? "is-stuck" : "is-loose"} ${
        fresh && phase === "rest" ? "is-fresh" : ""
      } ${fade ? "is-fading" : ""}`}
      style={{ ...place(at), transform: `translate(${offset.x}px, ${offset.y}px)` }}
      aria-label={label}
      title={phase === "rest" ? title : undefined}
      data-star={star}
      disabled={disabled}
      {...handlers}
      onKeyDown={onKeyDown}
    >
      <StarSticker star={star} />
    </button>
  );
}

interface StickerLayerProps {
  language: BloomLanguage;
  stars: Stars;
  day: string;
  section: DiarySection;
  /** Number of the page on each side. */
  pages: Record<Side, number>;
  shown: Sticker[];
  /** A star that was dropped onto the closed diary. */
  incoming: StarId | null;
  onIncoming: () => void;
  busy: boolean;
}

export function StickerLayer({
  language,
  stars,
  day,
  section,
  pages,
  shown,
  incoming,
  onIncoming,
  busy,
}: StickerLayerProps) {
  const text = copy[language];
  const phone = useContext(StagePhoneContext);
  const inSight = phone?.side ?? "right";
  const [fresh, setFresh] = useState<string | null>(null);

  const spotAt = (side: Side, point: Point) => {
    const [x, y] = clampToPage(side, point);
    return { section, page: pages[side], x: x / STAGE_WIDTH, y: y / STAGE_HEIGHT };
  };
  const stick = (star: DeskStar, side: Side, point: Point) => {
    stars.place(day, star, spotAt(side, point));
    setFresh("new");
  };

  /** A free place at the foot of the page in sight, or of the right one. */
  const freePoint = (): Point => {
    const taken = shown.map(({ x, y }): Point => [x * STAGE_WIDTH, y * STAGE_HEIGHT]);
    for (let row = 0; row < 6; row += 1) {
      for (let column = 0; column < 4; column += 1) {
        const point: Point = [(inSight === "left" ? 660 : 1130) - column * 92, 640 - row * 80];
        if (taken.every(([x, y]) => Math.hypot(x - point[0], y - point[1]) > 70)) return point;
      }
    }
    return inSight === "left" ? [510, 480] : [980, 480];
  };

  // In a row they keep the same order whatever was moved last.
  const free = phone ? [...stars.onDesk].sort((a, b) => a.star - b.star) : stars.onDesk;
  const arriving = stars.onDesk.find(({ star }) => star === incoming);
  const arrive = useRef(() => undefined as void);
  arrive.current = () => {
    if (arriving) stick(arriving, inSight, freePoint());
    onIncoming();
  };
  useEffect(() => {
    if (!incoming) return;
    // First the diary opens, then the star lands on the page.
    const timer = window.setTimeout(() => arrive.current(), 640);
    return () => window.clearTimeout(timer);
  }, [incoming]);

  /** The star stays right where it was let go, only never past the edge of the picture. */
  const rest = ([x, y]: Point): Point => [
    Math.min(STAGE_WIDTH - 36, Math.max(36, x)),
    Math.min(STAGE_HEIGHT - 36, Math.max(36, y)),
  ];
  const share = ([x, y]: Point): [number, number] => [x / STAGE_WIDTH, y / STAGE_HEIGHT];

  return (
    <div className="sticker-layer">
      {free.map((star, index) => {
        if (star === arriving) return null;
        const at: Point = phone
          ? phone.star(index, free.length)
          : star.at
            ? [star.at[0] * STAGE_WIDTH, star.at[1] * STAGE_HEIGHT]
            : bookStars[star.star];
        return (
          <DraggableStar
            key={star.id}
            star={star.star}
            at={at}
            stuck={false}
            label={text.star}
            title={text.take}
            disabled={busy}
            onDrop={(point) => {
              const side = pageAt(point);
              if (side) {
                stick(star, side, point);
                return { x: 0, y: 0 };
              }
              if (phone) return { x: 0, y: 0 };
              const place = rest(point);
              return {
                x: place[0] - at[0],
                y: place[1] - at[1],
                done: () => stars.leave(star.id, share(place)),
              };
            }}
            onKey={() => {
              stick(star, inSight, freePoint());
              return null;
            }}
          />
        );
      })}
      {shown.map((sticker, index) => {
        const at: Point = [sticker.x * STAGE_WIDTH, sticker.y * STAGE_HEIGHT];
        return (
          <DraggableStar
            key={sticker.id}
            star={sticker.star}
            at={at}
            stuck
            label={text.star}
            title={text.stuck}
            fresh={fresh === sticker.id || (fresh === "new" && index === shown.length - 1)}
            disabled={busy}
            onDrop={(point) => {
              const side = pageAt(point);
              if (!side && phone) {
                const home = phone.star(free.length, free.length + 1);
                return {
                  x: home[0] - at[0],
                  y: home[1] - at[1],
                  done: () => stars.takeOff(day, sticker.id, null),
                };
              }
              if (!side) {
                const place = rest(point);
                return {
                  x: place[0] - at[0],
                  y: place[1] - at[1],
                  done: () => stars.takeOff(day, sticker.id, share(place)),
                };
              }
              setFresh(sticker.id);
              const spot = spotAt(side, point);
              return {
                x: spot.x * STAGE_WIDTH - at[0],
                y: spot.y * STAGE_HEIGHT - at[1],
                done: () => stars.move(day, sticker.id, spot, true),
              };
            }}
            onStep={([x, y]) => {
              const point: Point = [at[0] + x, at[1] + y];
              const side = pageAt(point);
              if (side) stars.move(day, sticker.id, spotAt(side, point), false);
            }}
            onKey={() => {
              const home = phone?.star(free.length, free.length + 1) ?? bookStars[sticker.star];
              return {
                x: home[0] - at[0],
                y: home[1] - at[1],
                done: () => stars.takeOff(day, sticker.id, null),
              };
            }}
          />
        );
      })}
    </div>
  );
}
