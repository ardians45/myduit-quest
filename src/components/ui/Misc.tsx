import type { ReactNode } from "react";
import { AppIcon } from "@/lib/icons";
import { EmptyLocked, EmptyQuest, EmptyTransactions } from "@/components/art";

export function PageHeader({
  title,
  subtitle,
  icon,
  actions,
}: {
  title: string;
  subtitle?: string;
  /** Kunci ikon dari registry. */
  icon?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">
        <h1 className="font-display text-[1.9rem] font-black leading-tight tracking-tight text-ink">{title}</h1>
        {subtitle && <p className="mt-0.5 text-sm text-mute">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-2.5">
        {actions}
        {icon && (
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white text-primary shadow-[0_8px_20px_-8px_rgba(147,51,234,0.35)]">
            <AppIcon name={icon} size={22} />
          </div>
        )}
      </div>
    </div>
  );
}

export function EmptyState({
  art,
  icon = "circle-dot",
  title,
  text,
  action,
}: {
  art?: "transactions" | "quest" | "locked";
  icon?: string;
  title: string;
  text?: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-[28px] border-2 border-dashed border-primary/15 bg-white/60 px-6 py-9 text-center">
      <div className="mb-3 flex justify-center">
        {art === "transactions" ? (
          <EmptyTransactions size={150} />
        ) : art === "quest" ? (
          <EmptyQuest size={150} />
        ) : art === "locked" ? (
          <EmptyLocked size={150} />
        ) : (
          <div className="tile !h-14 !w-14 !rounded-2xl bg-lav text-primary">
            <AppIcon name={icon} size={26} />
          </div>
        )}
      </div>
      <p className="font-display text-lg font-extrabold text-ink">{title}</p>
      {text && <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-mute">{text}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}

/** Chip kecil berwarna. */
export function Badge({ children, color = "#9333ea" }: { children: ReactNode; color?: string }) {
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold tracking-wide"
      style={{ color, borderColor: color + "33", background: color + "14" }}
    >
      {children}
    </span>
  );
}

/** Tile ikon: latar pastel dari warna kategori, ikon berwarna penuh. */
export function IconTile({ icon, color = "#9333ea", size = 40 }: { icon: string | null | undefined; color?: string; size?: number }) {
  return (
    <span
      className="tile"
      style={{ width: size, height: size, background: `${color}1f`, borderColor: color + "26", borderRadius: Math.round(size * 0.35) }}
    >
      <AppIcon name={icon} size={Math.round(size * 0.5)} color={color} />
    </span>
  );
}

export function StatTile({
  label,
  children,
  tone = "default",
  row,
  icon,
}: {
  label: string;
  children: ReactNode;
  tone?: "default" | "in" | "out" | "xp";
  /** Di HP: label di kiri, nilai di kanan (untuk angka rupiah panjang). */
  row?: boolean;
  icon?: ReactNode;
}) {
  const color = tone === "in" ? "text-success" : tone === "out" ? "text-danger" : tone === "xp" ? "text-primary" : "text-ink";
  const bg = tone === "in" ? "card-mint" : tone === "out" ? "card-peach" : tone === "xp" ? "card-lav" : "";
  return (
    <div className={`card !rounded-[22px] !px-3.5 !py-3 ${bg} ${row ? "flex items-center justify-between gap-2 sm:block" : ""}`}>
      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-mute">
        {icon}
        {label}
      </div>
      <div className={`mt-0.5 whitespace-nowrap font-display text-[clamp(1rem,4.4vw,1.25rem)] font-extrabold sm:text-xl ${color}`}>{children}</div>
    </div>
  );
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-3 mt-7 flex items-center justify-between px-1">
      <h2 className="font-display text-[15px] font-extrabold tracking-tight text-ink">{children}</h2>
      {action}
    </div>
  );
}

/** Sparkline kecil dari deret angka. */
export function Sparkline({ values, color = "#22c55e", width = 72, height = 26 }: { values: number[]; color?: string; width?: number; height?: number }) {
  if (values.length < 2) return null;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * width},${height - 3 - ((v - min) / span) * (height - 6)}`);
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden>
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
