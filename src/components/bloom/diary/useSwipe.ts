import { useEffect, useRef, type PointerEvent } from "react";

export interface PageSteps {
  back: (() => void) | null;
  forward: (() => void) | null;
}

const START = 10;
const FAR = 56;
const FAST = 0.4;

/** Pages follow the finger; a star under the finger moves instead of them. */
export function useSwipe(
  steps: PageSteps | undefined,
  move: (offset: number, held: boolean) => void,
) {
  const latest = useRef({ steps, move });
  latest.current = { steps, move };
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);

  return (down: PointerEvent) => {
    if (!latest.current.steps || down.pointerType === "mouse") return;
    if (!down.isPrimary) {
      // The second finger zooms.
      stop.current?.();
      return;
    }
    if ((down.target as Element).closest(".sticker, .phone-bar")) return;
    stop.current?.();
    const start = { x: down.clientX, y: down.clientY, time: down.timeStamp };
    let held = false;

    const onMove = (event: globalThis.PointerEvent) => {
      if (event.pointerId !== down.pointerId) return;
      const x = event.clientX - start.x;
      const y = event.clientY - start.y;
      if (!held) {
        if (Math.abs(y) > START && Math.abs(y) >= Math.abs(x)) return finish();
        if (Math.abs(x) < START) return;
        held = true;
      }
      const target = x < 0 ? latest.current.steps?.forward : latest.current.steps?.back;
      latest.current.move(target ? x * 0.9 : x * 0.18, true);
    };
    const onUp = (event: globalThis.PointerEvent) => {
      if (event.pointerId !== down.pointerId) return;
      const x = event.clientX - start.x;
      const speed = Math.abs(x) / Math.max(1, event.timeStamp - start.time);
      const swiped = held && event.type === "pointerup";
      finish();
      if (!swiped) return;
      // The end of a swipe is not a tap on the thing under the finger.
      const swallow = (click: MouseEvent) => {
        click.preventDefault();
        click.stopPropagation();
      };
      window.addEventListener("click", swallow, { capture: true, once: true });
      window.setTimeout(() => window.removeEventListener("click", swallow, true), 60);
      if (Math.abs(x) < FAR && (speed < FAST || Math.abs(x) < 24)) return;
      const { steps: now } = latest.current;
      (x < 0 ? now?.forward : now?.back)?.();
    };
    const finish = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      stop.current = null;
      if (held) latest.current.move(0, false);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    stop.current = finish;
  };
}
