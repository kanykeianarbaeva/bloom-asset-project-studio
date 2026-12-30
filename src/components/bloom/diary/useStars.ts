import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BLOOM_DIARY_KEY,
  allDeskStars,
  newId,
  readDeskStars,
  readDiary,
  saveStickers,
  writeDeskStars,
  type DeskStar,
  type StarId,
  type Sticker,
} from "@/lib/bloom-diary";

export type StickerSpot = Pick<Sticker, "section" | "page" | "x" | "y">;

export interface Stars {
  /** Stars that lie on the desk now. Every new visit starts with all five. */
  onDesk: DeskStar[];
  /** Their colours, without repeats. */
  colours: StarId[];
  stickersOf: (day: string) => Sticker[];
  place: (day: string, from: DeskStar, spot: StickerSpot) => void;
  /** The one that was dragged last lies on top. */
  move: (day: string, id: string, spot: StickerSpot, onTop: boolean) => void;
  /** Takes a sticker off its page and leaves it on the desk; without a point, in its own place. */
  takeOff: (day: string, id: string, at: DeskStar["at"]) => void;
  /** Leaves a star of the desk in another place beside the diary. */
  leave: (id: string, at: [number, number]) => void;
  saveFailed: boolean;
}

const none: Sticker[] = [];

function readStickers(): Record<string, Sticker[]> {
  const days = readDiary(window.localStorage).days;
  return Object.fromEntries(
    Object.entries(days).flatMap(([key, day]) => (day.stickers ? [[key, day.stickers]] : [])),
  );
}

export function useStars(): Stars {
  const [stickers, setStickers] = useState<Record<string, Sticker[]>>({});
  const [onDesk, setOnDesk] = useState<DeskStar[]>(allDeskStars);
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    setStickers(readStickers());
    setOnDesk(readDeskStars(window.sessionStorage));
    const onStorage = (event: StorageEvent) => {
      if (event.key === BLOOM_DIARY_KEY || event.key === null) setStickers(readStickers());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const change = useCallback((day: string, update: (list: Sticker[]) => Sticker[]) => {
    setStickers((current) => {
      const next = update(current[day] ?? none);
      return { ...current, [day]: next };
    });
    const stored = readDiary(window.localStorage).days[day]?.stickers ?? none;
    setSaveFailed(!saveStickers(window.localStorage, day, update(stored)));
  }, []);

  const changeDesk = useCallback((update: (list: DeskStar[]) => DeskStar[]) => {
    const next = update(readDeskStars(window.sessionStorage));
    writeDeskStars(window.sessionStorage, next);
    setOnDesk(next);
  }, []);

  return useMemo(
    () => ({
      onDesk,
      colours: [...new Set(onDesk.map(({ star }) => star))],
      stickersOf: (day) => stickers[day] ?? none,
      place: (day, from, spot) => {
        const sticker: Sticker = { id: newId(), star: from.star, ...spot };
        change(day, (list) => [...list, sticker]);
        changeDesk((list) => list.filter((item) => item.id !== from.id));
      },
      move: (day, id, spot, onTop) =>
        change(day, (list) => {
          const moved = list.map((item) => (item.id === id ? { ...item, ...spot } : item));
          return onTop
            ? [...moved.filter((item) => item.id !== id), ...moved.filter((item) => item.id === id)]
            : moved;
        }),
      takeOff: (day, id, at) => {
        const star = stickers[day]?.find((item) => item.id === id)?.star;
        change(day, (list) => list.filter((item) => item.id !== id));
        if (star) changeDesk((list) => [...list, { id: newId(), star, at }]);
      },
      leave: (id, at) =>
        changeDesk((list) => [
          ...list.filter((item) => item.id !== id),
          ...list.filter((item) => item.id === id).map((item) => ({ ...item, at })),
        ]),
      saveFailed,
    }),
    [stickers, onDesk, saveFailed, change, changeDesk],
  );
}
