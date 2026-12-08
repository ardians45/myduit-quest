import Link from "next/link";
import { ArrowRight, Check, ChevronRight, Crown, Flag, Lightbulb, Sparkles, Swords, Users } from "lucide-react";
import { can, requirePermission } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { describeActivity } from "@/lib/activity";
import { currentMonth, fmtDate, fmtDateTime, levelProgress, levelTitle, monthLabel, num, rupiah, todayWIB } from "@/lib/format";
import { Card } from "@/components/ui/Card";
import { HpBar } from "@/components/ui/HPBar";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { LinkButton } from "@/components/ui/Button";
import { EmptyState, IconTile, SectionTitle, StatTile } from "@/components/ui/Misc";
import { AchievementBadge, Avatar, BossSigil, StreakFlame, XpBar } from "@/components/art";
import { IslandStage } from "@/components/visuals/IslandStage";
import { DECOR_KEYS, decorFromAchievements, moodOf } from "@/components/visuals/island-utils";
import { MissionList, type Mission } from "./HomeClient";
import type { Achievement, ActivityLog, BudgetStatus, Category, GoalProgress, Transaction, WalletBalance } from "@/lib/types";

export const metadata = { title: "Beranda | Myduit Gweh" };

const TIPS = [
  "Catat pengeluaran di hari yang sama. Ingatan soal jajan receh itu cepat hilang.",
  "Pisahkan dompet tabungan dari dompet harian supaya godaannya berkurang.",
  "Anggaran per kategori lebih jujur daripada satu angka besar untuk sebulan.",
  "Kopi susu tiap hari itu kecil, tapi dikali 30 hari jadi lumayan banget.",
  "Selesaikan tantangan harian lebih dulu, XP-nya jalan sambil kebiasaan terbentuk.",
  "Boleh self-reward, asal sudah masuk anggaran dan besok tetap bisa makan.",
  "Streak itu soal konsisten, bukan soal nominal. Satu catatan kecil sudah cukup.",
  "Tanggal tua? Cek benteng. Kalau integritasnya turun, tahan checkout dulu.",
  "Tentukan target quest tabungan yang jelas, lalu setor rutin walau sedikit.",
  "Review statistik tiap akhir pekan. Pola boros biasanya kelihatan di situ.",
];

function addDays(d: string, n: number) {
  const t = new Date(d + "T12:00:00Z");
  t.setUTCDate(t.getUTCDate() + n);
  return t.toISOString().slice(0, 10);
}
const dayShort = new Intl.DateTimeFormat("id-ID", { weekday: "short", timeZone: "UTC" });
const dow = (d: string) => dayShort.format(new Date(d + "T12:00:00Z")).slice(0, 3);

export default async function DashboardPage() {
  const session = await requirePermission("dashboard.view");
  const { profile } = session;
  const supabase = await createClient();
  const month = currentMonth();
  const lp = levelProgress(profile.xp);
  const isPlayer = can(session, "wallets.view");
  const isGuild = can(session, "reports.view_all");

  return (
    <div>
      {/* Header: chip level + XP bar + streak */}
      <header className="mb-2 flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-mute">Halo, {profile.display_name}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-white/30 bg-primary px-2 py-0.5 text-[10px] font-extrabold text-white shadow-lg shadow-primary/30">LVL {lp.level}</span>
            <span className="text-xs font-extrabold uppercase tracking-wider text-gray-600">{levelTitle(lp.level)}</span>
            <span className="flex items-center gap-1 rounded-full border border-orange-200 bg-orange-50 py-0.5 pl-1.5 pr-2.5 text-[11px] font-extrabold text-orange-600">
              <StreakFlame size={15} lit={profile.streak > 0} /> {profile.streak} hari
            </span>
          </div>
          <div className="mt-2.5 flex w-full max-w-[280px] items-center gap-3">
            <XpBar pct={lp.pct} height={12} className="flex-1" />
            <span className="num whitespace-nowrap text-[11px] font-extrabold text-primary">{num(profile.xp)} XP</span>
          </div>
        </div>
        <Link href="/profile" aria-label="Buka profil" className="rotate-3 overflow-hidden rounded-2xl border-2 border-white shadow-xl transition hover:rotate-0">
          <Avatar name={profile.avatar} size={54} />
        </Link>
      </header>

      {isPlayer ? (
        <PlayerBoard
          userId={profile.id}
          month={month}
          supabase={supabase}
          level={lp.level}
          islandInfo={{ heading: `Lv ${lp.level} · ${levelTitle(lp.level)}`, detail: `${num(lp.toNext)} XP lagi ke Lv ${lp.level + 1}` }}
          canCreate={can(session, "transactions.create")}
          canClaim={can(session, "challenges.claim")}
        />
      ) : (
        <GuildHall />
      )}
      {isGuild && <GuildBoard supabase={supabase} month={month} showLogs={can(session, "logs.view")} />}
      {!isPlayer && !isGuild && <EmptyState art="locked" title="Beranda masih kosong" text="Role-mu belum punya akses ke fitur lain. Hubungi Game Master." />}
    </div>
  );
}

