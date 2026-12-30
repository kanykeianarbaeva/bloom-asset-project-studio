import { useSyncExternalStore } from "react";

const QUERY = "(max-width: 640px)";

const subscribe = (onChange: () => void) => {
  const media = window.matchMedia?.(QUERY);
  media?.addEventListener("change", onChange);
  return () => media?.removeEventListener("change", onChange);
};

export const isPhone = () => window.matchMedia?.(QUERY).matches ?? false;

/** A narrow screen shows one page of the diary at a time. */
export function usePhone(): boolean {
  return useSyncExternalStore(subscribe, isPhone, () => false);
}
