import Image from "next/image";

type BrandLogoProps = {
  compact?: boolean;
  iconOnly?: boolean;
  surface?: "dark" | "light";
};

export function BrandLogo({ compact = false, iconOnly = false, surface = "dark" }: BrandLogoProps) {
  return (
    <div
      className="brand"
      data-icon-only={iconOnly}
      data-surface={surface}
      aria-label="Party Hug"
    >
      <Image
        className="brand__mark"
        src="/brand/party-hug-icon.png"
        alt=""
        aria-hidden="true"
        width={48}
        height={48}
        priority
      />
      {!iconOnly && (
        <>
          <span className="brand__name">
            Party <strong>Hug</strong>
          </span>
          {!compact && <span className="brand__tagline">feel the night</span>}
        </>
      )}
    </div>
  );
}
