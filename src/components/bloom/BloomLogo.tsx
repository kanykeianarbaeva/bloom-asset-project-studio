interface BloomLogoProps {
  compact?: boolean;
}

export function BloomLogo({ compact = false }: BloomLogoProps) {
  return (
    <div className={`bloom-logo ${compact ? "bloom-logo--compact" : ""}`} aria-label="Bloom">
      <svg className="bloom-logo-mark" viewBox="0 0 44 44" aria-hidden="true">
        <path
          className="sprout-leaf"
          d="M21.8 24.8C13.4 24.4 8.2 19.1 8.5 10.4c8.2-.5 13.4 4.7 13.3 14.4Z"
        />
        <path
          className="sprout-leaf sprout-leaf-right"
          d="M22.2 20.4C22.8 11.7 28.3 6.7 36.4 7.3c.1 8.1-5.2 13.1-14.2 13.1Z"
        />
        <path className="sprout-stem" d="M22 35.5c-.2-7.4-.1-13.5.1-19.3" />
        <path className="sprout-ground" d="M13.5 37.2c5.7-1.8 11.3-1.8 17 0" />
      </svg>
      <span>bloom</span>
    </div>
  );
}
