import { useEffect, useState } from "react";
import { dateKey, timeLabel } from "@/lib/bloom-diary";

/** The current minute: for the time of a new entry, and midnight for a new page. */
export function useClock() {
  const [clock, setClock] = useState(() => new Date());

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setClock((last) =>
        timeLabel(last) === timeLabel(now) && dateKey(last) === dateKey(now) ? last : now,
      );
    };
    const timer = window.setInterval(tick, 5000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);

  return [clock, setClock] as const;
}
