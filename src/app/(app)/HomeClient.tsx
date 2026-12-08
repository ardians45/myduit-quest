"use client";

import { useState } from "react";
import { CheckCircle2, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { friendlyError } from "@/lib/errors";
import { useGame } from "@/components/game/GameFeedback";
import { Button } from "@/components/ui/Button";
import { IconTile } from "@/components/ui/Misc";

export interface Mission {
  id: string;
  title: string;
  icon: string;
  xp_reward: number;
  done: boolean;
}

/** Misi hari ini: tantangan harian dengan tombol klaim (RPC claim_challenge, sama seperti halaman Tantangan). */
export function MissionList({ missions, canClaim }: { missions: Mission[]; canClaim: boolean }) {
  const { reward, toast } = useGame();
  const [done, setDone] = useState<string[]>(missions.filter((m) => m.done).map((m) => m.id));
  const [busy, setBusy] = useState<string | null>(null);

  async function claim(m: Mission) {
    setBusy(m.id);
    const { error } = await createClient().rpc("claim_challenge", { p_challenge_id: m.id });
    setBusy(null);
    if (error) return toast(friendlyError(error), "error");
    setDone((d) => [...d, m.id]);
    toast(`Misi "${m.title}" selesai!`);
    await reward(m.xp_reward);
  }

  return (
    <ul className="space-y-2.5">
      {missions.map((m) => {
        const isDone = done.includes(m.id);
        return (
          <li key={m.id} className={`flex items-center gap-3 rounded-2xl p-2.5 transition ${isDone ? "bg-mint/70" : "bg-white/70"}`}>
            <IconTile icon={m.icon} color={isDone ? "#22c55e" : "#9333ea"} size={42} />
            <div className="min-w-0 flex-1">
              <p className={`truncate text-sm font-bold ${isDone ? "text-mute line-through decoration-success/60" : "text-ink"}`}>{m.title}</p>
              <p className="flex items-center gap-1 text-[11px] font-bold text-primary">
                <Sparkles size={11} /> +{m.xp_reward} XP
              </p>
            </div>
            {isDone ? (
              <span className="flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-success shadow-sm">
                <CheckCircle2 size={14} /> Selesai
              </span>
            ) : canClaim ? (
              <Button small variant="accent" loading={busy === m.id} onClick={() => claim(m)}>
                Klaim
              </Button>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
