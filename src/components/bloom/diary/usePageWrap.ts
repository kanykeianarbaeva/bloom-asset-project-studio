import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import type { WrapParagraph } from "@/lib/diary-layout";

/** Measures how the browser itself wraps handwriting on a page. */
export function usePageWrap(beforeRewrap: () => void): {
  ruler: RefObject<HTMLDivElement | null>;
  wrap: WrapParagraph;
  /** False until the first measurement: before it the pages are only a guess. */
  measured: boolean;
} {
  const notify = useRef(beforeRewrap);
  notify.current = beforeRewrap;
  const ruler = useRef<HTMLDivElement>(null);
  const cache = useRef(new Map<string, number[]>());
  const [fontVersion, setFontVersion] = useState(0);

  useEffect(() => {
    let active = true;
    const refresh = () => {
      if (!active) return;
      notify.current();
      cache.current.clear();
      setFontVersion((version) => version + 1);
    };
    // The first render has no ruler yet, so it always needs a second look.
    refresh();
    const fonts = document.fonts as FontFaceSet | undefined;
    fonts?.load?.('500 27px "Caveat"', "Аа Aa").then(refresh, () => undefined);
    fonts?.addEventListener?.("loadingdone", refresh);
    return () => {
      active = false;
      fonts?.removeEventListener?.("loadingdone", refresh);
    };
  }, []);

  const wrap = useCallback<WrapParagraph>(
    (paragraph) => {
      const element = ruler.current;
      if (paragraph === "" || !element) return [0];
      const known = cache.current.get(paragraph);
      if (known) return known;

      element.textContent = paragraph;
      const node = element.firstChild!;
      const range = document.createRange();
      const topOf = (index: number) => {
        range.setStart(node, index);
        range.setEnd(node, index + 1);
        return range.getClientRects?.()[0]?.top ?? 0;
      };
      const starts = [0];
      let top = topOf(0);
      const lastTop = topOf(paragraph.length - 1);
      while (top < lastTop - 2) {
        // The first character that stands lower than the current row.
        let low = starts[starts.length - 1]!;
        let high = paragraph.length - 1;
        while (high - low > 1) {
          const middle = (low + high) >> 1;
          if (topOf(middle) > top + 2) high = middle;
          else low = middle;
        }
        starts.push(high);
        top = topOf(high);
      }
      element.textContent = "";
      if (cache.current.size > 2000) cache.current.clear();
      cache.current.set(paragraph, starts);
      return starts;
    },
    // A new font means a new way to wrap.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fontVersion],
  );

  return { ruler, wrap, measured: fontVersion > 0 };
}
