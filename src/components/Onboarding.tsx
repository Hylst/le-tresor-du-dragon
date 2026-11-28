import { useState, useEffect, useRef } from "react";
import TreasureSprite from "./TreasureSprite";
import { playClick } from "../audio/sound";

interface OnboardingProps {
  onFinish: () => void;
}

/* ---------- Typewriter ---------- */
function Typewriter({ text, speed = 28 }: { text: string; speed?: number }) {
  const [shown, setShown] = useState(0);
  const ref = useRef<number>(0);
  useEffect(() => {
    setShown(0);
    let i = 0;
    const tick = () => {
      i++;
      setShown(i);
      if (i < text.length) ref.current = window.setTimeout(tick, speed);
    };
    ref.current = window.setTimeout(tick, speed);
    return () => { if (ref.current) clearTimeout(ref.current); };
  }, [text, speed]);
  return (
    <span>
      {text.slice(0, shown)}
      <span className="blink-cursor ml-0.5 border-r-2 border-amber-400" />
    </span>
  );
}

const STEPS = [
  {
    emoji: "🏰",
    title: "Il était une fois…",
    body: "Vous êtes Pipin Lestelombre, le voleur le plus discret (et le plus fauché) du royaume de Valdor. Votre dernière mission de la Guilde des Ombres : pénétrer la caverne de Brasérion l'Ancien, un dragon rouge endormi depuis 300 ans sur le plus grand trésor jamais amassé.",
    visual: "intro" as const,
  },
  {
    emoji: "🐉",
    title: "Chuuut… il dort !",
    body: "Brasérion ronfle, mais son sommeil est léger. Chaque trésor volé fait monter la jauge d'éveil. Si elle atteint 100% — il ouvre les yeux, pousse un rugissement terrible et reprend un quart de votre butin. Laissez la jauge redescendre entre les vols !",
    visual: "dragon" as const,
  },
  {
    emoji: "💎",
    title: "L'art du larcin",
    body: "Cliquez sur les trésors pour les empocher. Enchaînez les vols rapidement pour des combos (jusqu'à ×1,9). Plus le trésor est rare, plus il vaut… mais plus il fait de bruit ! Tous les 1 000 po, une pluie d'or célèbre votre infamie.",
    visual: "loot" as const,
  },
  {
    emoji: "🧪",
    title: "Objets magiques",
    body: "Parfois apparaissent des objets spéciaux : l'Élixir de silence réduit la jauge d'éveil de 40 points, et le Parchemin doré double la valeur de votre prochain vol. Repérez-les à leur halo vert !",
    visual: "special" as const,
  },
  {
    emoji: "📈",
    title: "Montez en grade",
    body: "Chaque trésor volé vous donne de l'expérience. Progressez du simple Chapardeur jusqu'au Dieu du Larcin ! Débloquez des hauts-faits pour immortaliser vos exploits dans le journal de la Guilde.",
    visual: "rank" as const,
  },
  {
    emoji: "🍀",
    title: "Bonne chance, Pipin",
    body: "Un dernier conseil de la Guilde : « La cupidité a réveillé plus de dragons que toutes les trompettes du royaume. » Volez vite, volez bien… et si vous entendez un grognement, arrêtez tout.",
    visual: "luck" as const,
  },
];

