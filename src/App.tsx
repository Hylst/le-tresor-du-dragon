import { useCallback, useEffect, useRef, useState } from "react";
import Background from "./components/Background";
import Dragon from "./components/Dragon";
import Onboarding from "./components/Onboarding";
import TreasureSprite from "./components/TreasureSprite";
import {
  TREASURE_INFO,
  ACHIEVEMENTS,
  initialTreasures,
  spawnTreasure,
  getProgress,
  type Category,
  type TreasureInstance,
  type Achievement,
  type StoryLine,
  getStoryLine,
} from "./game/treasures";
import {
  playCoin, playCombo, playFanfare, playGem, playJewelry,
  playRoar, playSnore, playClick, playLevelUp, playAchievement,
  playPotion, playScroll, playDialogue,
  setMusicMuted, setSfxMuted, startMusic,
} from "./audio/sound";

/* ---- Types ---- */

interface FloatEffect {
  id: number; x: number; y: number;
  text: string; color: string; sparkColor: string; combo: number;
}

interface GoldRain {
  id: number; left: number; delay: number; dur: number; size: number;
}

interface AchToast {
  id: number; ach: Achievement; leaving: boolean;
}

interface DialogBubble {
  id: number; line: StoryLine; leaving: boolean;
}

interface LevelUpOverlay {
  id: number; level: number; name: string; icon: string;
}

/* ---- Constants ---- */

const SPARK_VECTORS = Array.from({ length: 10 }, (_, i) => {
  const a = (i / 10) * Math.PI * 2;
  return { sx: Math.cos(a) * 54, sy: Math.sin(a) * 54 - 14 };
});

const CATEGORY_COLOR: Record<Category, { text: string; spark: string }> = {
  coins:   { text: "#fde047", spark: "#fbbf24" },
  gems:    { text: "#67e8f9", spark: "#a5f3fc" },
  jewelry: { text: "#f0abfc", spark: "#e879f9" },
  special: { text: "#86efac", spark: "#34d399" },
};

const CATEGORY_SOUND: Record<Category, () => void> = {
  coins: playCoin, gems: playGem, jewelry: playJewelry, special: playCoin,
};

let effectId = 1;

/* ============================================================
   APP
   ============================================================ */

