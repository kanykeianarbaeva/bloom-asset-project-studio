import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import type { BloomLanguage } from "@/lib/bloom-settings";
import type { PageSteps } from "./useSwipe";

const copy = {
  ru: { back: "Предыдущая страница", forward: "Следующая страница" },
  en: { back: "Previous page", forward: "Next page" },
};

/** Under the page on a phone: the same as a swipe, for those who would rather tap. */
export function PhoneBar({
  language,
  steps,
  children,
}: {
  language: BloomLanguage;
  steps: PageSteps;
  children?: ReactNode;
}) {
  const text = copy[language];
  return (
    <div className="phone-bar">
      <button
        type="button"
        className="phone-arrow"
        aria-label={text.back}
        disabled={!steps.back}
        onClick={() => steps.back?.()}
      >
        <ChevronLeft aria-hidden="true" size={26} strokeWidth={1.8} />
      </button>
      {children}
      <button
        type="button"
        className="phone-arrow"
        aria-label={text.forward}
        disabled={!steps.forward}
        onClick={() => steps.forward?.()}
      >
        <ChevronRight aria-hidden="true" size={26} strokeWidth={1.8} />
      </button>
    </div>
  );
}
