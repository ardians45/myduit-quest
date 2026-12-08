"use client";

import { createContext, useContext, type ReactNode } from "react";

export interface IslandTheme {
  wallLight: string;
  wallDark: string;
  [k: string]: string;
}

interface IslandContext {
  T: IslandTheme;
  crit: boolean;
  anim: boolean;
  uid: string;
}

export const IslandCtx = createContext<IslandContext | null>(null);

function useIsland() {
  const c = useContext(IslandCtx);
  if (!c) throw new Error("Bagian pulau harus berada di dalam Island");
  return {
    ...c,
    u: (n: string) => `url(#${c.uid}${n})`,
    A: (children: ReactNode) => (c.anim ? children : null),
  };
}

export function Cloud({ x, y, s = 1, fill, dur = 18, delay = 0 }: { x: number; y: number; s?: number; fill: string; dur?: number; delay?: number }) {
  const { A } = useIsland();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={0.94}>
      <g>
        <ellipse cx="0" cy="6" rx="26" ry="9" fill={fill} />
        <circle cx="-9" cy="0" r="10" fill={fill} />
        <circle cx="6" cy="-4" r="13" fill={fill} />
        <circle cx="19" cy="2" r="8" fill={fill} />
        {A(<animateTransform attributeName="transform" type="translate" values="-14 0;14 0;-14 0" dur={`${dur}s`} begin={`${delay}s`} repeatCount="indefinite" />)}
      </g>
    </g>
  );
}

export function Wall({ x, y = 0, scale = 1, width = 40 }: { x: number; y?: number; scale?: number; width?: number }) {
  const { T, u } = useIsland();
  return (
    <g transform={`translate(${x}, ${90 + y}) scale(${scale})`} filter={u("shadow")}>
      <rect width={width} height="32" rx="2" fill={u("wall")} />
      <rect width={width} height="4" fill={T.wallLight} />
      <g fill={u("wall")}>
        {Array.from({ length: Math.floor(width / 14) }).map((_, i) => (
          <rect key={i} x={2 + i * 14} y="-5" width="9" height="5" />
        ))}
      </g>
      <g stroke={T.wallDark} strokeWidth="1" opacity="0.6">
        <line x1="8" y1="11" x2="18" y2="11" />
        <line x1="22" y1="20" x2="32" y2="20" />
        <line x1="4" y1="26" x2="14" y2="26" />
      </g>
    </g>
  );
}

export function Tower({ x, y, h = 60 }: { x: number; y: number; h?: number }) {
  const { T, crit, u } = useIsland();
  return (
    <g transform={`translate(${x}, ${y})`} filter={u("shadow")}>
      <ellipse cx="13" cy={h + 4} rx="15" ry="6" fill="#3b0764" opacity="0.2" />
      <rect x="0" y="10" width="26" height={h} rx="2" fill={u("tower")} />
      <rect x="-2" y="5" width="30" height="7" rx="1" fill={T.wallDark} />
      <rect x="-2" y="5" width="30" height="2" fill={T.wallLight} />
      <path d="M-4 5 L13 -22 L30 5 Z" fill={u("roof")} />
      <path d="M-4 5 L13 -22 L13 5 Z" fill="#fff" opacity="0.2" />
      <rect x="10" y="22" width="6" height="11" rx="3" fill="#1e1b4b" />
      {!crit && <rect x="11" y="24" width="4" height="7" rx="2" fill="#fde047" opacity="0.85" filter={u("glow")} />}
    </g>
  );
}

export function Flag({ x, y, color = "#f43f5e", s = 1 }: { x: number; y: number; color?: string; s?: number }) {
  const { A } = useIsland();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <line x1="0" y1="0" x2="0" y2="26" stroke="#78350f" strokeWidth="2" strokeLinecap="round" />
      <path d="M0 1 Q 11 5, 22 1 L 0 15 Z" fill={color}>
        {A(<animate attributeName="d" values="M0 1 Q 11 5, 22 1 L 0 15 Z; M0 1 Q 11 -3, 22 1 L 0 15 Z; M0 1 Q 11 5, 22 1 L 0 15 Z" dur="1.8s" repeatCount="indefinite" />)}
      </path>
    </g>
  );
}

export function Tree({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const { crit, u } = useIsland();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} filter={u("shadow")}>
      <rect x="-2.5" y="-6" width="5" height="14" rx="2" fill="#92400e" />
      <circle cx="0" cy="-16" r="13" fill={crit ? "#4d5d3f" : "#16a34a"} />
      <circle cx="-6" cy="-12" r="9" fill={crit ? "#5a6b4a" : "#22c55e"} />
      <circle cx="6" cy="-20" r="8" fill={crit ? "#667a54" : "#4ade80"} />
    </g>
  );
}
