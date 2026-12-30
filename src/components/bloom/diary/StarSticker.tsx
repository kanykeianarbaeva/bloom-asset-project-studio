import type { StarId } from "@/lib/bloom-diary";

const POINTS = Array.from({ length: 10 }, (_, index) => {
  const radius = index % 2 === 0 ? 33 : 17;
  const angle = (index * Math.PI) / 5;
  return `${(radius * Math.sin(angle)).toFixed(2)},${(2 - radius * Math.cos(angle)).toFixed(2)}`;
}).join(" ");

/** The paper star itself, in the colours of the stars on the desk. */
export function StarSticker({ star }: { star: StarId }) {
  return (
    <svg className={`star star--${star}`} viewBox="-42 -42 84 84" aria-hidden="true">
      <polygon className="star-outline" points={POINTS} />
      <polygon className="star-border" points={POINTS} />
      <polygon className="star-paper" points={POINTS} />
    </svg>
  );
}
