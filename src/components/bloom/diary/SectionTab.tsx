export interface Bookmark {
  label: string;
  /** Why there is nothing to open; the bookmark itself always stays in the diary. */
  empty: string | null;
  onClick: () => void;
}

/** A paper bookmark at the edge of the diary that leads to the other part of the same day. */
export function SectionTab({ label, empty, onClick }: Bookmark) {
  return (
    <button
      type="button"
      className="diary-tab"
      disabled={empty !== null}
      title={empty ?? undefined}
      onClick={onClick}
    >
      <span>{label}</span>
    </button>
  );
}
