/**
 * Moteur audio 100% procédural (Web Audio API) — aucun fichier externe.
 * Musique d'ambiance de caverne + effets sonores synthétisés.
 */

let ctx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let musicGain: GainNode | null = null;
let sfxGain: GainNode | null = null;
let musicTimer: number | null = null;
let musicOn = false;

function ensureCtx(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0.9;
    masterGain.connect(ctx.destination);

    musicGain = ctx.createGain();
    musicGain.gain.value = 0.28;
    musicGain.connect(masterGain);

    sfxGain = ctx.createGain();
    sfxGain.gain.value = 0.65;
    sfxGain.connect(masterGain);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

export function setMusicMuted(muted: boolean) {
  ensureCtx();
  if (musicGain) musicGain.gain.value = muted ? 0 : 0.28;
}

export function setSfxMuted(muted: boolean) {
  ensureCtx();
  if (sfxGain) sfxGain.gain.value = muted ? 0 : 0.65;
}

/* ---- Helpers ---- */

function env(g: GainNode, t: number, peak: number, attack: number, decay: number) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
}

function tone(
  freq: number,
  type: OscillatorType,
  peak: number,
  attack: number,
  decay: number,
  when = 0,
  dest?: AudioNode,
  detune = 0,
  freqEnd?: number
) {
  const c = ensureCtx();
  const t = c.currentTime + when;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (freqEnd) osc.frequency.exponentialRampToValueAtTime(freqEnd, t + attack + decay);
  osc.detune.value = detune;
  env(g, t, peak, attack, decay);
  osc.connect(g);
  g.connect(dest ?? sfxGain!);
  osc.start(t);
  osc.stop(t + attack + decay + 0.05);
}

function noise(peak: number, attack: number, decay: number, when = 0, filterFreq = 800, q = 1) {
  const c = ensureCtx();
  const t = c.currentTime + when;
  const len = Math.ceil(c.sampleRate * (attack + decay + 0.05));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  const filt = c.createBiquadFilter();
  filt.type = "bandpass";
  filt.frequency.value = filterFreq;
  filt.Q.value = q;
  const g = c.createGain();
  env(g, t, peak, attack, decay);
  src.connect(filt);
  filt.connect(g);
  g.connect(sfxGain!);
  src.start(t);
  src.stop(t + attack + decay + 0.05);
}

/* ---- SFX ---- */

export function playCoin() {
  ensureCtx();
  const base = 1900 + Math.random() * 500;
  tone(base, "triangle", 0.3, 0.005, 0.12);
  tone(base * 1.5, "sine", 0.18, 0.005, 0.18, 0.015);
  tone(base * 2.01, "sine", 0.08, 0.005, 0.1, 0.03);
}

export function playGem() {
  ensureCtx();
  const base = 880 + Math.random() * 240;
  tone(base, "sine", 0.25, 0.008, 0.5);
  tone(base * 2, "sine", 0.15, 0.008, 0.45, 0.02);
  tone(base * 2.99, "sine", 0.06, 0.008, 0.4, 0.04);
}

export function playJewelry() {
  ensureCtx();
  const root = 660;
  [1, 1.25, 1.5, 2].forEach((r, i) => {
    tone(root * r, "triangle", 0.18, 0.008, 0.3, i * 0.06);
  });
}

export function playCombo(level: number) {
  ensureCtx();
  const f = 520 * Math.pow(1.12, Math.min(level, 10));
  tone(f, "square", 0.1, 0.005, 0.12);
  tone(f * 1.5, "sine", 0.08, 0.005, 0.16, 0.04);
}

export function playRoar() {
  ensureCtx();
  tone(140, "sawtooth", 0.5, 0.08, 1.6, 0, undefined, 0, 55);
  tone(95, "sawtooth", 0.45, 0.1, 1.8, 0.05, undefined, 12, 40);
  tone(200, "square", 0.18, 0.06, 1.1, 0, undefined, -8, 70);
  noise(0.4, 0.1, 1.6, 0, 350, 0.6);
  noise(0.25, 0.05, 0.9, 0.15, 900, 0.8);
}

export function playSnore() {
  ensureCtx();
  tone(70, "sine", 0.1, 0.4, 0.8, 0, musicGain!);
  noise(0.04, 0.4, 0.8, 0, 200, 0.5);
}

export function playFanfare() {
  ensureCtx();
  const seq = [523.25, 659.25, 783.99, 1046.5];
  seq.forEach((f, i) => {
    tone(f, "triangle", 0.22, 0.01, 0.35, i * 0.11);
    tone(f / 2, "sine", 0.12, 0.01, 0.35, i * 0.11);
  });
  tone(1318.5, "sine", 0.18, 0.01, 0.8, 0.46);
}

export function playClick() {
  ensureCtx();
  tone(700, "sine", 0.12, 0.005, 0.08);
  tone(1050, "sine", 0.06, 0.005, 0.1, 0.02);
}

