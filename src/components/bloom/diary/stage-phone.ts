import { createContext } from "react";
import type { Point, Side } from "./geometry";

export interface StagePhone {
  /** The page in sight. */
  side: Side;
  /** Where a free star waits. */
  star: (index: number, count: number) => Point;
}

/** Null on a wide screen, where the whole desk is in sight. */
export const StagePhoneContext = createContext<StagePhone | null>(null);
