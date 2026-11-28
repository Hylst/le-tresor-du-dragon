interface DragonProps {
  awake: boolean;
  restless: boolean;
  breathing: "calm" | "restless" | "enraged";
}

export default function Dragon({ awake, restless, breathing }: DragonProps) {
  const breatheClass =
    breathing === "enraged" ? "dragon-breathe-fast" : breathing === "restless" ? "dragon-breathe-med" : "dragon-breathe";

  return (
    <div
      className={`pointer-events-none absolute left-1/2 z-10 w-[min(94vw,1040px)] -translate-x-1/2 ${
        awake ? "dragon-wake" : ""
      }`}
      style={{ bottom: "14%" }}
    >
      <svg viewBox="0 0 820 420" className="w-full drop-shadow-[0_22px_36px_rgba(0,0,0,0.7)]">
        <defs>
          <linearGradient id="bodyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="35%" stopColor="#dc2626" />
            <stop offset="70%" stopColor="#991b1b" />
            <stop offset="100%" stopColor="#450a0a" />
          </linearGradient>
          <linearGradient id="wingGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#b91c1c" />
            <stop offset="60%" stopColor="#7f1d1d" />
            <stop offset="100%" stopColor="#450a0a" />
          </linearGradient>
          <linearGradient id="bellyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="55%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#92400e" />
          </linearGradient>
          <linearGradient id="scaleGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fca5a5" />
            <stop offset="50%" stopColor="#dc2626" />
            <stop offset="100%" stopColor="#7f1d1d" />
          </linearGradient>
          <radialGradient id="warmGlow" cx="50%" cy="65%" r="60%">
            <stop offset="0%" stopColor="rgba(251,146,60,0.55)" />
            <stop offset="55%" stopColor="rgba(251,146,60,0.12)" />
            <stop offset="100%" stopColor="rgba(251,146,60,0)" />
          </radialGradient>
          <radialGradient id="fireGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(253,224,71,0.9)" />
            <stop offset="40%" stopColor="rgba(249,115,22,0.5)" />
            <stop offset="100%" stopColor="rgba(249,115,22,0)" />
          </radialGradient>
          <filter id="eyeGlow">
            <feGaussianBlur stdDeviation="2.5" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* warm glow under dragon */}
        <ellipse cx="410" cy="345" rx="400" ry="120" fill="url(#warmGlow)" />
        {awake && <ellipse cx="410" cy="345" rx="400" ry="120" fill="url(#fireGlow)" />}

        <g className={breatheClass}>
          {/* ---- tail wrapping around front ---- */}
          <path
            d="M 120 350 C 20 350 0 290 50 260 C 100 230 200 250 320 284 C 480 326 660 328 740 300
               C 780 286 790 316 752 336 C 660 382 320 382 120 350 Z"
            fill="url(#bodyGrad)"
          />
          {/* tail ridges */}
          <path
            d="M 90 320 L 130 300 L 170 316 L 210 302 L 250 318 L 290 306 L 330 322 L 370 312 L 410 326
               L 450 314 L 490 328 L 530 316 L 570 330 L 610 318 L 650 332 L 690 320 L 730 332"
            fill="none"
            stroke="#7f1d1d"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.7"
          />
          {/* tail spade */}
          <path d="M 58 264 L 10 230 L 50 228 L 40 190 L 88 240 Z" fill="#7f1d1d" />
          <path d="M 58 264 L 40 248 L 56 232 L 74 252 Z" fill="#b91c1c" />

          {/* ---- far wing (folded, behind body) ---- */}
          <path
            d="M 340 130 C 290 40 440 10 520 60 C 478 64 440 84 424 114 Z"
            fill="#450a0a"
            opacity="0.85"
          />

          {/* ---- body hump ---- */}
          <path
            d="M 180 350 C 168 220 250 110 400 100 C 560 92 660 190 680 350 Z"
            fill="url(#bodyGrad)"
          />

          {/* back spikes (darker with gold tips) */}
          <g>
            {[
              [230, 230, 216, 190, 260, 204],
              [280, 170, 278, 126, 318, 152],
              [352, 126, 366, 86, 394, 120],
              [440, 112, 466, 80, 484, 118],
              [528, 140, 562, 120, 566, 160],
              [598, 196, 634, 188, 624, 228],
            ].map(([x1, y1, x2, y2, x3, y3], i) => (
              <g key={i}>
                <path d={`M ${x1} ${y1} L ${x2} ${y2} L ${x3} ${y3} Z`} fill="#450a0a" />
                <circle cx={x2} cy={y2} r="3" fill="#fde68a" />
              </g>
            ))}
          </g>

          {/* body scales pattern */}
          <g opacity="0.55">
            {Array.from({ length: 9 }).map((_, row) =>
              Array.from({ length: 18 }).map((_, col) => {
                const x = 210 + col * 26 + (row % 2 ? 13 : 0);
                const y = 170 + row * 22;
                if (x > 650 || y > 330) return null;
                return (
                  <path
                    key={`${row}-${col}`}
                    d={`M ${x} ${y + 6} Q ${x - 7} ${y - 2} ${x} ${y - 8} Q ${x + 7} ${y - 2} ${x} ${y + 6} Z`}
                    fill="url(#scaleGrad)"
                    stroke="#450a0a"
                    strokeWidth="0.6"
                  />
                );
              })
            )}
          </g>

          {/* ---- folded wing on body ---- */}
          <path
            d="M 390 140 C 370 60 540 30 620 110 C 660 150 670 230 650 300
               C 640 240 616 202 580 182 C 604 236 606 278 590 316
               C 578 258 550 218 508 198 C 528 248 526 288 508 322
               C 496 266 466 228 424 214 C 438 256 434 288 416 312
               C 406 258 394 208 390 140 Z"
            fill="url(#wingGrad)"
          />
          {/* wing membrane veins */}
          <g stroke="#1f2937" strokeWidth="1.2" opacity="0.6" fill="none">
            <path d="M 420 150 C 440 200 440 250 420 300" />
            <path d="M 470 140 C 490 200 490 250 470 300" />
            <path d="M 520 140 C 540 200 540 250 520 300" />
            <path d="M 570 150 C 590 200 590 250 570 300" />
          </g>
          {/* wing claw */}
          <path d="M 390 140 C 380 120 384 102 402 92 C 392 110 394 126 402 138 Z" fill="#fde68a" />
          <path d="M 390 140 C 380 120 384 102 402 92" fill="none" stroke="#b45309" strokeWidth="1.5" />

          {/* ---- belly scales peeking below ---- */}
          <path
            d="M 200 350 C 210 312 240 296 290 300 C 350 304 480 306 560 302 C 610 300 640 318 648 350 Z"
            fill="url(#bellyGrad)"
          />
          {/* belly plate lines */}
          <g stroke="#b45309" strokeWidth="3" fill="none" opacity="0.7">
            <path d="M 230 350 C 250 328 290 324 320 332" />
            <path d="M 350 350 C 380 328 430 326 470 336" />
            <path d="M 500 350 C 530 328 580 326 614 338" />
          </g>

          {/* ---- front paw the head rests on ---- */}
          <path
            d="M 110 350 C 106 312 134 294 178 296 C 226 298 254 318 256 350 Z"
            fill="url(#bodyGrad)"
          />
          {/* claws */}
          {[
            [136, 350, 130, 310, 152, 324],
            [168, 350, 164, 308, 186, 324],
            [200, 350, 200, 308, 220, 326],
          ].map(([x1, y1, x2, y2, x3, y3], i) => (
            <g key={i}>
              <path d={`M ${x1} ${y1} L ${x2} ${y2} L ${x3} ${y3} Z`} fill="#fde68a" />
              <path d={`M ${x1} ${y1} L ${x2} ${y2}`} stroke="#b45309" strokeWidth="1.5" fill="none" />
            </g>
          ))}

          {/* ---- head (resting on paw) ---- */}
          <g>
            <path
              d="M 90 316 C 50 310 36 278 62 254 C 82 236 112 226 146 228
                 C 156 200 184 188 218 196 C 262 206 282 242 274 280
                 C 270 312 240 324 200 324 C 158 324 116 322 90 316 Z"
              fill="url(#bodyGrad)"
            />
            {/* head scales */}
            <g opacity="0.45">
              {Array.from({ length: 5 }).map((_, r) =>
                Array.from({ length: 10 }).map((_, c) => {
                  const x = 90 + c * 18 + (r % 2 ? 9 : 0);
                  const y = 236 + r * 14;
                  if (x > 256 || y > 304) return null;
                  return (
                    <path
                      key={`h-${r}-${c}`}
                      d={`M ${x} ${y + 4} Q ${x - 5} ${y - 1} ${x} ${y - 6} Q ${x + 5} ${y - 1} ${x} ${y + 4} Z`}
                      fill="url(#scaleGrad)"
                      stroke="#450a0a"
                      strokeWidth="0.5"
                    />
                  );
                })
              )}
            </g>
            {/* snout ridge */}
            <path d="M 62 254 C 86 240 118 232 148 234 L 146 228 C 112 226 82 236 62 254 Z" fill="#450a0a" />
            {/* horns */}
            <path d="M 228 202 C 242 168 272 156 308 160 C 278 172 258 190 254 214 Z" fill="#fde68a" />
            <path d="M 228 202 C 242 168 272 156 308 160" fill="none" stroke="#b45309" strokeWidth="2" />
            <path d="M 204 198 C 208 176 226 162 250 160 C 230 174 218 188 216 204 Z" fill="#fcd34d" />
            <path d="M 204 198 C 208 176 226 162 250 160" fill="none" stroke="#b45309" strokeWidth="1.5" />
            {/* jaw line */}
            <path d="M 68 284 C 108 298 172 304 228 300" fill="none" stroke="#450a0a" strokeWidth="3" opacity="0.75" />
            {/* nostril */}
            <ellipse cx="78" cy="262" rx="5.5" ry="4" fill="#1c0a0a" transform="rotate(-15 78 262)" />
            <ellipse cx="78" cy="261" rx="2" ry="1.5" fill="#f97316" opacity={awake ? 1 : 0.3} />

            {/* eye */}
            {awake ? (
              <g filter="url(#eyeGlow)">
                <ellipse cx="180" cy="252" rx="18" ry="13" fill="#fde047" />
                <ellipse cx="180" cy="252" rx="14" ry="10" fill="#fbbf24" />
                <ellipse cx="180" cy="252" rx="5" ry="11" fill="#1c0a0a" />
                <ellipse cx="174" cy="246" rx="3" ry="2.5" fill="#fff" opacity="0.95" />
                <ellipse cx="184" cy="258" rx="1.5" ry="1.2" fill="#fff" opacity="0.7" />
              </g>
            ) : restless ? (
              <g>
                <path d="M 160 254 C 170 246 192 246 202 254" fill="none" stroke="#1c0a0a" strokeWidth="4" strokeLinecap="round" />
                <path d="M 164 256 C 174 251 188 251 198 256" fill="none" stroke="#fbbf24" strokeWidth="1.8" strokeLinecap="round" opacity="0.9" />
              </g>
            ) : (
              <path d="M 160 254 C 170 246 192 246 202 254" fill="none" stroke="#1c0a0a" strokeWidth="4.5" strokeLinecap="round" />
            )}
            {/* brow ridge */}
            <path d="M 154 238 C 168 228 196 228 210 240" fill="none" stroke="#450a0a" strokeWidth="6" strokeLinecap="round" />
            {/* cheek whisker scales */}
            <circle cx="120" cy="280" r="2" fill="#fca5a5" opacity="0.8" />
            <circle cx="134" cy="286" r="2" fill="#fca5a5" opacity="0.8" />
            <circle cx="148" cy="290" r="2" fill="#fca5a5" opacity="0.8" />
          </g>
        </g>

        {/* ---- smoke puffs from nostril ---- */}
        <g>
          <circle
            cx="72"
            cy="254"
            r="8"
            fill={awake ? "#f97316" : "#9ca3af"}
            opacity="0"
            className={awake ? "smoke-puff-fast" : "smoke-puff"}
          />
          <circle
            cx="64"
            cy="248"
            r="6"
            fill={awake ? "#fde047" : "#d1d5db"}
            opacity="0"
            className={awake ? "smoke-puff-fast" : "smoke-puff"}
            style={{ animationDelay: "0.9s" }}
          />
          {awake && (
            <>
              <circle cx="82" cy="258" r="11" fill="#f97316" opacity="0" className="smoke-puff-fast"
                style={{ animationDelay: "0.4s" }} />
              <circle cx="58" cy="242" r="7" fill="#fde047" opacity="0" className="smoke-puff-fast"
                style={{ animationDelay: "1.3s" }} />
            </>
          )}
        </g>

        {/* ---- Zzz when sleeping ---- */}
        {!awake && (
          <g fontFamily="Georgia, serif" fontWeight="bold" fill="#e5e7eb">
            <text x="250" y="180" fontSize="34" className="zzz" opacity="0">Z</text>
            <text x="280" y="158" fontSize="24" className="zzz" opacity="0" style={{ animationDelay: "1.2s" }}>z</text>
            <text x="304" y="142" fontSize="18" className="zzz" opacity="0" style={{ animationDelay: "2.4s" }}>z</text>
          </g>
        )}
      </svg>
    </div>
  );
}
