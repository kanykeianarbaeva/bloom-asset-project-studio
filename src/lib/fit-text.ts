/**
 * Lets text into a field that has only so many rows, like a line on paper. Of the piece that
 * was just typed or pasted before the caret, only as much stays as fits.
 */
export function fitInsertion(
  previous: string,
  next: string,
  caret: number,
  fits: (text: string) => boolean,
): { text: string; caret: number } {
  if (fits(next)) return { text: next, caret };
  const tail = next.slice(caret);
  // Everything that stood before the caret and was not typed just now.
  let kept = 0;
  while (kept < caret && kept < previous.length && previous[kept] === next[kept]) kept += 1;
  let low = kept;
  let high = caret;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (fits(next.slice(0, middle) + tail)) low = middle;
    else high = middle - 1;
  }
  const text = next.slice(0, low) + tail;
  return fits(text)
    ? { text, caret: low }
    : { text: previous, caret: Math.min(kept, previous.length) };
}
