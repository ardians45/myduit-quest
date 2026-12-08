/** Tahap bangunan sesuai level: 1 rumah, 2 +pagar & pohon, 3 menara batu, 4 kastil kecil, 5 kastil besar. */
export function stageOf(level: number): 1 | 2 | 3 | 4 | 5 {
  if (level >= 10) return 5;
  if (level >= 7) return 4;
  if (level >= 5) return 3;
  if (level >= 3) return 2;
  return 1;
}

export type Mood = "aman" | "waspada" | "kritis";
export const moodOf = (hp: number): Mood => (hp > 70 ? "aman" : hp > 40 ? "waspada" : "kritis");

export const DECOR_KEYS = ["tree", "pond", "windmill", "chest", "lantern", "flag", "banner", "fountain", "flowers", "crystal"] as const;
export type DecorKey = (typeof DECOR_KEYS)[number];

/** Satu achievement = satu dekorasi. Kode yang tak dikenal diberi dekorasi yang belum terpakai. */
const ACH_DECOR: Record<string, DecorKey> = {
  first_step: "lantern",
  tx_25: "tree",
  tx_100: "windmill",
  streak_7: "flag",
  streak_30: "crystal",
  budget_guard: "pond",
  boss_slayer: "chest",
  collector: "flowers",
  level_5: "banner",
  challenger: "fountain",
};

export function decorFromAchievements(codes: string[]): DecorKey[] {
  const out: DecorKey[] = [];
  let extra = 0;
  for (const c of codes) {
    const d = ACH_DECOR[c];
    if (d && !out.includes(d)) out.push(d);
    else extra++;
  }
  while (extra-- > 0) {
    const free = DECOR_KEYS.find((k) => !out.includes(k));
    if (free) out.push(free);
  }
  return out;
}

