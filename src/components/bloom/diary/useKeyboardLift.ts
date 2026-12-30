import { useEffect, type RefObject } from "react";

const HEADER = 92;
const GAP = 26;

/** How far down its field the caret stands, from 0 to 1, at the foot of its row. */
function caretDepth(input: HTMLTextAreaElement): number {
  const mirror = document.createElement("div");
  mirror.className = "diary-text diary-ruler";
  mirror.style.width = `${input.offsetWidth}px`;
  mirror.textContent = input.value.slice(0, input.selectionEnd);
  const mark = document.createElement("span");
  mark.textContent = "\u200b";
  mirror.append(mark);
  input.after(mirror);
  const foot = mark.offsetTop + mark.offsetHeight;
  mirror.remove();
  return Math.min(1, foot / Math.max(1, input.offsetHeight));
}

/** The keyboard hides half of a phone, so the paper moves up until the written row is in sight. */
export function useKeyboardLift(stage: RefObject<HTMLElement | null>, phone: boolean) {
  useEffect(() => {
    const element = stage.current;
    const view = element?.closest<HTMLElement>(".diary-view");
    if (!phone || !element || !view || !window.matchMedia?.("(pointer: coarse)").matches) return;
    const viewport = window.visualViewport;
    let fullHeight = viewport?.height ?? window.innerHeight;
    let seen = false;
    let frame = 0;

    const place = () => {
      const input = document.activeElement;
      const height = viewport?.height ?? window.innerHeight;
      fullHeight = Math.max(fullHeight, height);
      const open = height < fullHeight - 120;
      const writing = input instanceof HTMLTextAreaElement && view.contains(input);
      if (open) seen = true;
      // The keyboard was put away, although the field still has the focus.
      const typing = writing && (open || !seen);
      if (!writing) seen = false;
      view.classList.toggle("is-typing", typing);
      let lift = 0;
      if (typing) {
        const top = viewport?.offsetTop ?? 0;
        // Inside a frame the keyboard cannot be seen: then it is taken for half of the screen.
        const bottom = open ? top + height : fullHeight * 0.52;
        const now =
          Number(getComputedStyle(element).translate.split(" ")[1]?.replace("px", "")) || 0;
        const box = input.getBoundingClientRect();
        const caret = box.top - now + box.height * caretDepth(input);
        lift = Math.min(0, bottom - GAP - caret);
        if (caret + lift < top + HEADER) lift = Math.min(0, top + HEADER - caret);
      }
      element.style.setProperty("--lift", `${Math.round(lift)}px`);
    };
    const later = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(place);
    };

    view.addEventListener("focusin", later);
    view.addEventListener("focusout", later);
    view.addEventListener("input", later);
    document.addEventListener("selectionchange", later);
    viewport?.addEventListener("resize", later);
    return () => {
      window.cancelAnimationFrame(frame);
      view.removeEventListener("focusin", later);
      view.removeEventListener("focusout", later);
      view.removeEventListener("input", later);
      document.removeEventListener("selectionchange", later);
      viewport?.removeEventListener("resize", later);
      view.classList.remove("is-typing");
      element.style.removeProperty("--lift");
    };
  }, [stage, phone]);
}
