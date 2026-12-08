import { useId } from "react";
import { Lock } from "lucide-react";
import { AppIcon } from "@/lib/icons";

/** Medali heksagon achievement. `locked` = abu-abu dengan gembok. */
export function AchievementBadge({
  icon,
  locked = false,
  size = 64,
  className = "",
}: {
  icon: string | null | undefined;
  locked?: boolean;
  size?: number;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={`relative inline-grid shrink-0 place-items-center ${className}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 64 64" className="absolute inset-0" aria-hidden>
        <defs>
          <linearGradient id={`${id}-g`} x1="10" y1="4" x2="54" y2="62" gradientUnits="userSpaceOnUse">
            {locked ? (
              <>
                <stop stopColor="#E5E7EB" />
                <stop offset="1" stopColor="#CBD5E1" />
              </>
            ) : (
              <>
                <stop stopColor="#FFE9A6" />
                <stop offset="0.5" stopColor="#FBBF24" />
                <stop offset="1" stopColor="#D97706" />
              </>
            )}
          </linearGradient>
        </defs>
        <polygon points="32,3 58,17.5 58,46.5 32,61 6,46.5 6,17.5" fill={`url(#${id}-g)`} />
        <polygon points="32,10 52,21 52,43 32,54 12,43 12,21" fill={locked ? "#F9FAFB" : "#FFFBEB"} stroke="#fff" strokeWidth="1.5" />
        {!locked && <path d="M32 3 L58 17.5 L32 32 L6 17.5 Z" fill="#fff" fillOpacity="0.22" />}
      </svg>
      <AppIcon name={icon} size={Math.round(size * 0.42)} className={`relative ${locked ? "text-gray-400" : "text-amber-600"}`} />
      {locked && (
        <span className="absolute -bottom-0.5 -right-0.5 grid h-5 w-5 place-items-center rounded-full border border-white bg-gray-100 text-gray-400 shadow-sm">
          <Lock size={11} />
        </span>
      )}
    </div>
  );
}
