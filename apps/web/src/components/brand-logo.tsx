type BrandLogoProps = {
  compact?: boolean;
};

export function BrandLogo({ compact = false }: BrandLogoProps) {
  return (
    <div className="brand" aria-label="Party Hug">
      <svg
        className="brand__mark"
        viewBox="0 0 48 48"
        role="img"
        aria-hidden="true"
      >
        <path d="M8 12.5 24 4l16 8.5v15L24 44 8 27.5v-15Z" />
        <path d="M16 16.5h9.2c5.4 0 8.8 2.9 8.8 7.5s-3.4 7.5-8.8 7.5H22V37h-6V16.5Zm6 5v5h3c1.9 0 3-1 3-2.5s-1.1-2.5-3-2.5h-3Z" />
      </svg>
      <span className="brand__name">
        Party <strong>Hug</strong>
      </span>
      {!compact && <span className="brand__tagline">feel the night</span>}
    </div>
  );
}
