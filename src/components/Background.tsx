import { useMemo } from "react";
import { mulberry32 } from "../game/treasures";

export default function Background() {
  const moundCoins = useMemo(() => {
    const rand = mulberry32(42);
    const coins: { cx: number; cy: number; r: number; tone: number }[] = [];
    for (let i = 0; i < 320; i++) {
      const x = rand() * 1000;
      const profile = 260 - Math.cos(((x - 500) / 500) * Math.PI * 0.5) * 150;
      const y = profile + rand() * (420 - profile);
      coins.push({ cx: x, cy: y, r: 5 + rand() * 10, tone: rand() });
    }
    return coins;
  }, []);

  const glints = useMemo(() => {
    const rand = mulberry32(7);
    return Array.from({ length: 22 }, () => ({
      left: 2 + rand() * 96,
      top: 58 + rand() * 32,
      delay: rand() * 6,
      size: 8 + rand() * 14,
    }));
  }, []);

  const dust = useMemo(() => {
    const rand = mulberry32(99);
    return Array.from({ length: 30 }, () => ({
      left: rand() * 100,
      top: 15 + rand() * 75,
      delay: rand() * 10,
      dur: 7 + rand() * 10,
      size: 2 + rand() * 3,
      gold: rand() > 0.5,
    }));
  }, []);

  const wallCrystals = useMemo(() => {
    const rand = mulberry32(2024);
    return Array.from({ length: 10 }, () => ({
      left: rand() * 100,
      top: 20 + rand() * 55,
      size: 14 + rand() * 18,
      hue: Math.floor(rand() * 4),
    }));
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* cave gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(130% 100% at 50% 110%, #4a2c10 0%, #2a1a0c 30%, #17120e 55%, #0a0908 100%)",
        }}
      />

      {/* warm hoard glow */}
      <div
        className="absolute inset-x-0 bottom-0 h-[62%]"
        style={{
          background:
            "radial-gradient(72% 85% at 50% 100%, rgba(245,158,11,0.36) 0%, rgba(245,158,11,0.10) 48%, transparent 78%)",
        }}
      />

      {/* side torch glows */}
      <div className="ember absolute -left-24 top-1/4 h-[28rem w-[28rem rounded-full"
        style={{ background: "radial-gradient(circle, rgba(249,115,22,0.22) 0%, transparent 70%)" }} />
      <div className="ember absolute -right-24 top-1/3 h-[28rem w-[28rem rounded-full"
        style={{ background: "radial-gradient(circle, rgba(249,115,22,0.18) 0%, transparent 70%)", animationDelay: "1.3s" }} />

      {/* wall crystals */}
      {wallCrystals.map((c, i) => (
        <svg
          key={i}
          className="absolute"
          style={{
            left: `${c.left}%`,
            top: `${c.top}%`,
            width: c.size,
            height: c.size,
            opacity: 0.35,
            filter: "drop-shadow(0 0 6px currentColor)",
            color: ["#a7f3d0", "#93c5fd", "#fca5a5", "#fcd34d"][c.hue],
          }}
          viewBox="0 0 40 40"
        >
          <path d="M20 4 L30 18 L24 36 L16 36 L10 18 Z" fill="currentColor" opacity="0.7" />
          <path d="M20 4 L30 18 L20 20 L10 18 Z" fill="currentColor" />
        </svg>
      ))}

      {/* stalactites */}
      <svg viewBox="0 0 1000 160" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-[18vh] w-full">
        <path
          d="M0,0 L1000,0 L1000,30 L960,32 L935,96 L912,34 L860,38 L838,76 L818,36 L755,32
             L728,120 L700,34 L640,38 L615,80 L592,36 L530,32 L505,136 L478,34 L420,38
             L398,90 L372,36 L310,32 L286,108 L260,34 L205,38 L182,72 L160,34 L100,32 L72,84 L48,30 L0,34 Z"
          fill="#0f0b08"
        />
        <path
          d="M0,0 L1000,0 L1000,20 L930,24 L905,60 L885,22 L800,26 L778,48 L750,22 L660,26
             L635,66 L608,22 L520,26 L498,74 L470,22 L380,26 L355,58 L330,22 L240,26 L215,52
             L190,22 L95,26 L68,48 L42,20 L0,24 Z"
          fill="#1c1510"
          opacity="0.85"
        />
        {/* tiny stalactite highlights */}
        <g fill="#2a1f15" opacity="0.7">
          <path d="M905 34 L912 70 L920 34 Z" />
          <path d="M728 34 L728 90 L740 34 Z" />
          <path d="M505 34 L505 100 L518 34 Z" />
          <path d="M286 34 L286 80 L298 34 Z" />
        </g>
      </svg>

      {/* stalagmites */}
      <svg viewBox="0 0 1000 120" preserveAspectRatio="none" className="absolute inset-x-0 bottom-[38%] h-[10vh] w-full opacity-80">
        <path d="M0,120 L0,60 L40,120 Z M 960,120 L920,60 L1000,120 Z M 180,120 L 210,80 L 240,120 Z M 760,120 L 790,80 L 820,120 Z" fill="#0f0b08" />
        <path d="M20,120 L40,80 L60,120 Z M 940,120 L 960,80 L 980,120 Z" fill="#1c1510" />
      </svg>

      {/* distant treasure piles silhouettes */}
      <svg viewBox="0 0 1000 140" preserveAspectRatio="none" className="absolute inset-x-0 bottom-[36%] h-[16vh] w-full opacity-70">
        <path d="M0,140 L0,80 Q90,40 180,72 Q240,94 310,82 Q390,48 480,76 L480,140 Z" fill="#3a2410" />
        <path d="M540,140 L540,74 Q620,42 710,68 Q790,94 880,62 Q940,48 1000,70 L1000,140 Z" fill="#3a2410" />
        {/* distant pile glint */}
        <circle cx="180" cy="78" r="3" fill="#fde68a" opacity="0.9" />
        <circle cx="710" cy="72" r="3" fill="#fde68a" opacity="0.9" />
      </svg>

      {/* ===== main gold mound ===== */}
      <svg viewBox="0 0 1000 440" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[46vh] w-full">
        <defs>
          <linearGradient id="moundGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fcd34d" />
          <stop offset="35%" stopColor="#fbbf24" />
          <stop offset="70%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#92400e" />
        </linearGradient>
        <linearGradient id="moundGrad2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fef3c7" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
        <radialGradient id="moundTop" cx="50%" cy="0%" r="80%">
          <stop offset="0%" stopColor="#fef3c7" />
          <stop offset="100%" stopColor="#fbbf24" />
        </radialGradient>
        </defs>
        {/* back layer */}
        <path
          d="M0,440 L0,230 Q120,170 250,196 Q370,110 500,118 Q640,112 740,190 Q880,170 1000,220 L1000,440 Z"
          fill="url(#moundGrad)"
        />
        {/* middle layer */}
        <path
          d="M0,440 L0,300 Q100,260 200,280 Q300,250 400,276 Q500,248 600,276 Q700,250 800,280 Q900,260 1000,296 L1000,440 Z"
          fill="url(#moundGrad2)"
          opacity="0.9"
        />
        {/* front lumps */}
        <path
          d="M0,440 L0,350 Q100,312 210,328 Q320,304 430,320 Q540,304 650,322 Q760,308 860,328 Q930,312 1000,338 L1000,440 Z"
          fill="url(#moundTop)"
          opacity="0.95"
        />
        {/* coin texture */}
        {moundCoins.map((c, i) => (
          <g key={i}>
            <circle cx={c.cx} cy={c.cy} r={c.r} fill={c.tone > 0.55 ? "#f59e0b" : c.tone > 0.25 ? "#fbbf24" : "#d97706"} />
            <circle cx={c.cx - 1} cy={c.cy - 1} r={c.r * 0.55} fill="none" stroke={c.tone > 0.5 ? "#fcd34d" : "#b45309"} strokeWidth="1.4" opacity="0.85" />
          </g>
        ))}
        {/* mound shading */}
        <path
          d="M0,440 L0,400 Q250,370 500,384 Q750,370 1000,402 L1000,440 Z"
          fill="#78350f"
          opacity="0.55"
        />
      </svg>

      {/* animated glints on the gold */}
      {glints.map((g, i) => (
        <svg
          key={i}
          className="glint absolute"
          style={{ left: `${g.left}%`, top: `${g.top}%`, width: g.size, height: g.size, animationDelay: `${g.delay}s` }}
          viewBox="0 0 24 24"
        >
          <path d="M12 0 L14 9 L24 12 L14 15 L12 24 L10 15 L0 12 L10 9 Z" fill="#fffbeb" />
        </svg>
      ))}

      {/* floating dust / embers */}
      {dust.map((d, i) => (
        <div
          key={i}
          className="dust absolute rounded-full"
          style={{
            left: `${d.left}%`,
            top: `${d.top}%`,
            width: d.size,
            height: d.size,
            background: d.gold ? "#fcd34d" : "#fb923c",
            boxShadow: d.gold ? "0 0 8px #fcd34d" : "0 0 8px #fb923c",
            animationDuration: `${d.dur}s`,
            animationDelay: `${d.delay}s`,
          }}
        />
      ))}

      {/* vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(110% 110% at 50% 55%, transparent 50%, rgba(0,0,0,0.6) 100%)" }}
      />
    </div>
  );
}
