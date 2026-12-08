import type { CSSProperties, ReactNode } from "react";

/**
 * Kartu putih membulat dengan shadow lembut berlapis.
 * `hero` = kartu utama yang lebih besar; `tint` = aksen gradien pastel; `lift` = terangkat saat hover.
 */
export function Card({
  children,
  className = "",
  hero,
  tint,
  lift,
  style,
}: {
  children: ReactNode;
  className?: string;
  hero?: boolean;
  tint?: "lav" | "mint" | "peach" | "sky";
  lift?: boolean;
  style?: CSSProperties;
}) {
  return (
    <div style={style} className={`card ${hero ? "card-hero" : ""} ${tint ? `card-${tint}` : ""} ${lift ? "card-lift" : ""} ${className}`}>
      {children}
    </div>
  );
}
