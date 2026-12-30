/** A thin circle drawn by hand around the chosen thing. */
export function HandCircle() {
  return (
    <svg className="checkin-circle" viewBox="0 0 82 80" aria-hidden="true">
      <path
        pathLength={1}
        d="M43 1.6C64 1.4 79.6 17 80 38.6 80.4 61 64.4 78.2 41.6 78.4 18.6 78.6 2.2 62.4 1.8 40.8 1.4 18.6 18.4 1.8 43 1.6Z"
      />
    </svg>
  );
}
