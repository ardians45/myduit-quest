"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Plus } from "lucide-react";
import type { ReactNode } from "react";
import { useSession } from "./SessionProvider";
import { NAV, visibleNav, type NavItem } from "@/lib/nav";
import { Avatar, CoinMark, StreakFlame, XpBar } from "@/components/art";
import { levelProgress, levelTitle, num } from "@/lib/format";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");
}

function buzz() {
  try {
    navigator.vibrate?.(10);
  } catch {
    /* abaikan */
  }
}

function Logo({ size = 36 }: { size?: number }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Myduit Gweh, ke Beranda">
      <CoinMark size={size} />
      <span className="font-display text-[1.1rem] font-black leading-none tracking-tight text-ink">
        MyDuit <span className="text-primary">Gweh</span>
      </span>
    </Link>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { profile, role, permissions } = useSession();
  const items = visibleNav(permissions);
  const lp = levelProgress(profile.xp);
  const has = (p: string) => permissions.includes(p);
  const byHref = (h: string) => NAV.find((n) => n.href === h)!;
  const allowed = (h: string) => items.some((i) => i.href === h);

  // Tab bawah HP: Beranda, Statistik, [+], Benteng, Profil. Role tanpa fitur tertentu memakai pengganti terdekat.
  const left: NavItem[] = [byHref("/")];
  const stat = ["/reports", "/transactions"].find(allowed);
  if (stat) left.push(byHref(stat));
  const right: NavItem[] = [];
  const fort = ["/budgets", "/challenges", "/admin/users"].find(allowed);
  if (fort) right.push(byHref(fort));
  right.push(byHref("/profile"));
  const showPlus = has("transactions.create");

  const Tab = ({ t }: { t: NavItem }) => {
    const Icon = t.icon;
    const active = isActive(pathname, t.href);
    return (
      <li className="flex flex-1 justify-center">
        <Link
          href={t.href}
          aria-current={active ? "page" : undefined}
          className={`relative flex min-w-[60px] flex-col items-center gap-1 p-2 text-[10px] font-bold transition-colors ${active ? "text-primary" : "text-gray-400 hover:text-gray-600"}`}
        >
          {active && <span className="absolute -top-1 h-1 w-8 rounded-full bg-primary shadow-[0_0_10px_#9333ea]" />}
          <Icon size={25} strokeWidth={active ? 2.3 : 1.9} />
          {t.label}
        </Link>
      </li>
    );
  };

  return (
    <div className="min-h-dvh lg:pl-[272px]">
      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[272px] flex-col border-r border-white bg-white/80 p-4 shadow-[10px_0_40px_-24px_rgba(147,51,234,0.25)] backdrop-blur-xl lg:flex">
        <div className="mb-6 mt-2 px-2">
          <Logo size={38} />
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto pr-1" aria-label="Navigasi utama">
          {(["main", "admin"] as const).map((g) => {
            const list = items.filter((i) => i.group === g);
            if (!list.length) return null;
            return (
              <div key={g} className="mb-3">
                <p className="mb-1.5 mt-3 px-3 text-[10px] font-extrabold uppercase tracking-[0.14em] text-gray-400">{g === "admin" ? "Ruang Game Master" : "Menu"}</p>
                {list.map((n) => {
                  const Icon = n.icon;
                  const active = isActive(pathname, n.href);
                  return (
                    <Link
                      key={n.href}
                      href={n.href}
                      aria-current={active ? "page" : undefined}
                      className={`relative flex items-center gap-3 rounded-2xl px-3 py-2 transition ${active ? "bg-lav text-primary" : "text-gray-500 hover:bg-gray-50 hover:text-ink"}`}
                    >
                      {active && <span className="absolute -left-1 bottom-2 top-2 w-1 rounded-full bg-primary shadow-[0_0_10px_#9333ea]" />}
                      <span className={`grid h-9 w-9 place-items-center rounded-xl ${active ? "bg-white text-primary shadow-sm" : "bg-gray-50"}`}>
                        <Icon size={18} />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-display text-[0.88rem] font-bold leading-tight">{n.label}</span>
                        <span className="block truncate text-[11px] leading-tight opacity-70">{n.sub}</span>
                      </span>
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>
        <div className="card card-lav mt-3 !rounded-[24px] !p-3">
          <div className="flex items-center gap-2.5">
            <Avatar name={profile.avatar} size={42} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-sm font-extrabold leading-tight text-ink">{profile.display_name}</p>
              <p className="truncate text-xs text-mute">{role?.name ?? "Tanpa role"}</p>
            </div>
            <span className="flex items-center gap-0.5 rounded-full bg-white px-2 py-0.5 text-xs font-bold text-orange-600 shadow-sm">
              <StreakFlame size={14} lit={profile.streak > 0} /> {profile.streak}
            </span>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[11px] font-bold text-mute">
            <span>
              Lv {lp.level} · {levelTitle(lp.level)}
            </span>
            <span className="num text-primary">{num(profile.xp)} XP</span>
          </div>
          <XpBar pct={lp.pct} height={8} className="mt-1" />
          <a href="/auth/signout" className="mt-3 flex items-center justify-center gap-2 rounded-xl py-1.5 text-sm font-bold text-mute transition hover:bg-white hover:text-danger">
            <LogOut size={15} /> Keluar
          </a>
        </div>
      </aside>

      <main className="mx-auto w-full max-w-5xl overflow-x-clip px-4 pb-36 pt-8 lg:px-8 lg:pb-12 lg:pt-10">{children}</main>

      {/* Bottom nav HP */}
      <nav aria-label="Navigasi bawah" className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-white/60 bg-white/80 pb-3 pt-2 shadow-[0_-10px_40px_-10px_rgba(147,51,234,0.08)] backdrop-blur-xl lg:hidden">
        <ul className="mx-auto flex max-w-md items-end justify-between px-4">
          {left.map((t) => (
            <Tab key={t.href} t={t} />
          ))}
          {showPlus && (
            <li className="flex w-[76px] shrink-0 justify-center">
              <Link href="/transactions?new=1" aria-label="Catat transaksi baru" onClick={buzz} className="btn btn-accent nav-plus">
                <Plus size={30} strokeWidth={2.6} />
              </Link>
            </li>
          )}
          {right.map((t) => (
            <Tab key={t.href} t={t} />
          ))}
        </ul>
      </nav>
    </div>
  );
}
