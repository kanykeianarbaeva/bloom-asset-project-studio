import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

export interface DragOffset {
  x: number;
  y: number;
}

/** Where the thing goes after it is let go: fly by this offset, and what to do on landing. */
export interface Landing extends DragOffset {
  fade?: boolean;
  done?: () => void;
}

interface DragOptions {
  /** Screen pixels in one pixel of the drawing the thing lies on. */
  scale?: (element: HTMLElement) => number;
  onMove?: (event: ReactPointerEvent<HTMLElement>) => void;
  onDrop: (offset: DragOffset, event: ReactPointerEvent<HTMLElement> | null) => Landing;
}

type Phase = "rest" | "drag" | "fly";

const FLY_MS = 340;
const HOME: DragOffset = { x: 0, y: 0 };

/** Drags one thing with a mouse, a finger or a pen. */
export function useDrag({ scale, onMove, onDrop }: DragOptions) {
  const [state, setState] = useState<{ phase: Phase; offset: DragOffset; fade: boolean }>({
    phase: "rest",
    offset: HOME,
    fade: false,
  });
  const start = useRef<{ x: number; y: number; scale: number; moved: boolean } | null>(null);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const offsetOf = (event: ReactPointerEvent<HTMLElement>): DragOffset => ({
    x: (event.clientX - start.current!.x) / start.current!.scale,
    y: (event.clientY - start.current!.y) / start.current!.scale,
  });

  const land = (landing: Landing) => {
    setState({ phase: "fly", offset: landing, fade: landing.fade ?? false });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setState({ phase: "rest", offset: HOME, fade: false });
      landing.done?.();
    }, FLY_MS);
  };

  return {
    ...state,
    land,
    handlers: {
      onPointerDown: (event: ReactPointerEvent<HTMLElement>) => {
        if (event.button !== 0 || state.phase === "fly") return;
        event.currentTarget.setPointerCapture(event.pointerId);
        start.current = {
          x: event.clientX,
          y: event.clientY,
          scale: scale?.(event.currentTarget) || 1,
          moved: false,
        };
      },
      onPointerMove: (event: ReactPointerEvent<HTMLElement>) => {
        if (!start.current) return;
        const offset = offsetOf(event);
        // A shaky click is not a drag.
        if (!start.current.moved && Math.hypot(offset.x, offset.y) < 5) return;
        start.current.moved = true;
        setState({ phase: "drag", offset, fade: false });
        onMove?.(event);
      },
      onPointerUp: (event: ReactPointerEvent<HTMLElement>) => {
        if (!start.current) return;
        const { moved } = start.current;
        const offset = offsetOf(event);
        start.current = null;
        if (moved) land(onDrop(offset, event));
      },
      onPointerCancel: () => {
        const moved = start.current?.moved;
        start.current = null;
        if (moved) land(HOME);
      },
    },
  };
}