export default function App() {
  /* ---- state ---- */
  const [showIntro, setShowIntro] = useState(true);
  const [treasures, setTreasures] = useState<TreasureInstance[]>(() => initialTreasures(18));
  const [gold, setGold] = useState(0);
  const [counts, setCounts] = useState<Record<Category, number>>({ coins: 0, gems: 0, jewelry: 0, special: 0 });
  const [wakefulness, setWakefulness] = useState(0);
  const [awake, setAwake] = useState(false);
  const [effects, setEffects] = useState<FloatEffect[]>([]);
  const [stolen, setStolen] = useState(0);
  const [wakeCount, setWakeCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [comboBest, setComboBest] = useState(0);
  const [shake, setShake] = useState(false);
  const [rain, setRain] = useState<GoldRain[]>([]);
  const [lastMilestone, setLastMilestone] = useState(0);
  const [totalCollected, setTotalCollected] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const [musicMuted, setMusicMutedState] = useState(false);
  const [sfxMuted, setSfxMutedState] = useState(false);

  // new systems
  const [xp, setXp] = useState(0);
  const [prevLevel, setPrevLevel] = useState(1);
  const [doubleNext, setDoubleNext] = useState(false);
  const [unlockedAch, setUnlockedAch] = useState<Set<string>>(new Set());
  const [achToasts, setAchToasts] = useState<AchToast[]>([]);
  const [dialogs, setDialogs] = useState<DialogBubble[]>([]);
  const [levelUps, setLevelUps] = useState<LevelUpOverlay[]>([]);
  const [showInventory, setShowInventory] = useState(false);
  const [hoveredTreasure, setHoveredTreasure] = useState<TreasureInstance | null>(null);

  const awakeRef = useRef(false);
  const timeouts = useRef<number[]>([]);
  const comboTimer = useRef<number | null>(null);

  const breathing: "calm" | "restless" | "enraged" = awake ? "enraged" : wakefulness > 60 ? "restless" : "calm";
  const progress = getProgress(xp);
  const danger = wakefulness > 60;

  /* ---- helpers ---- */

  const later = useCallback((fn: () => void, ms: number) => {
    timeouts.current.push(window.setTimeout(fn, ms));
  }, []);

  useEffect(() => () => timeouts.current.forEach((t) => window.clearTimeout(t)), []);

  // decay wakefulness
  useEffect(() => {
    const id = window.setInterval(() => {
      setWakefulness((w) => (awakeRef.current ? w : Math.max(0, w - 0.8)));
    }, 150);
    return () => window.clearInterval(id);
  }, []);

  // snore
  useEffect(() => {
    if (showIntro) return;
    const id = window.setInterval(() => { if (!awakeRef.current) playSnore(); }, 4200);
    return () => window.clearInterval(id);
  }, [showIntro]);

  /* ---- Achievement system ---- */

  const unlock = useCallback((id: string) => {
    setUnlockedAch((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      const ach = ACHIEVEMENTS.find((a) => a.id === id);
      if (ach) {
        playAchievement();
        const toastId = effectId++;
        setAchToasts((ts) => [...ts, { id: toastId, ach, leaving: false }]);
        later(() => setAchToasts((ts) => ts.map((t) => t.id === toastId ? { ...t, leaving: true } : t)), 3500);
        later(() => setAchToasts((ts) => ts.filter((t) => t.id !== toastId)), 4000);
      }
      return next;
    });
  }, [later]);

  /* ---- Dialogue system ---- */

  const showDialog = useCallback((trigger: string) => {
    const line = getStoryLine(trigger);
    if (!line) return;
    playDialogue();
    const id = effectId++;
    setDialogs((ds) => [...ds, { id, line, leaving: false }]);
    later(() => setDialogs((ds) => ds.map((d) => d.id === id ? { ...d, leaving: true } : d)), 4200);
    later(() => setDialogs((ds) => ds.filter((d) => d.id !== id)), 4700);
  }, [later]);

  /* ---- Level-up system ---- */

  const checkLevelUp = useCallback((newXp: number) => {
    const newProg = getProgress(newXp);
    if (newProg.current.level > prevLevel) {
      setPrevLevel(newProg.current.level);
      playLevelUp();
      const id = effectId++;
      setLevelUps((ls) => [...ls, { id, level: newProg.current.level, name: newProg.current.name, icon: newProg.current.icon }]);
      later(() => setLevelUps((ls) => ls.filter((l) => l.id !== id)), 3200);
      // story
      const trig = `level${newProg.current.level}`;
      showDialog(trig);
      // achievements
      if (newProg.current.level >= 5) unlock("level5");
      if (newProg.current.level >= 8) unlock("level8");
    }
  }, [prevLevel, later, showDialog, unlock]);

  /* ---- Core actions ---- */

  const startGame = useCallback(() => {
    setShowIntro(false);
    startMusic();
    later(() => showDialog("start"), 800);
  }, [later, showDialog]);

  const toggleMusic = () => { playClick(); setMusicMutedState((m) => { setMusicMuted(!m); return !m; }); };
  const toggleSfx = () => { setSfxMutedState((m) => { setSfxMuted(!m); if (m) playClick(); return !m; }); };

  const triggerWake = useCallback(() => {
    awakeRef.current = true;
    setAwake(true);
    setWakeCount((c) => {
      const n = c + 1;
      if (n >= 3) unlock("wake3");
      if (n >= 10) unlock("survive10");
      const trig = `wake${n}`;
      later(() => showDialog(trig), 600);
      return n;
    });
    setShake(true);
    setCombo(0);
    playRoar();
    later(() => setShake(false), 1200);
    setGold((g) => { const loss = Math.floor(g * 0.25); setStolen(loss); return g - loss; });
    later(() => { awakeRef.current = false; setAwake(false); setWakefulness(0); setStolen(0); }, 4500);
  }, [later, showDialog, unlock]);

  const triggerGoldRain = useCallback(() => {
    playFanfare();
    const drops: GoldRain[] = Array.from({ length: 28 }, () => ({
      id: effectId++, left: Math.random() * 100,
      delay: Math.random() * 0.6, dur: 1.8 + Math.random() * 1.4, size: 14 + Math.random() * 14,
    }));
    setRain(drops);
    later(() => setRain([]), 3800);
  }, [later]);

  const collect = useCallback(
    (t: TreasureInstance) => {
      if (awakeRef.current) return;

      const info = TREASURE_INFO[t.type];
      const isSpecial = t.type === "potion" || t.type === "scroll";

      // ---- combo ----
      if (comboTimer.current) window.clearTimeout(comboTimer.current);
      let currentCombo = combo;
      setCombo((c) => {
        currentCombo = c + 1;
        setComboBest((b) => { const n = Math.max(b, currentCombo); if (n >= 5) unlock("combo5"); if (n >= 10) unlock("combo10"); return n; });
        return currentCombo;
      });
      comboTimer.current = window.setTimeout(() => setCombo(0), 2200);

      // ---- special items ----
      if (t.type === "potion") {
        playPotion();
        setWakefulness((w) => Math.max(0, w - 40));
        unlock("potion");
        showDialog("potion");
        setTreasures((list) => list.filter((it) => it.id !== t.id));
        later(() => setTreasures((list) => (list.length >= 24 ? list : [...list, spawnTreasure()])), 3000 + Math.random() * 4000);
        // float effect
        const fx: FloatEffect = {
          id: effectId++, x: t.x, y: t.y, text: "🧪 -40 éveil", color: "#86efac", sparkColor: "#34d399", combo: 0,
        };
        setEffects((e) => [...e, fx]);
        later(() => setEffects((e) => e.filter((it) => it.id !== fx.id)), 1300);
        return;
      }

      if (t.type === "scroll") {
        playScroll();
        setDoubleNext(true);
        unlock("scroll");
        showDialog("scroll");
        setTreasures((list) => list.filter((it) => it.id !== t.id));
        later(() => setTreasures((list) => (list.length >= 24 ? list : [...list, spawnTreasure()])), 3000 + Math.random() * 4000);
        const fx: FloatEffect = {
          id: effectId++, x: t.x, y: t.y, text: "📜 ×2 prochain", color: "#86efac", sparkColor: "#34d399", combo: 0,
        };
        setEffects((e) => [...e, fx]);
        later(() => setEffects((e) => e.filter((it) => it.id !== fx.id)), 1300);
        return;
      }

      // ---- normal treasure ----
      const comboMult = 1 + Math.min(currentCombo, 9) * 0.1;
      const doubleMult = doubleNext ? 2 : 1;
      const gained = Math.round(info.value * comboMult * doubleMult);
      if (doubleNext) setDoubleNext(false);

      CATEGORY_SOUND[info.category]();
      if (currentCombo >= 2) playCombo(currentCombo);

      setTreasures((list) => list.filter((it) => it.id !== t.id));
      later(() => setTreasures((list) => (list.length >= 24 ? list : [...list, spawnTreasure()])), 2200 + Math.random() * 3800);

      setGold((g) => {
        const next = g + gained;
        const milestone = Math.floor(next / 1000);
        if (milestone > lastMilestone) { setLastMilestone(milestone); triggerGoldRain(); }
        if (next >= 1000) unlock("gold1k");
        if (next >= 5000) { unlock("gold5k"); showDialog("gold5k"); }
        if (next >= 10000) { unlock("gold10k"); showDialog("gold10k"); }
        return next;
      });

      const newTotal = totalCollected + gained;
      setTotalCollected(newTotal);

      const newItems = totalItems + 1;
      setTotalItems(newItems);
      if (newItems === 1) { unlock("first"); later(() => showDialog("first"), 400); }
      if (newItems >= 50) unlock("collect50");
      if (newItems >= 200) unlock("collect200");

      setCounts((c) => {
        const nc = { ...c, [info.category]: c[info.category] + 1 };
        if (nc.gems >= 10) unlock("gems10");
        return nc;
      });

      if (t.type === "crown") { unlock("crown"); showDialog("crown"); }
      if (t.type === "diamond") showDialog("diamond");

      // XP
      const xpGain = gained;
      setXp((prev) => {
        const next = prev + xpGain;
        checkLevelUp(next);
        return next;
      });

      // gold milestone dialogs
      const goldAfter = gold + gained;
      if (goldAfter >= 1000 && gold < 1000) later(() => showDialog("gold1k"), 500);

      // combo dialogs
      if (currentCombo === 5) showDialog("combo5");
      if (currentCombo === 10) showDialog("combo10");

      const colors = CATEGORY_COLOR[info.category];
      const label = doubleMult > 1
        ? `+${gained} (×2!) ${currentCombo >= 2 ? `×${comboMult.toFixed(1)}` : ""}`
        : currentCombo >= 2 ? `+${gained}  ×${comboMult.toFixed(1)}` : `+${gained}`;
      const fx: FloatEffect = {
        id: effectId++, x: t.x, y: t.y, text: label, color: colors.text, sparkColor: colors.spark, combo: currentCombo,
      };
      setEffects((e) => [...e, fx]);
      later(() => setEffects((e) => e.filter((it) => it.id !== fx.id)), 1300);

      // wake
      if (!isSpecial) {
        setWakefulness((w) => {
          const next = w + 5 + info.value / 16 + currentCombo * 0.8;
          if (next >= 100 && !awakeRef.current) { triggerWake(); return 100; }
          return Math.min(100, next);
        });
      }
    },
    [combo, lastMilestone, triggerGoldRain, triggerWake, doubleNext, totalCollected, totalItems, gold, checkLevelUp, unlock, showDialog, later]
  );

  /* ============================================================
     RENDER
     ============================================================ */

  return (
    <div className={`relative h-screen w-screen overflow-hidden bg-black text-amber-50 ${shake ? "shake" : ""}`}>
      <Background />
      <Dragon awake={awake} restless={!awake && danger} breathing={breathing} />

      {/* ---- treasures ---- */}
      {treasures.slice().sort((a, b) => a.y - b.y).map((t) => {
        const info = TREASURE_INFO[t.type];
        const size = info.size * t.scale;
        const isSpecial = t.type === "potion" || t.type === "scroll";
        const isRare = t.type === "crown" || t.type === "diamond";
        return (
          <button
            key={t.id}
            onClick={() => collect(t)}
            onMouseEnter={() => setHoveredTreasure(t)}
            onMouseLeave={() => setHoveredTreasure((h) => h?.id === t.id ? null : h)}
            aria-label={`Voler : ${info.label}`}
            className={`pop-in group absolute z-20 ${awake ? "cursor-not-allowed" : "cursor-pointer"}`}
            style={{ left: `${t.x}%`, top: `${t.y}%`, width: size, height: size, transform: "translate(-50%, -50%)" }}
          >
            <span
              className="hover-ring pointer-events-none absolute left-1/2 top-1/2 h-full w-full rounded-full border-2 opacity-0 group-hover:opacity-100"
              style={{ borderColor: CATEGORY_COLOR[info.category].spark }}
            />
            <div
              className={`treasure-idle h-full w-full transition-transform duration-150 group-hover:scale-125 group-active:scale-90 ${isSpecial ? "special-glow" : ""} ${isRare ? "rare-pulse" : ""}`}
              style={{
                transform: `rotate(${t.rot}deg)`,
                animationDelay: `${(t.id % 7) * 0.4}s`,
                filter: awake ? "grayscale(0.4) brightness(0.7)" : isSpecial ? undefined : "drop-shadow(0 3px 4px rgba(0,0,0,0.5))",
              }}
            >
              <div className="h-full w-full transition-[filter] duration-150 group-hover:drop-shadow-[0_0_14px_rgba(253,224,71,0.95)]">
                <TreasureSprite type={t.type} />
              </div>
            </div>
          </button>
        );
      })}

      {/* ---- tooltip ---- */}
      {hoveredTreasure && !awake && (
        <div
          className="tooltip-in pointer-events-none absolute z-40 w-52 rounded-xl border border-amber-600/40 bg-black/90 p-3 backdrop-blur-sm"
          style={{ left: `${hoveredTreasure.x}%`, top: `${hoveredTreasure.y - 7}%`, transform: "translate(-50%, -100%)" }}
        >
          <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
            <span>{TREASURE_INFO[hoveredTreasure.type].emoji}</span>
            {TREASURE_INFO[hoveredTreasure.type].label}
          </div>
          <div className="mt-1 text-xs text-amber-100/70">{TREASURE_INFO[hoveredTreasure.type].desc}</div>
          {TREASURE_INFO[hoveredTreasure.type].value > 0 && (
            <div className="mt-1.5 text-xs font-bold text-yellow-300">
              +{TREASURE_INFO[hoveredTreasure.type].value} po
              {doubleNext && <span className="ml-1 text-emerald-400">(×2 actif !)</span>}
            </div>
          )}
        </div>
      )}

      {/* ---- collect effects ---- */}
      {effects.map((fx) => (
        <div key={fx.id} className="pointer-events-none absolute z-30" style={{ left: `${fx.x}%`, top: `${fx.y}%` }}>
          <div className="burst-ring absolute h-20 w-20 rounded-full border-2" style={{ borderColor: fx.sparkColor }} />
          {SPARK_VECTORS.map((v, i) => (
            <svg key={i} viewBox="0 0 24 24" className="sparkle-fly absolute -ml-1.5 -mt-1.5 h-3.5 w-3.5"
              style={{ "--sx": `${v.sx}px`, "--sy": `${v.sy}px` } as React.CSSProperties}>
              <path d="M12 0 L14 9 L24 12 L14 15 L12 24 L10 15 L0 12 L10 9 Z" fill={fx.sparkColor} />
            </svg>
          ))}
          <div className="float-up absolute whitespace-nowrap text-2xl font-extrabold"
            style={{ color: fx.color, textShadow: "0 2px 8px rgba(0,0,0,0.9), 0 0 12px rgba(0,0,0,0.5)" }}>
            {fx.text}
          </div>
          {fx.combo >= 3 && (
            <div className="combo-pop absolute left-1/2 top-1/2 whitespace-nowrap text-sm font-bold"
              style={{ color: fx.sparkColor, textShadow: "0 2px 6px rgba(0,0,0,0.9)" }}>
              🔥 COMBO ×{fx.combo}
            </div>
          )}
        </div>
      ))}

      {/* ---- gold rain ---- */}
      {rain.map((d) => (
        <div key={d.id} className="gold-rain pointer-events-none absolute top-0 z-30"
          style={{ left: `${d.left}%`, width: d.size, height: d.size, animationDelay: `${d.delay}s`, animationDuration: `${d.dur}s` }}>
          <TreasureSprite type="coin" />
        </div>
      ))}

      {/* ---- red flash ---- */}
      {awake && (
        <div className="red-flash pointer-events-none absolute inset-0 z-40"
          style={{ background: "radial-gradient(100% 100% at 50% 50%, transparent 40%, rgba(220,38,38,0.5) 100%)" }} />
      )}

      {/* ---- level-up overlay ---- */}
      {levelUps.map((lu) => (
        <div key={lu.id} className="lvl-up pointer-events-none absolute left-1/2 top-1/2 z-[60] rounded-2xl border-2 border-amber-400/60 bg-black/85 px-8 py-5 text-center backdrop-blur-sm">
          <div className="text-4xl">{lu.icon}</div>
          <div className="mt-1 text-lg font-extrabold text-amber-300" style={{ textShadow: "0 0 16px rgba(251,191,36,0.6)" }}>
            Niveau {lu.level} !
          </div>
          <div className="text-sm text-amber-100/80">{lu.name}</div>
        </div>
      ))}

      {/* ---- achievement toasts ---- */}
      <div className="pointer-events-none absolute right-4 top-40 z-[60] flex flex-col gap-2 sm:right-6">
        {achToasts.map((at) => (
          <div key={at.id}
            className={`pointer-events-auto flex items-center gap-3 rounded-xl border border-amber-500/50 bg-black/90 px-4 py-3 shadow-lg backdrop-blur-sm ${at.leaving ? "achieve-out" : "achieve-in"}`}>
            <span className="text-2xl">{at.ach.icon}</span>
            <div>
              <div className="text-xs font-bold text-amber-400">🏆 Haut-fait débloqué !</div>
              <div className="text-sm font-bold text-amber-100">{at.ach.title}</div>
              <div className="text-xs text-stone-400">{at.ach.desc}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ---- dialogue bubbles ---- */}
      <div className="pointer-events-none absolute bottom-16 left-4 z-[55] flex flex-col gap-2 sm:left-6">
        {dialogs.map((d) => {
          const speaker = d.line.speaker;
          const colors = speaker === "pipin" ? "border-amber-500/50 bg-amber-950/90" : speaker === "dragon" ? "border-red-600/60 bg-red-950/90" : "border-purple-500/50 bg-purple-950/90";
          const icon = speaker === "pipin" ? "🥷" : speaker === "dragon" ? "🐉" : "🏰";
          const name = speaker === "pipin" ? "Pipin" : speaker === "dragon" ? "Brasérion" : "La Guilde";
          return (
            <div key={d.id} className={`max-w-xs rounded-xl border px-4 py-3 backdrop-blur-sm ${colors} ${d.leaving ? "dialog-out" : "dialog-in"}`}>
              <div className="flex items-center gap-2 text-xs font-bold text-stone-300">
                <span className="text-base">{icon}</span>{name}
              </div>
              <div className="mt-1 text-sm text-amber-50/90 italic">{d.line.text}</div>
            </div>
          );
        })}
      </div>

      {/* ---- awake banner ---- */}
      {awake && (
        <div className="banner-in absolute left-1/2 top-[26%] z-50 -translate-x-1/2 rounded-2xl border-2 border-red-600/80 bg-black/90 px-7 py-5 text-center shadow-2xl backdrop-blur-sm">
          <div className="text-2xl font-extrabold text-red-400 sm:text-4xl"
            style={{ textShadow: "0 0 22px rgba(248,113,113,0.8)" }}>
            🔥 BRASÉRION SE RÉVEILLE ! 🔥
          </div>
          <div className="mt-2 text-sm text-amber-200/90">
            {stolen > 0 ? `Il reprend ${stolen.toLocaleString("fr-FR")} po… ne bougez plus !` : "Ne bougez plus d'un poil…"}
          </div>
        </div>
      )}

      {/* ================================================================
         HUD
         ================================================================ */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-50 flex flex-col items-center gap-2 p-3 sm:flex-row sm:items-start sm:justify-between sm:p-4">
        {/* left column */}
        <div className="flex flex-col items-center gap-2 sm:items-start">
          <h1 className="text-xl font-bold tracking-wide text-amber-300 sm:text-2xl"
            style={{ textShadow: "0 0 16px rgba(251,191,36,0.5), 0 2px 4px rgba(0,0,0,0.9)" }}>
            🐉 Le Trésor du Dragon
          </h1>
          {/* level bar */}
          <div className="flex items-center gap-2 rounded-xl border border-amber-600/40 bg-black/70 px-3 py-1.5 backdrop-blur-sm">
            <span className="text-lg">{progress.current.icon}</span>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5 text-xs">
                <span className="font-bold text-amber-200">Niv. {progress.current.level}</span>
                <span className="text-amber-400/70">— {progress.current.name}</span>
              </div>
              <div className="mt-0.5 h-1.5 w-28 overflow-hidden rounded-full bg-stone-800 sm:w-36">
                <div className="h-full rounded-full bg-gradient-to-r from-purple-500 to-amber-400 transition-all duration-500"
                  style={{ width: `${progress.pct}%` }} />
              </div>
            </div>
            {progress.next && (
              <span className="text-[9px] text-stone-500">{xp}/{progress.next.xpNeeded}</span>
            )}
          </div>
          {/* stat badges */}
          <div className="flex flex-wrap justify-center gap-1.5 text-xs sm:justify-start">
            <Stat icon="🪙" value={counts.coins} ring="ring-amber-500/50" />
            <Stat icon="💎" value={counts.gems} ring="ring-cyan-400/50" />
            <Stat icon="👑" value={counts.jewelry} ring="ring-fuchsia-400/50" />
            <Stat icon="🔥" value={comboBest} ring="ring-orange-500/50" />
            <Stat icon="🏆" value={unlockedAch.size} ring="ring-yellow-400/50" />
          </div>
        </div>

        {/* right column */}
        <div className="flex flex-col items-center gap-2 sm:items-end">
          {/* gold */}
          <div className="rounded-xl border border-amber-500/50 bg-black/70 px-4 py-2 backdrop-blur-sm">
            <div className="text-center text-[9px] uppercase tracking-[0.25em] text-amber-500/80 sm:text-right">Butin amassé</div>
            <div className="text-center text-2xl font-bold text-yellow-300 sm:text-right"
              style={{ textShadow: "0 0 14px rgba(253,224,71,0.5)" }}>
              {gold.toLocaleString("fr-FR")} 🪙
            </div>
            {totalCollected > 0 && (
              <div className="text-center text-[9px] text-amber-400/60 sm:text-right">
                total volé : {totalCollected.toLocaleString("fr-FR")} po · {totalItems} objets
              </div>
            )}
          </div>

          {/* wake meter */}
          <div className="w-56 rounded-xl border border-red-900/50 bg-black/70 px-3 py-2 backdrop-blur-sm">
            <div className="mb-1 flex items-center justify-between text-[9px] uppercase tracking-[0.18em]">
              <span className={awake ? "text-red-400" : danger ? "text-orange-400" : "text-emerald-400"}>
                {awake ? "👁️ RÉVEILLÉ !" : danger ? "👁️ Il remue…" : "😴 Il ronfle"}
              </span>
              <span className="text-stone-500">{wakeCount > 0 && `×${wakeCount}`}</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-stone-800">
              <div className={`h-full rounded-full transition-all duration-200 ${
                awake ? "meter-pulse bg-red-500" : danger ? "meter-pulse bg-gradient-to-r from-amber-500 to-red-500" : "bg-gradient-to-r from-emerald-500 to-amber-500"
              }`} style={{ width: `${wakefulness}%` }} />
            </div>
            {combo >= 2 && (
              <div className="mt-1 text-center text-[10px] font-bold text-orange-300">
                🔥 Combo ×{combo} — multiplicateur ×{(1 + Math.min(combo, 9) * 0.1).toFixed(1)}
              </div>
            )}
            {doubleNext && (
              <div className="mt-0.5 text-center text-[10px] font-bold text-emerald-400">📜 Prochain vol ×2 !</div>
            )}
          </div>

          {/* buttons */}
          <div className="pointer-events-auto flex gap-1.5">
            <button onClick={toggleMusic} aria-label={musicMuted ? "Activer la musique" : "Couper la musique"} title={musicMuted ? "Musique : OFF" : "Musique : ON"}
              className="cursor-pointer rounded-lg border border-stone-700 bg-black/70 px-2.5 py-1 text-xs backdrop-blur-sm transition hover:border-amber-500/60">
              {musicMuted ? "🔇" : "🎵"}
            </button>
            <button onClick={toggleSfx} aria-label={sfxMuted ? "Activer les effets sonores" : "Couper les effets sonores"} title={sfxMuted ? "Sons : OFF" : "Sons : ON"}
              className="cursor-pointer rounded-lg border border-stone-700 bg-black/70 px-2.5 py-1 text-xs backdrop-blur-sm transition hover:border-amber-500/60">
              {sfxMuted ? "🔇" : "🔊"}
            </button>
            <button onClick={() => { playClick(); setShowInventory(!showInventory); }} aria-label="Hauts-faits" title="Hauts-faits"
              className="cursor-pointer rounded-lg border border-stone-700 bg-black/70 px-2.5 py-1 text-xs backdrop-blur-sm transition hover:border-amber-500/60">
              🏆
            </button>
          </div>
        </div>
      </header>

      {/* ---- achievements panel ---- */}
      {showInventory && (
        <div className="slide-left absolute right-0 top-0 z-[70] flex h-full w-80 flex-col border-l border-amber-600/30 bg-black/95 backdrop-blur-md sm:w-96">
          <div className="flex items-center justify-between border-b border-stone-800 p-4">
            <h2 className="text-lg font-bold text-amber-300">🏆 Journal de la Guilde</h2>
            <button onClick={() => { playClick(); setShowInventory(false); }}
              className="cursor-pointer rounded-lg border border-stone-700 px-3 py-1 text-sm text-stone-400 transition hover:text-amber-300">
              ✕
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            {/* stats */}
            <div className="mb-4 rounded-xl border border-stone-800 bg-stone-900/60 p-3">
              <div className="mb-1 text-xs font-bold uppercase tracking-wider text-stone-400">Statistiques</div>
              <div className="grid grid-cols-2 gap-1 text-xs text-amber-100/80">
                <span>Or total :</span><span className="text-right text-yellow-300">{totalCollected.toLocaleString("fr-FR")}</span>
                <span>Objets volés :</span><span className="text-right">{totalItems}</span>
                <span>Meilleur combo :</span><span className="text-right text-orange-300">×{comboBest}</span>
                <span>Réveils :</span><span className="text-right text-red-400">{wakeCount}</span>
                <span>Niveau :</span><span className="text-right text-purple-300">{progress.current.level} — {progress.current.name}</span>
              </div>
            </div>
            {/* achievements */}
            <div className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">
              Hauts-faits ({unlockedAch.size}/{ACHIEVEMENTS.length})
            </div>
            <div className="flex flex-col gap-1.5">
              {ACHIEVEMENTS.map((a) => {
                const unlocked = unlockedAch.has(a.id);
                return (
                  <div key={a.id} className={`flex items-center gap-3 rounded-lg p-2.5 ${unlocked ? "bg-amber-900/30 border border-amber-600/30" : "bg-stone-900/40 border border-stone-800 opacity-50"}`}>
                    <span className="text-xl">{unlocked ? a.icon : "🔒"}</span>
                    <div>
                      <div className={`text-xs font-bold ${unlocked ? "text-amber-200" : "text-stone-500"}`}>{a.title}</div>
                      <div className="text-[10px] text-stone-400">{a.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="border-t border-stone-800 p-3 text-center text-[10px] text-stone-600">
            Créé par <span className="text-amber-500/70">Geoffroy Streit</span> · avec l'aide d'une IA
          </div>
        </div>
      )}

      {/* footer */}
      <footer className="pointer-events-none absolute inset-x-0 bottom-1 z-50 text-center text-[10px] text-amber-100/40">
        Cliquez sur les trésors pour les voler · Enchaînez pour un combo · Créé par Geoffroy Streit · avec l'aide d'une IA
      </footer>

      {/* ---- onboarding ---- */}
      {showIntro && <Onboarding onFinish={startGame} />}
    </div>
  );
}

function Stat({ icon, value, ring }: { icon: string; value: number; ring: string }) {
  return (
    <div className={`flex items-center gap-1 rounded-lg bg-black/70 px-2 py-1 ring-1 backdrop-blur-sm ${ring}`}>
      <span className="text-sm">{icon}</span>
      <span className="font-bold text-amber-100 text-xs">{value}</span>
    </div>
  );
}
