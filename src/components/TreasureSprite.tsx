import type { TreasureType } from "../game/treasures";

export default function TreasureSprite({ type }: { type: TreasureType }) {
  switch (type) {
    case "coin":
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full">
          <defs>
            <radialGradient id="cGrad" cx="35%" cy="30%" r="75%">
              <stop offset="0%" stopColor="#fffbeb" />
              <stop offset="30%" stopColor="#fde68a" />
              <stop offset="70%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#b45309" />
            </radialGradient>
          </defs>
          <circle cx="20" cy="20" r="18" fill="#78350f" />
          <circle cx="19" cy="19" r="17" fill="url(#cGrad)" />
          <circle cx="19" cy="19" r="12" fill="none" stroke="#b45309" strokeWidth="1.6" />
          <path d="M19 11 L21 17 L27 17.5 L22.5 21.5 L24 27.5 L19 24 L14 27.5 L15.5 21.5 L11 17.5 L17 17 Z" fill="#b45309" opacity="0.85" />
          <ellipse cx="13" cy="12" rx="4" ry="2.5" fill="#fffbeb" transform="rotate(-35 13 12)" opacity="0.8" />
        </svg>
      );
    case "coinPile":
      return (
        <svg viewBox="0 0 70 50" className="h-full w-full">
          {[
            [12, 40], [28, 42], [44, 40], [58, 42],
            [20, 32], [36, 34], [50, 32],
            [28, 24], [42, 25],
            [35, 15],
          ].map(([x, y], i) => (
            <g key={i}>
              <ellipse cx={x} cy={y + 2} rx="10" ry="5" fill="#78350f" />
              <ellipse cx={x} cy={y} rx="10" ry="5" fill="#fbbf24" />
              <ellipse cx={x - 1} cy={y - 1} rx="6.5" ry="3" fill="none" stroke="#b45309" strokeWidth="1.3" />
              <ellipse cx={x - 3} cy={y - 1} rx="2" ry="1" fill="#fffbeb" opacity="0.8" />
            </g>
          ))}
          <ellipse cx="31" cy="13" rx="3" ry="1.5" fill="#fffbeb" transform="rotate(-20 31 13)" />
        </svg>
      );
    case "ruby":
      return <Gem main="#ef4444" light="#fca5a5" dark="#7f1d1d" shape="oval" />;
    case "emerald":
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full">
          <defs>
            <linearGradient id="em" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#a7f3d0" />
              <stop offset="40%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#064e3b" />
            </linearGradient>
          </defs>
          <rect x="8" y="6" width="24" height="28" rx="3" fill="#064e3b" />
          <rect x="10" y="8" width="20" height="24" rx="2" fill="url(#em)" />
          <rect x="14" y="12" width="12" height="16" rx="1.5" fill="#34d399" opacity="0.7" />
          <path d="M10 12 L16 8 L12 16 Z" fill="#ecfdf5" opacity="0.9" />
          <path d="M30 30 L32 34 L26 33 Z" fill="#047857" />
        </svg>
      );
    case "sapphire":
      return <Gem main="#3b82f6" light="#93c5fd" dark="#1e3a8a" shape="oval" />;
    case "diamond":
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full">
          <defs>
            <linearGradient id="dm" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="40%" stopColor="#bfdbfe" />
              <stop offset="100%" stopColor="#1e40af" />
            </linearGradient>
          </defs>
          <path d="M10 12 L30 12 L36 20 L20 37 L4 20 Z" fill="url(#dm)" />
          <path d="M10 12 L20 37 L4 20 Z" fill="#dbeafe" opacity="0.7" />
          <path d="M30 12 L36 20 L20 37 Z" fill="#60a5fa" opacity="0.7" />
          <path d="M14 12 L20 20 L26 12 Z" fill="#eff6ff" />
          <path d="M4 20 L20 20 L20 37 Z" fill="#bfdbfe" opacity="0.5" />
          <path d="M12 8 L13.5 11 L17 12 L13.5 13 L12 16 L10.5 13 L7 12 L10.5 11 Z" fill="#ffffff" />
          <circle cx="24" cy="26" r="1.4" fill="#ffffff" opacity="0.9" />
        </svg>
      );
    case "ring":
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full">
          <defs>
            <linearGradient id="ringG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="50%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#92400e" />
            </linearGradient>
          </defs>
          <circle cx="20" cy="24" r="12" fill="none" stroke="#78350f" strokeWidth="7" />
          <circle cx="20" cy="24" r="12" fill="none" stroke="url(#ringG)" strokeWidth="5" />
          <path d="M20 4 L25 9 L20 14 L15 9 Z" fill="#ef4444" />
          <path d="M20 4 L25 9 L20 9 Z" fill="#fca5a5" />
          <rect x="16" y="9" width="8" height="4" rx="1" fill="#fbbf24" />
          <circle cx="20" cy="11" r="1.2" fill="#fffbeb" />
        </svg>
      );
    case "crown":
      return (
        <svg viewBox="0 0 60 48" className="h-full w-full">
          <defs>
            <linearGradient id="crG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="50%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#92400e" />
            </linearGradient>
          </defs>
          <path d="M8 40 L6 14 L18 24 L30 4 L42 24 L54 14 L52 40 Z" fill="url(#crG)" />
          <path d="M8 40 L6 14 L18 24 L30 4 L30 40 Z" fill="#fcd34d" opacity="0.7" />
          <rect x="7" y="36" width="46" height="7" rx="2" fill="#b45309" />
          <rect x="7" y="36" width="46" height="3" rx="1.5" fill="#fde68a" />
          <circle cx="30" cy="4.5" r="4" fill="#ef4444" />
          <circle cx="30" cy="4.5" r="1.5" fill="#fde68a" />
          <circle cx="6.5" cy="13" r="3.5" fill="#3b82f6" />
          <circle cx="53.5" cy="13" r="3.5" fill="#10b981" />
          <circle cx="18" cy="39.5" r="2.5" fill="#ef4444" />
          <circle cx="30" cy="39.5" r="2.5" fill="#3b82f6" />
          <circle cx="42" cy="39.5" r="2.5" fill="#10b981" />
        </svg>
      );
    case "necklace":
      return (
        <svg viewBox="0 0 50 52" className="h-full w-full">
          <defs>
            <linearGradient id="nkG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>
          <path d="M8 8 Q25 36 42 8" fill="none" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
          <path d="M8 8 Q25 36 42 8" fill="none" stroke="url(#nkG)" strokeWidth="2.5" strokeLinecap="round" />
          {[0.08, 0.2, 0.34, 0.5, 0.66, 0.8, 0.92].map((t, i) => {
            const x = 8 + t * 34;
            const y = 8 + Math.sin(t * Math.PI) * 17;
            return (
              <g key={i}>
                <circle cx={x} cy={y} r="3" fill={i % 2 ? "#fcd34d" : "#f59e0b"} />
                <circle cx={x - 0.8} cy={y - 0.8} r="1" fill="#fffbeb" />
              </g>
            );
          })}
          <path d="M25 28 L31 34 L25 44 L19 34 Z" fill="#a855f7" />
          <path d="M25 28 L31 34 L25 34 Z" fill="#e9d5ff" />
          <circle cx="25" cy="36" r="1.4" fill="#fff" opacity="0.8" />
        </svg>
      );
    case "potion":
      return (
        <svg viewBox="0 0 40 48" className="h-full w-full">
          <defs>
            <linearGradient id="potG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#a7f3d0" />
              <stop offset="60%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#065f46" />
            </linearGradient>
          </defs>
          <rect x="16" y="2" width="8" height="6" rx="1" fill="#d1d5db" />
          <circle cx="20" cy="8" r="3" fill="#f59e0b" />
          <path d="M14 8 Q14 18 6 28 Q2 34 8 40 L32 40 Q38 34 34 28 Q26 18 26 8 Z" fill="url(#potG)" />
          <path d="M14 8 Q14 18 6 28 Q2 34 8 40 L20 40 L20 8 Z" fill="#34d399" opacity="0.5" />
          <ellipse cx="20" cy="38" rx="10" ry="3" fill="#065f46" opacity="0.5" />
          <ellipse cx="13" cy="22" rx="2.5" ry="3" fill="#ecfdf5" opacity="0.7" />
          <circle cx="16" cy="30" r="1.5" fill="#ecfdf5" opacity="0.5" />
          <circle cx="24" cy="26" r="1" fill="#ecfdf5" opacity="0.5" />
        </svg>
      );
    case "scroll":
      return (
        <svg viewBox="0 0 44 44" className="h-full w-full">
          <defs>
            <linearGradient id="scG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
          </defs>
          <rect x="8" y="8" width="28" height="28" rx="3" fill="url(#scG)" />
          <ellipse cx="8" cy="22" rx="4" ry="14" fill="#fbbf24" />
          <ellipse cx="36" cy="22" rx="4" ry="14" fill="#d97706" />
          <ellipse cx="8" cy="22" rx="2" ry="12" fill="#fde68a" />
          <g stroke="#92400e" strokeWidth="1.5" opacity="0.7">
            <line x1="14" y1="16" x2="30" y2="16" />
            <line x1="14" y1="20" x2="28" y2="20" />
            <line x1="14" y1="24" x2="26" y2="24" />
            <line x1="14" y1="28" x2="22" y2="28" />
          </g>
          <path d="M24 26 L26 30 L30 28 L28 32 L32 32 L28 35 L30 38 L26 36 L24 40 L22 36 L18 38 L20 35 L16 32 L20 32 L18 28 L22 30 Z" fill="#f59e0b" opacity="0.9" />
        </svg>
      );
    case "goblet":
      return (
        <svg viewBox="0 0 44 52" className="h-full w-full">
          <defs>
            <linearGradient id="gbG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="50%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#92400e" />
            </linearGradient>
          </defs>
          <path d="M8 4 L36 4 L33 22 Q30 30 22 30 Q14 30 11 22 Z" fill="url(#gbG)" />
          <path d="M8 4 L22 4 L22 30 Q14 30 11 22 Z" fill="#fcd34d" opacity="0.6" />
          <rect x="20" y="30" width="4" height="13" fill="#78350f" />
          <rect x="20.5" y="30" width="3" height="13" fill="#fbbf24" />
          <path d="M10 46 Q22 38 34 46 L34 49 L10 49 Z" fill="url(#gbG)" />
          <circle cx="15" cy="12" r="2.6" fill="#ef4444" />
          <circle cx="22" cy="14" r="2.6" fill="#3b82f6" />
          <circle cx="29" cy="12" r="2.6" fill="#10b981" />
          <circle cx="15" cy="12" r="0.8" fill="#fff" />
          <circle cx="22" cy="14" r="0.8" fill="#fff" />
          <circle cx="29" cy="12" r="0.8" fill="#fff" />
          <ellipse cx="22" cy="5.5" rx="11" ry="2.4" fill="#78350f" />
        </svg>
      );
  }
}