export default function Onboarding({ onFinish }: OnboardingProps) {
  const [step, setStep] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const s = STEPS[step];
  const last = step === STEPS.length - 1;

  const next = () => {
    playClick();
    if (last) {
      setLeaving(true);
      window.setTimeout(onFinish, 500);
    } else {
      setStep(step + 1);
    }
  };

  return (
    <div
      className={`absolute inset-0 z-[100] flex items-center justify-center p-4 transition-opacity duration-500 ${
        leaving ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      style={{ background: "radial-gradient(120% 100% at 50% 110%, rgba(74,44,16,0.95) 0%, rgba(10,9,8,0.98) 70%)" }}
    >
      {/* embers */}
      {Array.from({ length: 14 }).map((_, i) => (
        <div
          key={i}
          className="dust pointer-events-none absolute rounded-full"
          style={{
            left: `${(i * 83) % 100}%`,
            top: `${20 + ((i * 37) % 70)}%`,
            width: 3,
            height: 3,
            background: i % 2 ? "#fcd34d" : "#fb923c",
            boxShadow: "0 0 8px currentColor",
            animationDuration: `${8 + (i % 5) * 2}s`,
            animationDelay: `${i * 0.7}s`,
          }}
        />
      ))}

      <div
        key={step}
        className="pop-in relative w-full max-w-lg rounded-3xl border-2 border-amber-600/50 bg-gradient-to-b from-stone-900/95 to-black/95 p-5 text-center shadow-[0_0_80px_rgba(245,158,11,0.2)] backdrop-blur-md sm:p-8"
      >
        {/* visual */}
        <div className="mb-3 flex h-24 items-center justify-center sm:h-28">
          {s.visual === "intro" && (
            <div className="flex items-end gap-3 text-5xl sm:text-6xl">
              <span className="treasure-idle inline-block">🥷</span>
              <span className="text-2xl text-stone-500">➜</span>
              <span className="treasure-idle inline-block" style={{ animationDelay: "0.5s" }}>🏔️</span>
              <span className="treasure-idle inline-block" style={{ animationDelay: "1s" }}>🐉</span>
            </div>
          )}
          {s.visual === "dragon" && (
            <div className="relative text-6xl sm:text-7xl">
              <span className="dragon-breathe inline-block">🐉</span>
              <span className="zzz absolute -right-6 -top-1 text-xl text-stone-300">Z</span>
              <span className="zzz absolute -right-10 -top-5 text-base text-stone-400" style={{ animationDelay: "1.2s" }}>z</span>
              <div className="meter-pulse absolute -bottom-4 left-1/2 h-2.5 w-32 -translate-x-1/2 overflow-hidden rounded-full bg-stone-800">
                <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-emerald-500 via-amber-500 to-red-500" />
              </div>
            </div>
          )}
          {s.visual === "loot" && (
            <div className="flex items-center gap-2">
              {(["coin", "ruby", "crown", "diamond", "goblet"] as const).map((t, i) => (
                <div
                  key={t}
                  className="treasure-idle h-10 w-10 sm:h-14 sm:w-14"
                  style={{ animationDelay: `${i * 0.25}s`, filter: "drop-shadow(0 0 10px rgba(253,224,71,0.5))" }}
                >
                  <TreasureSprite type={t} />
                </div>
              ))}
            </div>
          )}
          {s.visual === "special" && (
            <div className="flex items-center gap-4">
              <div className="special-glow treasure-idle h-14 w-14"><TreasureSprite type="potion" /></div>
              <span className="text-2xl text-stone-500">+</span>
              <div className="special-glow treasure-idle h-14 w-14" style={{ animationDelay: "0.5s" }}><TreasureSprite type="scroll" /></div>
            </div>
          )}
          {s.visual === "rank" && (
            <div className="flex items-center gap-2 text-3xl sm:text-4xl">
              <span>🐭</span><span className="text-stone-600">→</span>
              <span>🤏</span><span className="text-stone-600">→</span>
              <span>🥷</span><span className="text-stone-600">→</span>
              <span>🎭</span><span className="text-stone-600">→</span>
              <span className="ember">⚡</span>
            </div>
          )}
          {s.visual === "luck" && (
            <div className="flex items-center gap-4 text-5xl sm:text-6xl">
              <span className="treasure-idle inline-block">🥷</span>
              <span className="treasure-idle inline-block text-4xl" style={{ animationDelay: "0.4s" }}>💰</span>
              <span className="ember inline-block text-4xl">🔥</span>
            </div>
          )}
        </div>

        <div className="mb-1 text-3xl">{s.emoji}</div>
        <h2
          className="mb-2 text-xl font-bold text-amber-300 sm:text-2xl"
          style={{ textShadow: "0 0 16px rgba(251,191,36,0.45)" }}
        >
          {s.title}
        </h2>
        <p className="mx-auto mb-5 max-w-md text-sm leading-relaxed text-amber-50/80 sm:text-base">
          <Typewriter text={s.body} key={step} />
        </p>

        {/* dots */}
        <div className="mb-4 flex justify-center gap-2">
          {STEPS.map((_, i) => (
            <span
              key={i}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === step ? "w-6 bg-amber-400" : i < step ? "w-2 bg-amber-700" : "w-2 bg-stone-700"
              }`}
            />
          ))}
        </div>

        <div className="flex items-center justify-center gap-3">
          {step > 0 && (
            <button
              onClick={() => { playClick(); setStep(step - 1); }}
              className="cursor-pointer rounded-xl border border-stone-600 bg-stone-800/80 px-4 py-2 text-sm font-bold text-stone-300 transition hover:bg-stone-700"
            >
              ← Retour
            </button>
          )}
          <button
            onClick={next}
            className="cursor-pointer rounded-xl border-2 border-amber-500 bg-gradient-to-b from-amber-500 to-amber-700 px-6 py-2.5 text-sm font-bold text-amber-950 shadow-[0_0_24px_rgba(245,158,11,0.4)] transition hover:scale-105 hover:shadow-[0_0_32px_rgba(245,158,11,0.7)] active:scale-95 sm:text-base"
          >
            {last ? "🗝️ Entrer dans la caverne" : "Suivant →"}
          </button>
          {step === 0 && (
            <button
              onClick={() => { playClick(); setLeaving(true); window.setTimeout(onFinish, 500); }}
              className="cursor-pointer rounded-xl px-3 py-2 text-xs text-stone-500 underline-offset-2 transition hover:text-stone-300 hover:underline"
            >
              Passer
            </button>
          )}
        </div>

        <div className="mt-4 text-[10px] text-stone-600">
          Créé par <span className="text-amber-500/70">Geoffroy Streit</span> · avec l'aide d'une IA
        </div>
      </div>
    </div>
  );
}
