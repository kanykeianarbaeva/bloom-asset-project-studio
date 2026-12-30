import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { BloomTheme } from "@/lib/bloom-settings";
import {
  phonePages,
  phoneStar,
  placePhone,
  placeStage,
  type PhoneFocus,
  type Side,
  type StageFocus,
} from "./geometry";
import { StagePhoneContext } from "./stage-phone";
import { useKeyboardLift } from "./useKeyboardLift";
import { usePhone } from "./usePhone";
import { useSwipe, type PageSteps } from "./useSwipe";

interface StageViewProps {
  theme: BloomTheme;
  /** The same drawing by day and by night. */
  scenes: Record<BloomTheme, string>;
  focus: StageFocus;
  label: string;
  testId: string;
  closing: boolean;
  onClose: () => void;
  /** Something else is open on top of it. */
  covered?: boolean;
  /** Appears without coming up from the desk. */
  instant?: boolean;
  notice?: string | null;
  /** The page that a phone shows, and where a swipe leads from it. */
  side?: Side;
  /** What a phone shows when there are no pages. */
  phoneFocus?: PhoneFocus;
  /** Bare wood that goes on above and below the picture on a phone. */
  phoneWood?: Record<BloomTheme, string>;
  steps?: PageSteps;
  /** Lies over the picture and does not scale with it. */
  bar?: ReactNode;
  children: ReactNode;
}

const themes = ["night", "day"] as const;

function useStagePlace(focus: StageFocus, phone: PhoneFocus | null) {
  const [size, setSize] = useState(() => [window.innerWidth, window.innerHeight] as const);
  useEffect(() => {
    const resize = () =>
      setSize(([width, height]) => [
        window.innerWidth,
        // On some phones the keyboard makes the window lower; the paper must not shrink from that.
        phone && window.innerWidth === width && document.activeElement?.matches("textarea")
          ? Math.max(height, window.innerHeight)
          : window.innerHeight,
      ]);
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [phone]);
  return useMemo(() => {
    const [width, height] = size;
    if (!phone) return { ...placeStage(width, height, focus), star: null };
    const { fromScreen, ...place } = placePhone(width, height, phone);
    const star = (index: number, count: number) => phoneStar(fromScreen, width, index, count);
    return { ...place, star };
  }, [size, phone, focus]);
}

/** A close look at one thing on the desk. A click past the thing puts it back. */
export function StageView({
  theme,
  scenes,
  focus,
  label,
  testId,
  closing,
  onClose,
  covered = false,
  instant = false,
  notice,
  side,
  phoneFocus,
  phoneWood,
  steps,
  bar,
  children,
}: StageViewProps) {
  const close = side ? phonePages[side] : phoneFocus;
  const phone = usePhone() && close !== undefined;
  const { transform, hasGaps, star } = useStagePlace(focus, (phone && close) || null);
  const onPhone = useMemo(() => (star && side ? { side, star } : null), [star, side]);
  const stage = useRef<HTMLDivElement>(null);
  const swipe = useSwipe(phone ? steps : undefined, (offset, held) => {
    stage.current?.classList.toggle("is-held", held);
    stage.current?.style.setProperty("--drag", `${offset.toFixed(1)}px`);
  });
  useKeyboardLift(stage, phone);
  // On a phone the desk is too close to the text: only the cross puts the diary away.
  const onOutside = phone ? undefined : onClose;
  const section = useRef<HTMLElement>(null);

  // Whoever has nothing to write yet still leaves the desk with the keyboard.
  useEffect(() => {
    if (!section.current?.contains(document.activeElement)) section.current?.focus();
  }, []);

  useEffect(() => {
    if (covered || closing) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !document.querySelector(".menu-layer")) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [covered, closing, onClose]);

  const wood = phone ? phoneWood : undefined;
  const layersOf = (pictures: Record<BloomTheme, string>) =>
    themes.map((name) => (
      <img
        key={name}
        className={`diary-layer ${theme === name ? "is-visible" : ""}`}
        src={pictures[name]}
        alt=""
        draggable={false}
      />
    ));

  return (
    <section
      className={`diary-view ${closing ? "is-closing" : ""} ${instant ? "is-instant" : ""} ${
        phone ? "is-phone" : ""
      }`}
      onPointerDown={swipe}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      data-testid={testId}
      ref={section}
      tabIndex={-1}
      inert={covered || closing}
    >
      <div
        className={`diary-backdrop ${wood ? "is-wood" : ""}`}
        aria-hidden="true"
        onClick={onOutside}
      >
        {layersOf(wood ?? scenes)}
      </div>
      <div className="diary-zoom">
        <div
          ref={stage}
          className={`diary-stage ${hasGaps ? "has-gaps" : ""}`}
          style={{ transform }}
        >
          <div className="diary-scene" onClick={onOutside}>
            {layersOf(scenes)}
          </div>
          <StagePhoneContext.Provider value={onPhone}>{children}</StagePhoneContext.Provider>
        </div>
      </div>
      {phone ? bar : null}
      {notice ? (
        <p className="diary-notice" role="alert">
          {notice}
        </p>
      ) : null}
    </section>
  );
}