type SB = Awaited<ReturnType<typeof createClient>>;

function MoreLink({ href, children }: { href: string; children: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-0.5 text-xs font-bold text-primary hover:underline">
      {children} <ChevronRight size={14} />
    </Link>
  );
}

function CardTitle({ children, icon, action }: { children: string; icon?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-2">
      <h3 className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.12em] text-gray-400">
        {icon}
        {children}
      </h3>
      {action}
    </div>
  );
}

async function PlayerBoard({
  userId,
  month,
  supabase,
  level,
  islandInfo,
  canCreate,
  canClaim,
}: {
  userId: string;
  month: string;
  supabase: SB;
  level: number;
  islandInfo: { heading: string; detail: string };
  canCreate: boolean;
  canClaim: boolean;
}) {
  const today = todayWIB();
  const d0 = addDays(today, -6);
  const [wallets, flow, budgets, cats, goals, recent, challenges, claims, tx7, monthExp, ach, mine] = await Promise.all([
    supabase.from("wallet_balances").select("*").eq("user_id", userId),
    supabase.from("monthly_cashflow").select("income, expense").eq("user_id", userId).eq("month", month + "-01").maybeSingle(),
    supabase.from("budget_status").select("*").eq("user_id", userId).eq("month", month + "-01"),
    supabase.from("categories").select("id, name, icon, color"),
    supabase.from("goal_progress").select("*").eq("user_id", userId).eq("status", "active").order("created_at"),
    supabase.from("transactions").select("*, categories(name, icon, color), wallets(name, icon)").eq("user_id", userId).order("occurred_on", { ascending: false }).order("created_at", { ascending: false }).limit(5),
    canClaim ? supabase.from("challenges").select("id, title, icon, xp_reward").eq("is_active", true).order("created_at", { ascending: false }).limit(4) : Promise.resolve({ data: [] as { id: string; title: string; icon: string; xp_reward: number }[] }),
    canClaim ? supabase.from("challenge_claims").select("challenge_id").eq("user_id", userId).eq("claim_date", today) : Promise.resolve({ data: [] as { challenge_id: string }[] }),
    supabase.from("transactions").select("occurred_on, kind, amount").eq("user_id", userId).gte("occurred_on", d0),
    supabase.from("transactions").select("category_id, amount").eq("user_id", userId).eq("kind", "expense").gte("occurred_on", month + "-01"),
    supabase.from("achievements").select("*").eq("is_active", true).order("threshold"),
    supabase.from("user_achievements").select("achievement_id, unlocked_at").eq("user_id", userId),
  ]);

  const w = (wallets.data ?? []) as WalletBalance[];
  const total = w.reduce((s, x) => s + Number(x.balance), 0);
  const income = Number(flow.data?.income ?? 0);
  const expense = Number(flow.data?.expense ?? 0);
  const catMap = new Map(((cats.data ?? []) as Pick<Category, "id" | "name" | "icon" | "color">[]).map((c) => [c.id, c]));
  const b = (budgets.data ?? []) as BudgetStatus[];
  const g = (goals.data ?? []) as GoalProgress[];
  const tx = (recent.data ?? []) as Transaction[];

  // Integritas benteng = sisa / limit dari total anggaran bulan ini; 100% bila belum ada anggaran.
  const limit = b.reduce((s, x) => s + Number(x.limit_amount), 0);
  const spent = b.reduce((s, x) => s + Number(x.spent), 0);
  const hp = limit > 0 ? Math.max(0, Math.min(100, Math.round(((limit - spent) / limit) * 100))) : 100;
  const mood = moodOf(hp);

  // Misi hari ini
  const claimed = new Set((claims.data ?? []).map((c) => c.challenge_id));
  const missions: Mission[] = (challenges.data ?? []).map((c) => ({ ...c, done: claimed.has(c.id) }));

  // Kalender streak + grafik 7 hari
  const days = Array.from({ length: 7 }, (_, i) => addDays(d0, i));
  const rows7 = (tx7.data ?? []) as { occurred_on: string; kind: string; amount: number }[];
  const logged = new Set(rows7.map((r) => r.occurred_on));
  const spend7 = days.map((d) => rows7.filter((r) => r.occurred_on === d && r.kind === "expense").reduce((s, r) => s + Number(r.amount), 0));
  const max7 = Math.max(...spend7, 1);
  const total7 = spend7.reduce((s, x) => s + x, 0);

  // Top 3 kategori bulan ini
  const byCat = new Map<string, number>();
  ((monthExp.data ?? []) as { category_id: string | null; amount: number }[]).forEach((r) => {
    if (r.category_id) byCat.set(r.category_id, (byCat.get(r.category_id) ?? 0) + Number(r.amount));
  });
  const top = [...byCat.entries()].sort((a, c) => c[1] - a[1]).slice(0, 3);
  const topMax = top[0]?.[1] ?? 1;

  // Achievement + dekorasi pulau
  const achList = (ach.data ?? []) as Achievement[];
  const unlocked = new Map((mine.data ?? []).map((u) => [u.achievement_id as string, u.unlocked_at as string]));
  const decor = decorFromAchievements(achList.filter((a) => unlocked.has(a.id)).map((a) => a.code));

  const tip = TIPS[Math.floor(new Date(today + "T00:00:00Z").getTime() / 86400000) % TIPS.length];
  const badge = mood === "aman" ? "AMAN" : mood === "waspada" ? "WASPADA" : "KRITIS";
  const badgeCls = mood === "aman" ? "border-green-200 bg-green-100 text-green-700" : mood === "waspada" ? "border-amber-200 bg-amber-100 text-amber-700" : "animate-pulse border-red-200 bg-red-100 text-red-700";

  return (
    <>
      <div className="grid gap-x-8 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-6">
          <IslandStage level={level} hp={hp} decorations={decor} info={islandInfo} quests={g.map((x) => ({ id: x.id, name: x.name, hp: 100 - (Number(x.saved) / Number(x.target_amount)) * 100 }))} className="mt-2" />
        </div>

        <div className="space-y-3 lg:col-span-6 lg:pt-4">
          {/* Integritas benteng */}
          <Card hero className={`!p-5 ${mood === "aman" ? "card-mint" : mood === "waspada" ? "card-peach" : "!bg-red-50"}`}>
            <div className="absolute right-4 top-4">
              <span className={`rounded-lg border px-2 py-1 text-[10px] font-extrabold ${badgeCls}`}>{badge}</span>
            </div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-gray-400">Integritas Benteng</p>
            <div className="mt-1 flex items-end gap-2">
              <span className={`font-display text-5xl font-black leading-none ${hp > 50 ? "text-ink" : "text-red-600"}`}>
                <AnimatedNumber value={hp} suffix="%" />
              </span>
              <span className="mb-1 text-sm font-bold text-gray-400">/ 100%</span>
            </div>
            <HpBar pct={hp} className="mt-3 !h-4" />
            <div className="mt-3 flex items-center justify-between border-t border-black/5 pt-3 text-xs">
              <span className="text-mute">{limit > 0 ? `Sisa anggaran bulan ini` : "Belum ada anggaran"}</span>
              <span className="num font-extrabold text-ink">{limit > 0 ? rupiah(Math.max(0, limit - spent)) : "Atur di Benteng"}</span>
            </div>
            <div className="mt-2 flex items-center justify-between text-xs">
              <span className="text-[10px] font-bold uppercase tracking-wide text-gray-400">Total saldo</span>
              <span className="num font-extrabold text-gray-600">{rupiah(total)}</span>
            </div>
          </Card>

          {canCreate && (
            <LinkButton href="/transactions?new=1" className="w-full !py-4 !text-base">
              Catat Transaksi <span className="rounded-full bg-white/20 px-2 py-0.5 text-[11px]">+10 XP</span> <ArrowRight size={18} />
            </LinkButton>
          )}

          <div className="grid grid-cols-2 gap-3">
            <StatTile label={`Masuk · ${monthLabel(month).split(" ")[0]}`} tone="in">
              {rupiah(income)}
            </StatTile>
            <StatTile label={`Keluar · ${monthLabel(month).split(" ")[0]}`} tone="out">
              {rupiah(expense)}
            </StatTile>
          </div>
        </div>
      </div>

      {/* Dompet */}
      <SectionTitle action={<MoreLink href="/wallets">Kelola</MoreLink>}>Dompetku</SectionTitle>
      {w.length === 0 ? (
        <EmptyState icon="wallet" title="Belum ada dompet" text="Tambah dompet pertamamu untuk mulai mencatat." />
      ) : (
        <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-3 lg:mx-0 lg:px-0">
          {w.map((x) => (
            <div key={x.id} className="card min-w-[158px] shrink-0 !rounded-[24px]" style={{ background: `linear-gradient(150deg, #fff, ${x.color}22)` }}>
              <IconTile icon={x.icon} color={x.color} size={38} />
              <p className="mt-2.5 truncate text-xs font-bold text-mute">{x.name}</p>
              <p className={`num truncate font-display text-lg font-extrabold ${Number(x.balance) < 0 ? "text-danger" : "text-ink"}`}>{rupiah(x.balance)}</p>
            </div>
          ))}
        </div>
      )}

      <div className="grid gap-x-3 gap-y-3 lg:grid-cols-2">
        {/* Misi hari ini */}
        {canClaim && (
          <Card tint="lav" className="lg:col-span-2">
            <CardTitle icon={<Flag size={13} />} action={<MoreLink href="/challenges">Semua</MoreLink>}>Misi hari ini</CardTitle>
            {missions.length === 0 ? <p className="py-3 text-center text-sm text-mute">Belum ada misi aktif dari Mentor.</p> : <MissionList missions={missions} canClaim={canClaim} />}
          </Card>
        )}

        {/* Kalender streak */}
        <Card tint="peach">
          <CardTitle icon={<StreakFlame size={14} lit />}>Streak 7 hari</CardTitle>
          <div className="grid grid-cols-7 gap-1.5">
            {days.map((d) => {
              const on = logged.has(d);
              const isToday = d === today;
              return (
                <div key={d} className="flex flex-col items-center gap-1.5">
                  <span className={`text-[10px] font-bold uppercase ${isToday ? "text-primary" : "text-gray-400"}`}>{dow(d)}</span>
                  <span
                    className={`grid h-9 w-9 place-items-center rounded-full text-[11px] font-bold ${on ? "bg-gradient-to-br from-orange-400 to-rose-500 text-white shadow-md shadow-orange-300/50" : "bg-white text-gray-300 shadow-inner"} ${isToday ? "ring-2 ring-primary ring-offset-2 ring-offset-white" : ""}`}
                    aria-label={`${d}${on ? ", ada catatan" : ", belum ada catatan"}`}
                  >
                    {on ? <Check size={16} strokeWidth={3} /> : d.slice(8)}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-center text-xs font-semibold text-mute">{logged.size} dari 7 hari ada catatan</p>
        </Card>

        {/* Grafik mini 7 hari */}
        <Card tint="sky">
          <CardTitle action={<span className="num text-xs font-extrabold text-ink">{rupiah(total7)}</span>}>Pengeluaran 7 hari</CardTitle>
          <div className="flex h-28 items-end gap-2" role="img" aria-label="Grafik batang pengeluaran 7 hari terakhir">
            {spend7.map((v, i) => (
              <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                <div className={`w-full rounded-t-xl ${v === max7 && v > 0 ? "bg-gradient-to-t from-primary to-purple-400" : "bg-gradient-to-t from-indigo-300 to-indigo-200"}`} style={{ height: `${Math.max(v > 0 ? 8 : 3, (v / max7) * 100)}%`, opacity: v > 0 ? 1 : 0.45 }} title={`${days[i]}: ${rupiah(v)}`} />
                <span className="text-[10px] font-bold uppercase text-gray-400">{dow(days[i])}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Top kategori */}
        <Card>
          <CardTitle action={<MoreLink href="/reports">Statistik</MoreLink>}>Top kategori bulan ini</CardTitle>
          {top.length === 0 ? (
            <p className="py-4 text-center text-sm text-mute">Belum ada pengeluaran bulan ini.</p>
          ) : (
            <ul className="space-y-3">
              {top.map(([id, v], i) => {
                const c = catMap.get(id);
                return (
                  <li key={id} className="flex items-center gap-3">
                    <span className="w-4 text-center font-display text-sm font-black text-gray-300">{i + 1}</span>
                    <IconTile icon={c?.icon} color={c?.color ?? "#9333ea"} size={38} />
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex items-center justify-between gap-2 text-sm">
                        <span className="truncate font-bold text-ink">{c?.name ?? "Kategori"}</span>
                        <span className="num shrink-0 text-xs font-extrabold text-ink-2">{rupiah(v)}</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                        <div className="h-full rounded-full" style={{ width: `${(v / topMax) * 100}%`, background: c?.color ?? "#9333ea" }} />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        {/* Quest aktif */}
        <Card>
          <CardTitle icon={<Swords size={13} />} action={<MoreLink href="/goals">Semua</MoreLink>}>Quest aktif</CardTitle>
          {g.length === 0 ? (
            <div className="py-2 text-center">
              <p className="text-sm font-semibold text-mute">Belum ada monster. Buat quest tabungan, lalu serang dengan setoran.</p>
            </div>
          ) : (
            <ul className="space-y-3">
              {g.slice(0, 3).map((x) => {
                const pct = (Number(x.saved) / Number(x.target_amount)) * 100;
                return (
                  <li key={x.id} className="flex items-center gap-3">
                    <BossSigil pct={100 - pct} size={52} />
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex items-center justify-between gap-2 text-sm">
                        <span className="truncate font-bold text-ink">{x.name}</span>
                        <span className="num shrink-0 text-xs font-extrabold text-mute">{Math.round(pct)}%</span>
                      </div>
                      <HpBar pct={100 - pct} tone="boss" />
                      <p className="num mt-1 text-[11px] text-mute">
                        {rupiah(x.saved)} / {rupiah(x.target_amount)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      {/* Rak achievement */}
      <SectionTitle action={<MoreLink href="/profile">Semua</MoreLink>}>Rak achievement · {unlocked.size}/{achList.length}</SectionTitle>
      <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-2 lg:mx-0 lg:px-0">
        {achList.map((a) => {
          const at = unlocked.has(a.id);
          return (
            <div key={a.id} className={`card flex w-[104px] shrink-0 flex-col items-center !rounded-[24px] !p-3 text-center ${at ? "card-peach" : "opacity-80"}`} title={a.description ?? a.name}>
              <AchievementBadge icon={a.icon} locked={!at} size={52} />
              <p className="mt-2 line-clamp-2 text-[11px] font-extrabold leading-tight text-ink">{a.name}</p>
              <p className={`mt-0.5 text-[10px] font-bold ${at ? "text-success" : "text-gray-400"}`}>{at ? "Terbuka" : `+${a.xp_reward} XP`}</p>
            </div>
          );
        })}
      </div>

      {/* Transaksi terbaru */}
      <SectionTitle action={<MoreLink href="/transactions">Lihat semua</MoreLink>}>Transaksi terbaru</SectionTitle>
      {tx.length === 0 ? (
        <EmptyState art="transactions" title="Belum ada catatan" text="Catat transaksi pertamamu dan dapatkan achievement Langkah Pertama." />
      ) : (
        <Card className="divide-y divide-line !p-1.5">
          {tx.map((t) => (
            <div key={t.id} className="flex items-center gap-3 px-2.5 py-2.5">
              <IconTile icon={t.categories?.icon} color={t.categories?.color ?? "#94a3b8"} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-ink">{t.note || t.categories?.name || "Transaksi"}</p>
                <p className="truncate text-[11px] text-mute">
                  {fmtDate(t.occurred_on)} · {t.wallets?.name}
                </p>
              </div>
              <span className={`num shrink-0 font-display text-sm font-extrabold ${t.kind === "income" ? "text-success" : "text-danger"}`}>
                {t.kind === "income" ? "+" : "-"}
                {rupiah(t.amount)}
              </span>
            </div>
          ))}
        </Card>
      )}

      {/* Tips mentor */}
      <Card tint="lav" className="mt-5 flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/30">
          <Lightbulb size={18} />
        </span>
        <div className="min-w-0">
          <p className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Tips Mentor hari ini</p>
          <p className="mt-0.5 text-sm font-semibold leading-snug text-ink-2">{tip}</p>
        </div>
      </Card>
    </>
  );
}

/** Pulau "Guild Hall" untuk role tanpa dompet (mentor/admin): kastil besar, semua dekorasi. */
function GuildHall() {
  return (
    <div className="mx-auto max-w-md">
      <IslandStage level={10} hp={100} decorations={[...DECOR_KEYS]} info={{ heading: "Guild Hall", detail: "Markas para Game Master" }} className="mt-2" />
    </div>
  );
}

async function GuildBoard({ supabase, month, showLogs }: { supabase: SB; month: string; showLogs: boolean }) {
  const [players, flow, logs] = await Promise.all([
    supabase.from("profiles").select("id, display_name, avatar, xp, level, streak, roles!inner(code)").eq("roles.code", "pemain").order("xp", { ascending: false }),
    supabase.from("monthly_cashflow").select("income, expense, tx_count").eq("month", month + "-01"),
    showLogs ? supabase.from("activity_logs").select("*").order("created_at", { ascending: false }).limit(6) : Promise.resolve({ data: [] as ActivityLog[] }),
  ]);
  const p = (players.data ?? []) as unknown as { id: string; display_name: string; avatar: string; xp: number; level: number; streak: number }[];
  const rows = (flow.data ?? []) as { income: number; expense: number; tx_count: number }[];
  const income = rows.reduce((s, r) => s + Number(r.income), 0);
  const expense = rows.reduce((s, r) => s + Number(r.expense), 0);
  const txCount = rows.reduce((s, r) => s + Number(r.tx_count), 0);
  const l = (logs.data ?? []) as ActivityLog[];
  const medal = ["from-amber-300 to-yellow-500 text-white", "from-slate-300 to-slate-400 text-white", "from-orange-300 to-amber-600 text-white"];

  return (
    <>
      <SectionTitle action={<MoreLink href="/reports">Statistik</MoreLink>}>Ringkasan guild · {monthLabel(month)}</SectionTitle>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Pemain" icon={<Users size={12} />} tone="xp">{p.length}</StatTile>
        <StatTile label="Transaksi bulan ini">{txCount}</StatTile>
        <StatTile label="Pemasukan" tone="in">{rupiah(income)}</StatTile>
        <StatTile label="Pengeluaran" tone="out">{rupiah(expense)}</StatTile>
      </div>

      <div className="grid gap-x-3 lg:grid-cols-2">
        <div>
          <SectionTitle>Papan peringkat XP</SectionTitle>
          {p.length === 0 ? (
            <EmptyState icon="crown" title="Belum ada pemain" />
          ) : (
            <Card className="divide-y divide-line !p-1.5">
              {p.slice(0, 8).map((x, i) => (
                <div key={x.id} className="flex items-center gap-3 px-2.5 py-2.5">
                  <span className={`grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br text-xs font-black ${medal[i] ?? "from-gray-100 to-gray-200 text-gray-500"}`}>{i === 0 ? <Crown size={14} /> : i + 1}</span>
                  <Avatar name={x.avatar} size={38} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-ink">{x.display_name}</p>
                    <p className="flex items-center gap-1 text-[11px] text-mute">
                      Lv {x.level} · {levelTitle(x.level)} · <StreakFlame size={12} lit={x.streak > 0} /> {x.streak}
                    </p>
                  </div>
                  <span className="num flex items-center gap-1 font-display text-sm font-extrabold text-primary">
                    <Sparkles size={13} /> {num(x.xp)}
                  </span>
                </div>
              ))}
            </Card>
          )}
        </div>

        {showLogs && (
          <div>
            <SectionTitle action={<MoreLink href="/admin/logs">Semua</MoreLink>}>Aktivitas terbaru</SectionTitle>
            <Card className="divide-y divide-line !p-1.5">
              {l.length === 0 && <p className="p-3 text-sm text-mute">Belum ada aktivitas.</p>}
              {l.map((x) => (
                <div key={x.id} className="flex items-center justify-between gap-3 px-2.5 py-2.5 text-sm">
                  <span className="min-w-0 truncate">
                    <b className="font-bold text-ink">{x.actor_name ?? "Sistem"}</b> <span className="text-mute">{describeActivity(x.action, x.entity)}</span>
                  </span>
                  <span className="shrink-0 text-[11px] text-mute">{fmtDateTime(x.created_at)}</span>
                </div>
              ))}
            </Card>
          </div>
        )}
      </div>
    </>
  );
}
