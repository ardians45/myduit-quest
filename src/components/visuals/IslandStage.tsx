"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Island } from "./Island";
import { moodOf, stageOf } from "./island-utils";
import { useGame } from "@/components/game/GameFeedback";

export interface IslandQuest {
  id: string;
  name: string;
  /** Sisa HP monster 0-100 (100 = belum tersentuh). */
  hp: number;
}

export interface IslandInfo {
  /** Judul popover, mis. "Lv 3 · Saver" atau "Guild Hall". */
  heading: string;
  /** Baris kedua popover, mis. "120 XP lagi ke Lv 4". */
  detail: string;
}

const MOOD_TEXT = {
  aman: { text: "Pertahanan stabil!", cls: "border-white bg-white/90 text-ink-2" },
  waspada: { text: "Waspada! Kurangi jajan", cls: "border-amber-200 bg-amber-50 text-amber-700" },
  kritis: { text: "Kritis! Benteng goyah", cls: "border-red-200 bg-red-50 text-red-700" },
} as const;

const MONSTER_COLORS: [string, string][] = [
  ["#c084fc", "#7e22ce"],
  ["#fb7185", "#be123c"],
  ["#60a5fa", "#1d4ed8"],
];

/** Monster kecil dari quest tabungan: makin kecil HP-nya, makin dekat kalah. */
function Monster({ colors, hp, size = 58 }: { colors: [string, string]; hp: number; size?: number }) {
  const id = useId().replace(/:/g, "");
  const scared = hp < 35;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor={colors[0]} />
          <stop offset="1" stopColor={colors[1]} />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="58" rx="16" ry="3.5" fill="#3b0764" opacity="0.15" />
      <path d="M14 26 L10 10 L24 20 Z" fill="#fde68a" stroke="#f59e0b" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M50 26 L54 10 L40 20 Z" fill="#fde68a" stroke="#f59e0b" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M8 46 C8 28 18 18 32 18 C46 18 56 28 56 46 C56 54 48 56 32 56 C16 56 8 54 8 46 Z" fill={`url(#${id}b)`} stroke="#fff" strokeWidth="2" />
      <ellipse cx="22" cy="28" rx="6" ry="3.5" fill="#fff" opacity="0.28" />
      <circle cx="23" cy="38" r="6" fill="#fff" />
      <circle cx="41" cy="38" r="6" fill="#fff" />
      <circle cx={scared ? 23 : 24.5} cy="39" r="3" fill="#1e1b4b" />
      <circle cx={scared ? 41 : 42.5} cy="39" r="3" fill="#1e1b4b" />
      {scared ? <path d="M26 50 Q32 46 38 50" stroke="#1e1b4b" strokeWidth="2.2" fill="none" strokeLinecap="round" /> : <path d="M25 48 L28 52 L32 48 L36 52 L39 48" stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
}

const SLOTS = ["left-[2%] top-[18%]", "right-[0%] top-[30%]", "left-[8%] bottom-[14%]"];

export function IslandStage({
  level,
  hp,
  decorations,
  quests = [],
  info,
  className = "",
}: {
  level: number;
  hp: number;
  decorations: string[];
  quests?: IslandQuest[];
  info: IslandInfo;
  className?: string;
}) {
  const { rewardAt } = useGame();
  const [coinKey, setCoinKey] = useState(0);
  const [pop, setPop] = useState(false);
  const mood = moodOf(hp);
  const stage = stageOf(level);

  useEffect(() => {
    if (rewardAt && Date.now() - rewardAt < 8000) {
      const t = setTimeout(() => setCoinKey(rewardAt), 0);
      return () => clearTimeout(t);
    }
  }, [rewardAt]);

  useEffect(() => {
    if (!pop) return;
    const t = setTimeout(() => setPop(false), 4500);
    return () => clearTimeout(t);
  }, [pop]);

  const m = MOOD_TEXT[mood];
  // Area tap bangunan: tinggi menyesuaikan tahap.
  const hit = stage >= 4 ? "left-[20%] top-[14%] h-[44%] w-[60%]" : stage === 3 ? "left-[38%] top-[8%] h-[48%] w-[24%]" : "left-[34%] top-[20%] h-[34%] w-[32%]";

  return (
    <div className={`relative mx-auto aspect-[300/250] w-full max-w-[380px] ${className}`}>
      <Island level={level} hp={hp} decorations={decorations} coinKey={coinKey} className="scale-110" />

      <button type="button" onClick={() => setPop((v) => !v)} aria-label={`Info level ${level}`} aria-expanded={pop} className={`absolute z-10 rounded-3xl ${hit}`} />

      <AnimatePresence>
        {pop && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6 }}
            className="absolute left-1/2 top-[2%] z-30 -translate-x-1/2 rounded-2xl border border-white bg-white px-4 py-2.5 text-center shadow-[0_14px_30px_-12px_rgba(147,51,234,0.45)]"
            role="status"
          >
            <p className="font-display text-sm font-black text-ink">
              {info.heading}
            </p>
            <p className="text-[11px] font-semibold text-mute">{info.detail}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className={`absolute right-0 top-0 z-20 whitespace-nowrap rounded-2xl rounded-br-sm border px-3 py-1.5 text-[11px] font-bold shadow-lg shadow-primary/10 ${m.cls} ${mood === "kritis" ? "animate-pulse" : ""}`}>{m.text}</div>

      {quests.slice(0, 3).map((q, i) => {
        const c = MONSTER_COLORS[i % MONSTER_COLORS.length];
        return (
          <Link
            key={q.id}
            href="/goals"
            aria-label={`Quest ${q.name}, sisa HP monster ${Math.round(q.hp)} persen`}
            className={`absolute z-20 flex w-[70px] flex-col items-center ${SLOTS[i]} ${i % 2 ? "animate-float-delayed" : "animate-float"} transition-transform hover:scale-110`}
          >
            <Monster colors={c} hp={q.hp} />
            <span className="-mt-1 h-1.5 w-12 overflow-hidden rounded-full bg-white/90 shadow ring-1 ring-white">
              <span className="block h-full rounded-full bg-gradient-to-r from-rose-400 to-rose-600" style={{ width: `${Math.max(4, q.hp)}%` }} />
            </span>
            <span className="mt-0.5 max-w-[78px] truncate rounded-full bg-white/90 px-1.5 text-[9px] font-bold text-ink-2 shadow-sm">{q.name}</span>
          </Link>
        );
      })}
    </div>
  );
}