function Gem({ main, light, dark, shape }: { main: string; light: string; dark: string; shape: "oval" | "pointy" }) {
  return (
    <svg viewBox="0 0 40 40" className="h-full w-full">
      <defs>
        <linearGradient id={`g-${main}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={light} />
          <stop offset="40%" stopColor={main} />
          <stop offset="100%" stopColor={dark} />
        </linearGradient>
      </defs>
      {shape === "oval" ? (
        <>
          <path d="M20 4 L34 16 L28 36 L12 36 L6 16 Z" fill={`url(#g-${main})`} />
          <path d="M20 4 L34 16 L20 22 Z" fill={light} opacity="0.85" />
          <path d="M20 4 L6 16 L20 22 Z" fill={main} opacity="0.8" />
          <path d="M6 16 L12 36 L20 22 Z" fill={dark} opacity="0.8" />
          <path d="M34 16 L28 36 L20 22 Z" fill={main} opacity="0.7" />
          <path d="M12 36 L28 36 L20 22 Z" fill={dark} opacity="0.5" />
        </>
      ) : (
        <circle cx="20" cy="20" r="16" fill={`url(#g-${main})`} />
      )}
      <path d="M13 9 L14.5 12 L18 13 L14.5 14 L13 17 L11.5 14 L8 13 L11.5 12 Z" fill="#ffffff" opacity="0.95" />
      <circle cx="26" cy="28" r="1.4" fill="#ffffff" opacity="0.8" />
    </svg>
  );
}