/** Niveau supérieur atteint — crescendo triomphant */
export function playLevelUp() {
  ensureCtx();
  [392, 493.88, 587.33, 659.25, 783.99, 987.77].forEach((f, i) => {
    tone(f, "triangle", 0.2, 0.01, 0.22, i * 0.08);
    tone(f / 2, "sine", 0.1, 0.01, 0.22, i * 0.08);
  });
  tone(1046.5, "sine", 0.25, 0.01, 1.2, 0.52);
}

/** Haut-fait débloqué — petit carillon satisfaisant */
export function playAchievement() {
  ensureCtx();
  [880, 1108.73, 1318.5].forEach((f, i) => {
    tone(f, "sine", 0.18, 0.006, 0.3, i * 0.1);
  });
  tone(1760, "triangle", 0.12, 0.008, 0.5, 0.32);
}

/** Potion : bulle magique */
export function playPotion() {
  ensureCtx();
  tone(280, "sine", 0.2, 0.02, 0.3);
  tone(440, "sine", 0.15, 0.02, 0.4, 0.08);
  tone(660, "sine", 0.12, 0.02, 0.5, 0.16);
  noise(0.08, 0.05, 0.3, 0, 2000, 2);
}

/** Parchemin : écho mystique */
export function playScroll() {
  ensureCtx();
  tone(330, "triangle", 0.2, 0.03, 0.6);
  tone(495, "sine", 0.15, 0.03, 0.5, 0.1);
  tone(660, "triangle", 0.1, 0.03, 0.4, 0.2);
}

/** Dialogue : petit pop */
export function playDialogue() {
  ensureCtx();
  tone(520, "sine", 0.1, 0.005, 0.06);
  tone(780, "sine", 0.06, 0.005, 0.08, 0.03);
}

/* ---- Musique d'ambiance ---- */

const SCALE = [110, 130.81, 146.83, 164.81, 196, 220, 261.63, 293.66, 329.63, 392];
const MELODY_STEPS = [4, 6, 5, 7, 6, 4, 8, 7, 5, 6, 9, 7, 6, 5, 4, 3];

function scheduleBar(barIndex: number, barTime: number) {
  const c = ctx!;
  const beat = 0.55;

  if (barIndex % 2 === 0) {
    const droneFreq = barIndex % 8 < 4 ? 55 : 49;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "sine";
    osc.frequency.value = droneFreq;
    g.gain.setValueAtTime(0.0001, barTime);
    g.gain.exponentialRampToValueAtTime(0.14, barTime + 0.8);
    g.gain.exponentialRampToValueAtTime(0.0001, barTime + beat * 8);
    osc.connect(g);
    g.connect(musicGain!);
    osc.start(barTime);
    osc.stop(barTime + beat * 8 + 0.1);
    const osc2 = c.createOscillator();
    const g2 = c.createGain();
    osc2.type = "triangle";
    osc2.frequency.value = droneFreq * 2;
    osc2.detune.value = 6;
    g2.gain.setValueAtTime(0.0001, barTime);
    g2.gain.exponentialRampToValueAtTime(0.05, barTime + 1);
    g2.gain.exponentialRampToValueAtTime(0.0001, barTime + beat * 8);
    osc2.connect(g2);
    g2.connect(musicGain!);
    osc2.start(barTime);
    osc2.stop(barTime + beat * 8 + 0.1);
  }

  for (let i = 0; i < 4; i++) {
    if (Math.random() < 0.25) continue;
    const stepIdx = (barIndex * 4 + i) % MELODY_STEPS.length;
    const f = SCALE[MELODY_STEPS[stepIdx]];
    const t = barTime + i * beat;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "triangle";
    osc.frequency.value = f * 2;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + beat * 1.8);
    osc.connect(g);
    g.connect(musicGain!);
    osc.start(t);
    osc.stop(t + beat * 2);
    const osc3 = c.createOscillator();
    const g3 = c.createGain();
    osc3.type = "sine";
    osc3.frequency.value = f * 4;
    g3.gain.setValueAtTime(0.0001, t + 0.012);
    g3.gain.exponentialRampToValueAtTime(0.04, t + 0.03);
    g3.gain.exponentialRampToValueAtTime(0.0001, t + beat);
    osc3.connect(g3);
    g3.connect(musicGain!);
    osc3.start(t + 0.012);
    osc3.stop(t + beat + 0.1);
  }
}

export function startMusic() {
  const c = ensureCtx();
  if (musicOn) return;
  musicOn = true;
  let bar = 0;
  let nextBarTime = c.currentTime + 0.1;
  const beat = 0.55;
  const barLen = beat * 4;

  const tick = () => {
    if (!musicOn) return;
    while (nextBarTime < c.currentTime + barLen * 2) {
      scheduleBar(bar, nextBarTime);
      bar++;
      nextBarTime += barLen;
    }
    musicTimer = window.setTimeout(tick, 400);
  };
  tick();
}

export function stopMusic() {
  musicOn = false;
  if (musicTimer) window.clearTimeout(musicTimer);
}
