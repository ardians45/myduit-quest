import { useId } from "react";

function Frame({ children, size, label }: { children: (id: string) => React.ReactNode; size: number; label: string }) {
  const id = useId();
  return (
    <svg width={size} height={(size * 3) / 4} viewBox="0 0 160 120" role="img" aria-label={label}>
      <defs>
        <radialGradient id={`${id}-halo`} cx="0.5" cy="0.5" r="0.5">
          <stop stopColor="#C084FC" stopOpacity="0.3" />
          <stop offset="1" stopColor="#C084FC" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="80" cy="60" rx="72" ry="54" fill={`url(#${id}-halo)`} />
      {children(id)}
    </svg>
  );
}

function Coin({ x, y, r = 16 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#FBBF24" stroke="#D97706" strokeWidth="2" />
      <circle cx={x} cy={y} r={r * 0.68} fill="none" stroke="#FFF3C4" strokeWidth="1.5" strokeDasharray="2 3" />
      <rect x={x - r * 0.12} y={y - r * 0.4} width={r * 0.24} height={r * 0.8} rx={r * 0.1} fill="#B45309" />
    </g>
  );
}

/** Belum ada transaksi: buku kas dengan koin. */
export function EmptyTransactions({ size = 160 }: { size?: number }) {
  return (
    <Frame size={size} label="Belum ada transaksi">
      {() => (
        <>
          <rect x="40" y="16" width="78" height="88" rx="14" fill="#fff" stroke="#E9D5FF" strokeWidth="2" />
          <rect x="52" y="32" width="36" height="6" rx="3" fill="#9333EA" />
          <rect x="52" y="48" width="54" height="5" rx="2.5" fill="#EDE9FE" />
          <rect x="52" y="60" width="44" height="5" rx="2.5" fill="#EDE9FE" />
          <rect x="52" y="72" width="50" height="5" rx="2.5" fill="#EDE9FE" />
          <Coin x={114} y={90} r={19} />
          <path d="M28 38 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3 Z" fill="#818CF8" />
        </>
      )}
    </Frame>
  );
}

/** Belum ada quest: bendera di puncak bukit. */
export function EmptyQuest({ size = 160 }: { size?: number }) {
  return (
    <Frame size={size} label="Belum ada quest">
      {() => (
        <>
          <ellipse cx="80" cy="100" rx="52" ry="9" fill="#EDE9FE" />
          <path d="M34 100 L80 38 L126 100 Z" fill="#C4B5FD" />
          <path d="M80 38 L126 100 H92 Z" fill="#A78BFA" />
          <path d="M80 38 L96 60 L88 60 Z" fill="#fff" fillOpacity="0.7" />
          <line x1="80" y1="14" x2="80" y2="40" stroke="#6B7280" strokeWidth="3" strokeLinecap="round" />
          <path d="M80 14 L104 22 L80 30 Z" fill="#F43F5E" />
          <circle cx="40" cy="34" r="3" fill="#FBBF24" />
          <circle cx="124" cy="46" r="2.5" fill="#818CF8" />
        </>
      )}
    </Frame>
  );
}

/** Akses terkunci: gembok di atas perisai. */
export function EmptyLocked({ size = 160 }: { size?: number }) {
  return (
    <Frame size={size} label="Akses terkunci">
      {() => (
        <>
          <path d="M80 10 L118 24 V58 C118 80 102 96 80 106 C58 96 42 80 42 58 V24 Z" fill="#fff" stroke="#E9D5FF" strokeWidth="2.5" />
          <path d="M80 18 L110 29 V57 C110 74 98 87 80 96 C62 87 50 74 50 57 V29 Z" fill="#F3EEFF" />
          <path d="M70 52 V46 C70 40 74 37 80 37 C86 37 90 40 90 46 V52" fill="none" stroke="#9333EA" strokeWidth="5" strokeLinecap="round" />
          <rect x="64" y="50" width="32" height="26" rx="7" fill="#9333EA" />
          <circle cx="80" cy="61" r="3.5" fill="#fff" />
          <rect x="78.5" y="62" width="3" height="8" rx="1.5" fill="#fff" />
        </>
      )}
    </Frame>
  );
}
