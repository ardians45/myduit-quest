"use client";

import { useId, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { moodOf, stageOf, type DecorKey } from "./island-utils";
import { Cloud, Flag, IslandCtx, Tower, Tree, Wall } from "./IslandParts";

interface IslandProps {
  level: number;
  /** Integritas benteng 0-100. */
  hp: number;
  decorations?: string[];
  /** Ubah angka ini (> 0) untuk menyebar koin. */
  coinKey?: number;
  className?: string;
}

export function Island({ level, hp, decorations = [], coinKey = 0, className = "" }: IslandProps) {
  const uid = useId().replace(/:/g, "");
  const reduce = !!useReducedMotion();
  const anim = !reduce;
  const stage = stageOf(level);
  const mood = moodOf(hp);
  const crit = mood === "kritis";
  const has = (k: DecorKey) => decorations.includes(k);

  const T = {
    grassTop: crit ? "#6b7a5a" : mood === "waspada" ? "#6fd08a" : "#4ade80",
    grassBottom: crit ? "#3f4d36" : mood === "waspada" ? "#2f9e5a" : "#16a34a",
    dirtTop: crit ? "#57534e" : "#a8a29e",
    dirtBottom: crit ? "#292524" : "#57534e",
    wallLight: crit ? "#d6d3d1" : "#f9fafb",
    wallDark: crit ? "#a8a29e" : "#d1d5db",
    roofLight: crit ? "#b45309" : "#fbbf24",
    roofDark: crit ? "#7c2d12" : "#d97706",
    waterLight: "#60a5fa",
    waterDark: "#2563eb",
  };
  const f = (n: string) => `${uid}${n}`;
  const u = (n: string) => `url(#${uid}${n})`;
  const A = (children: ReactNode) => (anim ? children : null);

  const gradients: [string, string, string, string, string][] = [
    ["grass", T.grassTop, T.grassBottom, "0%", "100%"],
    ["dirt", T.dirtTop, T.dirtBottom, "0%", "100%"],
    ["wall", T.wallLight, T.wallDark, "100%", "100%"],
    ["roof", T.roofLight, T.roofDark, "100%", "100%"],
    ["water", T.waterLight, T.waterDark, "0%", "100%"],
  ];

  const Defs = (
    <defs>
      {gradients.map(([n, a, b, x2, y2]) => (
        <linearGradient key={n} id={f(n)} x1="0%" y1="0%" x2={x2} y2={y2}>
          <stop offset="0%" stopColor={a} />
          <stop offset="100%" stopColor={b} />
        </linearGradient>
      ))}
      <linearGradient id={f("tower")} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor={T.wallLight} />
        <stop offset="30%" stopColor={T.wallLight} />
        <stop offset="100%" stopColor={T.wallDark} />
      </linearGradient>
      <radialGradient id={f("sun")} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#fef3c7" stopOpacity="0.95" />
        <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
      </radialGradient>
      <filter id={f("glow")} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="3" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id={f("shadow")} x="-20%" y="-20%" width="150%" height="150%">
        <feDropShadow dx="2" dy="4" stdDeviation="3" floodColor="#3b0764" floodOpacity="0.22" />
      </filter>
    </defs>
  );

  const Sky = (
    <g>
      {mood === "aman" && (
        <>
          <circle cx="248" cy="38" r="30" fill={u("sun")} />
          <circle cx="248" cy="38" r="11" fill="#fde047" opacity="0.9" />
          <Cloud x={70} y={34} fill="#ffffff" dur={20} />
          <Cloud x={205} y={20} s={0.7} fill="#ffffff" dur={24} delay={-6} />
          {[
            [52, 70],
            [262, 84],
            [150, 22],
            [100, 12],
          ].map(([x, y], i) => (
            <path key={i} d={`M${x} ${y - 5} L${x + 1.5} ${y - 1.5} L${x + 5} ${y} L${x + 1.5} ${y + 1.5} L${x} ${y + 5} L${x - 1.5} ${y + 1.5} L${x - 5} ${y} L${x - 1.5} ${y - 1.5} Z`} fill="#fbbf24" opacity="0.7">
              {A(<animate attributeName="opacity" values="0.15;0.95;0.15" dur={`${2.4 + i * 0.5}s`} repeatCount="indefinite" begin={`${i * 0.6}s`} />)}
            </path>
          ))}
        </>
      )}
      {mood === "waspada" && (
        <>
          <Cloud x={60} y={38} s={1.1} fill="#e5e7eb" dur={22} />
          <Cloud x={160} y={18} s={0.9} fill="#d1d5db" dur={26} delay={-8} />
          <Cloud x={245} y={44} s={1} fill="#e5e7eb" dur={20} delay={-3} />
        </>
      )}
      {crit && (
        <>
          <Cloud x={55} y={34} s={1.25} fill="#6b7280" dur={16} />
          <Cloud x={150} y={14} s={1.4} fill="#4b5563" dur={20} delay={-5} />
          <Cloud x={248} y={40} s={1.2} fill="#6b7280" dur={18} delay={-9} />
          {[0, 1, 2].map((i) => (
            <path key={i} d="M0 0 L-4 9 L1 9 L-3 18" transform={`translate(${96 + i * 54} 44)`} stroke="#fde047" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0">
              {A(<animate attributeName="opacity" values="0;0;1;0;0;0" dur={`${3.4 + i}s`} begin={`${i * 1.3}s`} repeatCount="indefinite" />)}
            </path>
          ))}
        </>
      )}
    </g>
  );

  const BaseSite = (
    <g>
      <path d="M50 160 Q150 200 250 160 C230 220 170 250 150 240 C130 250 70 220 50 160 Z" fill={u("dirt")} filter={u("shadow")} />
      <path d="M44 148 Q150 188 256 148 V160 Q150 200 44 160 Z" fill={T.dirtTop} />
      <path d="M44 148 Q150 188 256 148 V153 Q150 193 44 153 Z" fill={T.grassBottom} />
      <path d="M96 196 L108 214 M150 204 L152 226 M198 196 L190 214" stroke="#fff" strokeOpacity="0.18" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="150" cy="135" rx="110" ry="45" fill={u("grass")} filter={u("shadow")} />
      <ellipse cx="120" cy="125" rx="40" ry="15" fill="#fef9c3" opacity="0.18" />
      <ellipse cx="184" cy="146" rx="30" ry="10" fill="#fef9c3" opacity="0.14" />
      {stage >= 4 && (
        <path d="M70 140 Q150 175 230 140 Q215 165 150 165 Q85 165 70 140" fill={u("water")} opacity="0.85">
          {A(<animate attributeName="opacity" values="0.7;0.9;0.7" dur="4s" repeatCount="indefinite" />)}
        </path>
      )}
      {crit && (
        <g stroke="#1c1917" strokeOpacity="0.55" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M92 132 L104 140 L100 148 L114 156" />
          <path d="M206 128 L196 138 L204 146" />
          <path d="M60 156 L52 166" />
        </g>
      )}
    </g>
  );

  const House = (scale: number, lvl: number) => (
    <g transform={`translate(115, 72) scale(${scale})`} filter={u("shadow")}>
      <ellipse cx="35" cy="60" rx="35" ry="13" fill="#3b0764" opacity="0.18" />
      <rect x="10" y="18" width="50" height="42" rx="3" fill={u("wall")} />
      <rect x="10" y="18" width="12" height="42" fill={T.wallLight} opacity="0.8" />
      {lvl >= 4 && (
        <g fill={T.wallDark}>
          {[8, 20, 32, 44, 56].map((x) => (
            <rect key={x} x={x} y="13" width="9" height="5" />
          ))}
        </g>
      )}
      <path d="M0 18 L35 -8 L70 18 Z" fill={u("roof")} />
      <path d="M0 18 L35 -8 L35 18 Z" fill="#fff" opacity="0.15" />
      <path d="M25 60 L25 38 Q35 28 45 38 L45 60 Z" fill="#451a03" />
      <path d="M27 60 L27 40 Q35 32 43 40 L43 60 Z" fill="#78350f" />
      <circle cx="42" cy="48" r="1.5" fill="#fbbf24" />
      <g fill="#1e1b4b">
        <rect x="17" y="28" width="6" height="10" rx="3" />
        <rect x="47" y="28" width="6" height="10" rx="3" />
        {lvl >= 2 && <circle cx="35" cy="13" r="4" fill="#312e81" stroke="#9ca3af" strokeWidth="1.5" />}
      </g>
      {!crit && (
        <g fill="#fde047" opacity="0.85" filter={u("glow")}>
          <rect x="18" y="30" width="4" height="6" rx="2" />
          <rect x="48" y="30" width="4" height="6" rx="2" />
        </g>
      )}
      {crit && <path d="M52 20 L48 30 L54 36 L50 48" stroke="#44403c" strokeOpacity="0.6" strokeWidth="1.5" fill="none" strokeLinecap="round" />}
    </g>
  );

  const Gate = (
    <g transform="translate(125, 105)" filter={u("shadow")}>
      <path d="M0 42 V0 Q25 -22 50 0 V42 H42 V14 Q25 0 8 14 V42 Z" fill={u("wall")} />
      <path d="M8 42 V14 Q25 0 42 14 V42 Z" fill="#1c1917" />
      <g stroke="#4b5563" strokeWidth="2">
        {[13, 21, 29, 37].map((x) => (
          <line key={x} x1={x} y1="5" x2={x} y2="42" />
        ))}
        {[14, 23, 32].map((y) => (
          <line key={y} x1="8" y1={y} x2="42" y2={y} />
        ))}
      </g>
    </g>
  );

  const fencePt = (deg: number): [number, number] => {
    const a = (deg * Math.PI) / 180;
    return [150 + 94 * Math.cos(a), 138 + 34 * Math.sin(a)];
  };
  const rail = (a: number, b: number) => {
    const [x1, y1] = fencePt(a);
    const [x2, y2] = fencePt(b);
    const [xm, ym] = fencePt((a + b) / 2);
    return `M${x1} ${y1 - 4} Q ${xm} ${ym + 2} ${x2} ${y2 - 4}`;
  };
  const Fence = (
    <g>
      {[24, 34, 44, 54, 64, 116, 126, 136, 146, 156].map((deg) => {
        const [x, y] = fencePt(deg);
        return <rect key={deg} x={x - 1.8} y={y - 8} width="3.6" height="10" rx="1" fill="#fffbeb" stroke="#d6bd8a" strokeWidth="0.8" />;
      })}
      <path d={rail(24, 64)} stroke="#d6bd8a" strokeWidth="1.6" fill="none" />
      <path d={rail(116, 156)} stroke="#d6bd8a" strokeWidth="1.6" fill="none" />
    </g>
  );

  const flowerList: [number, number, string][] = [
    [-8, 0, "#f472b6"],
    [0, -3, "#a78bfa"],
    [8, 1, "#fb923c"],
    [-2, 4, "#fcd34d"],
  ];

  const Decor = (
    <g>
      {has("tree") && (
        <g transform="translate(60 118)" filter={u("shadow")}>
          <rect x="-2" y="-4" width="4" height="12" fill="#78350f" />
          <path d="M0 -34 L12 -12 H-12 Z" fill="#15803d" />
          <path d="M0 -24 L15 0 H-15 Z" fill="#16a34a" />
        </g>
      )}
      {has("windmill") && (
        <g transform="translate(242 120)" filter={u("shadow")}>
          <path d="M-8 8 L-5 -18 H5 L8 8 Z" fill="#fef3c7" stroke="#d6bd8a" strokeWidth="1" />
          <path d="M-7 -18 L0 -26 L7 -18 Z" fill="#f43f5e" />
          <g transform="translate(0 -18)">
            <g>
              {[0, 90, 180, 270].map((r) => (
                <rect key={r} x="-1.5" y="-17" width="3" height="17" rx="1" fill="#fff" stroke="#c4b5fd" strokeWidth="0.8" transform={`rotate(${r})`} />
              ))}
              {A(<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="7s" repeatCount="indefinite" />)}
            </g>
            <circle r="2.4" fill="#9333ea" />
          </g>
        </g>
      )}
      {has("pond") && (
        <g transform="translate(84 152)">
          <ellipse cx="0" cy="2" rx="22" ry="8" fill="#a8a29e" />
          <ellipse cx="0" cy="0" rx="20" ry="6.5" fill={u("water")} />
          <path d="M-8 -1 Q-4 -3 0 -1" stroke="#fff" strokeOpacity="0.6" fill="none" strokeWidth="1.2" />
          <ellipse cx="9" cy="1" rx="3" ry="1.4" fill="#4ade80" />
        </g>
      )}
      {has("chest") && (
        <g transform="translate(214 152)" filter={u("shadow")}>
          <rect x="-11" y="-6" width="22" height="13" rx="2" fill="#a16207" />
          <path d="M-11 -6 Q0 -17 11 -6 Z" fill="#ca8a04" />
          <rect x="-11" y="-1" width="22" height="2.4" fill="#fde047" />
          <rect x="-2.5" y="-3" width="5" height="6" rx="1" fill="#fde047" stroke="#92400e" strokeWidth="0.6" />
          <circle cx="6" cy="-10" r="1.6" fill="#fef08a">{A(<animate attributeName="opacity" values="0;1;0" dur="2.2s" repeatCount="indefinite" />)}</circle>
        </g>
      )}
      {has("lantern") && (
        <g transform="translate(116 158)">
          <rect x="-1" y="-14" width="2" height="22" fill="#57534e" />
          <rect x="-5" y="-22" width="10" height="9" rx="2" fill="#fde68a" stroke="#57534e" strokeWidth="1.2" filter={u("glow")}>
            {A(<animate attributeName="opacity" values="0.75;1;0.75" dur="1.6s" repeatCount="indefinite" />)}
          </rect>
          <path d="M-6 -22 L0 -27 L6 -22 Z" fill="#57534e" />
        </g>
      )}
      {has("flag") && <Flag x={70} y={132} color="#f43f5e" />}
      {has("banner") && (
        <g transform="translate(182 146)">
          <line x1="0" y1="0" x2="0" y2="24" stroke="#92400e" strokeWidth="2" />
          <path d="M-9 0 H9 V19 L0 14 L-9 19 Z" fill="#9333ea" />
          <path d="M-9 0 H9 V3 Z" fill="#fbbf24" />
          <circle cx="0" cy="8" r="3" fill="#fbbf24" />
        </g>
      )}
      {has("fountain") && (
        <g transform="translate(150 168)" filter={u("shadow")}>
          <ellipse cx="0" cy="3" rx="17" ry="6" fill="#94a3b8" />
          <ellipse cx="0" cy="1" rx="14" ry="4.5" fill={u("water")} />
          <path d="M-3 0 L-2 -9 H2 L3 0 Z" fill="#cbd5e1" />
          <path d="M-3 -9 Q0 -18 3 -9" stroke="#93c5fd" strokeWidth="2" fill="none">
            {A(<animate attributeName="d" values="M-3 -9 Q0 -18 3 -9;M-3 -9 Q0 -22 3 -9;M-3 -9 Q0 -18 3 -9" dur="0.9s" repeatCount="indefinite" />)}
          </path>
        </g>
      )}
      {has("flowers") && (
        <g transform="translate(240 146)">
          <ellipse cx="0" cy="5" rx="15" ry="5" fill="#15803d" opacity="0.5" />
          {flowerList.map(([x, y, c], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <line x1="0" y1="0" x2="0" y2="6" stroke="#22c55e" strokeWidth="1.4" />
              <circle r="3" fill={c} />
              <circle r="1" fill="#fff" />
            </g>
          ))}
        </g>
      )}
      {has("crystal") && (
        <g transform="translate(112 142)" filter={u("glow")}>
          <path d="M0 -16 L7 -4 L0 8 L-7 -4 Z" fill="#c084fc" />
          <path d="M0 -16 L7 -4 L0 -4 Z" fill="#e9d5ff" />
          <path d="M0 8 L-7 -4 L0 -4 Z" fill="#9333ea" />
        </g>
      )}
    </g>
  );

  const Coins = (
    <g>
      {anim &&
        coinKey > 0 &&
        [0, 1, 2, 3, 4, 5].map((i) => (
          <motion.g
            key={`${coinKey}-${i}`}
            initial={{ x: 150 + (i - 2.5) * 14, y: 110, opacity: 0, scale: 0.6 }}
            animate={{ x: 150 + (i - 2.5) * 30, y: [110, 40 - (i % 3) * 14, 90], opacity: [0, 1, 1, 0], scale: [0.6, 1.1, 1] }}
            transition={{ duration: 1.5, delay: i * 0.08, ease: "easeOut" }}
          >
            <circle r="7" fill="#fbbf24" stroke="#d97706" strokeWidth="1.5" />
            <rect x="-1.2" y="-3.5" width="2.4" height="7" rx="1" fill="#b45309" />
          </motion.g>
        ))}
    </g>
  );

  return (
    <div className={`relative flex h-full w-full items-center justify-center overflow-visible ${className}`}>
      <motion.svg
        viewBox="0 0 300 260"
        className="h-full w-full"
        style={{ overflow: "visible" }}
        role="img"
        aria-label={`Pulau benteng level ${level}, kondisi ${mood}`}
        animate={anim ? { y: [0, -9, 0] } : undefined}
        transition={anim ? { duration: 6, repeat: Infinity, ease: "easeInOut" } : undefined}
      >
        <IslandCtx.Provider value={{ T, crit, anim, uid }}>
        {Defs}
        {Sky}
        {BaseSite}
        {stage >= 4 && <Tower x={75} y={42} h={55} />}
        {stage >= 4 && <Tower x={200} y={42} h={55} />}
        {stage >= 4 && <Wall x={100} y={-10} scale={0.9} width={100} />}
        {stage === 3 && (
          <>
            <Wall x={84} y={4} scale={0.7} width={50} />
            <Wall x={166} y={4} scale={0.7} width={50} />
            <Tower x={137} y={54} h={78} />
          </>
        )}
        {stage <= 2 && House(1, stage)}
        {stage >= 4 && House(stage === 5 ? 1.05 : 1, stage === 5 ? 5 : 4)}
        {stage >= 4 && <Wall x={55} width={70} />}
        {stage >= 4 && <Wall x={175} width={70} />}
        {stage >= 4 && Gate}
        {stage === 5 && <Tower x={50} y={82} h={45} />}
        {stage === 5 && <Tower x={225} y={82} h={45} />}
        {stage >= 2 && Fence}
        {stage >= 2 && stage <= 3 && <Tree x={216} y={118} />}
        {stage === 3 && <Tree x={78} y={122} s={0.8} />}
        {Decor}
        {stage === 5 && <Flag x={150} y={34} color="#9333ea" s={1.1} />}
        {stage === 5 && <Flag x={63} y={34} color="#f43f5e" s={0.8} />}
        {stage === 5 && <Flag x={238} y={34} color="#f43f5e" s={0.8} />}
        {stage === 4 && <Flag x={150} y={34} color="#f43f5e" s={0.9} />}
        {stage === 3 && <Flag x={150} y={6} color="#f43f5e" s={0.9} />}
        {crit && (
          <g transform="translate(150 6)">
            <path d="M0 0 L14 5 V18 C14 27 8 33 0 37 C-8 33 -14 27 -14 18 V5 Z" fill="#fee2e2" stroke="#ef4444" strokeWidth="2.5">
              {A(<animate attributeName="fill" values="#fee2e2;#f87171;#fee2e2" dur="1s" repeatCount="indefinite" />)}
            </path>
            <path d="M0 10 V22 M0 27 V28" stroke="#b91c1c" strokeWidth="3" strokeLinecap="round" />
          </g>
        )}
        {Coins}
        </IslandCtx.Provider>
      </motion.svg>
    </div>
  );
}
