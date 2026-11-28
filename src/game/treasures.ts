export type TreasureType =
  | "coin"
  | "coinPile"
  | "ruby"
  | "emerald"
  | "sapphire"
  | "diamond"
  | "ring"
  | "crown"
  | "necklace"
  | "goblet"
  | "potion"
  | "scroll";

export type Category = "coins" | "gems" | "jewelry" | "special";

export interface TreasureInfo {
  value: number;
  label: string;
  desc: string;
  category: Category;
  weight: number;
  size: number;
  emoji: string;
}

export const TREASURE_INFO: Record<TreasureType, TreasureInfo> = {
  coin:     { value: 10,  label: "Pièce d'or",      desc: "Une pièce frappée du sceau de Brasérion.",                    category: "coins",   weight: 24, size: 34, emoji: "🪙" },
  coinPile: { value: 35,  label: "Tas de pièces",    desc: "Un amoncellement de pièces qui tinte à chaque pas.",          category: "coins",   weight: 12, size: 62, emoji: "💰" },
  ruby:     { value: 60,  label: "Rubis",            desc: "Rouge comme l'œil du dragon. Ne le faites pas briller…",      category: "gems",    weight: 9,  size: 38, emoji: "❤️" },
  emerald:  { value: 55,  label: "Émeraude",         desc: "Capturée dans les mines elfiques de l'Ouest.",                category: "gems",    weight: 9,  size: 38, emoji: "💚" },
  sapphire: { value: 65,  label: "Saphir",           desc: "Aussi bleu qu'un ciel sans dragon.",                          category: "gems",    weight: 8,  size: 38, emoji: "💙" },
  diamond:  { value: 120, label: "Diamant",          desc: "Indestructible et éblouissant. Brasérion y tient beaucoup.", category: "gems",    weight: 4,  size: 40, emoji: "💎" },
  ring:     { value: 80,  label: "Anneau d'or",      desc: "Un anneau royal volé à un roi… par le dragon.",               category: "jewelry", weight: 7,  size: 36, emoji: "💍" },
  crown:    { value: 200, label: "Couronne royale",   desc: "La couronne du roi Aldric III. Pièce de collection.",        category: "jewelry", weight: 3,  size: 56, emoji: "👑" },
  necklace: { value: 110, label: "Collier elfique",   desc: "Forgé par les elfes de Lunariel. Presque trop beau.",        category: "jewelry", weight: 5,  size: 48, emoji: "📿" },
  goblet:   { value: 90,  label: "Coupe sertie",     desc: "Une coupe de cérémonie incrustée de gemmes.",                 category: "jewelry", weight: 5,  size: 46, emoji: "🏆" },
  potion:   { value: 0,   label: "Élixir de silence", desc: "Réduit la jauge d'éveil de 40 points. Pratique !",           category: "special", weight: 3,  size: 38, emoji: "🧪" },
  scroll:   { value: 0,   label: "Parchemin doré",    desc: "Double la valeur de votre prochaine prise.",                 category: "special", weight: 3,  size: 38, emoji: "📜" },
};

export interface TreasureInstance {
  id: number;
  type: TreasureType;
  x: number;
  y: number;
  scale: number;
  rot: number;
  born: number;
  special?: boolean;
}

let nextId = 1;

const TYPES = Object.keys(TREASURE_INFO) as TreasureType[];
const TOTAL_WEIGHT = TYPES.reduce((s, t) => s + TREASURE_INFO[t].weight, 0);

export function randomType(rand: () => number = Math.random): TreasureType {
  let r = rand() * TOTAL_WEIGHT;
  for (const t of TYPES) {
    r -= TREASURE_INFO[t].weight;
    if (r <= 0) return t;
  }
  return "coin";
}

export function spawnTreasure(rand: () => number = Math.random): TreasureInstance {
  const type = randomType(rand);
  const x = 3 + rand() * 94;
  const centerLift = Math.cos(((x - 50) / 50) * Math.PI * 0.5) * 10;
  const y = 92 - rand() * (16 + centerLift);
  return {
    id: nextId++,
    type,
    x,
    y,
    scale: 0.85 + rand() * 0.45,
    rot: (rand() - 0.5) * 30,
    born: Date.now(),
    special: type === "potion" || type === "scroll",
  };
}

export function initialTreasures(count: number, seed = 1337): TreasureInstance[] {
  const rand = mulberry32(seed);
  return Array.from({ length: count }, () => spawnTreasure(rand));
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- Progression / niveaux ---------- */
export interface LevelInfo {
  level: number;
  name: string;
  xpNeeded: number;
  icon: string;
}

export const LEVELS: LevelInfo[] = [
  { level: 1,  name: "Chapardeur",           xpNeeded: 0,    icon: "🐭" },
  { level: 2,  name: "Pickpocket",            xpNeeded: 300,  icon: "🤏" },
  { level: 3,  name: "Cambrioleur",           xpNeeded: 800,  icon: "🥷" },
  { level: 4,  name: "Monte-en-l'air",        xpNeeded: 1800, icon: "🧗" },
  { level: 5,  name: "Maître-voleur",         xpNeeded: 3500, icon: "🎭" },
  { level: 6,  name: "Ombre Légendaire",      xpNeeded: 6000, icon: "👤" },
  { level: 7,  name: "Fantôme de la Guilde",  xpNeeded: 10000, icon: "👻" },
  { level: 8,  name: "Dieu du Larcin",        xpNeeded: 16000, icon: "⚡" },
];

export function getLevel(xp: number): LevelInfo {
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (xp >= LEVELS[i].xpNeeded) return LEVELS[i];
  }
  return LEVELS[0];
}

export function getProgress(xp: number): { current: LevelInfo; next: LevelInfo | null; pct: number } {
  const current = getLevel(xp);
  const idx = LEVELS.indexOf(current);
  const next = idx < LEVELS.length - 1 ? LEVELS[idx + 1] : null;
  if (!next) return { current, next: null, pct: 100 };
  const pct = ((xp - current.xpNeeded) / (next.xpNeeded - current.xpNeeded)) * 100;
  return { current, next, pct: Math.min(100, pct) };
}

/* ---------- Hauts-faits ---------- */
export interface Achievement {
  id: string;
  title: string;
  desc: string;
  icon: string;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first",       title: "Premier larcin",        desc: "Voler votre tout premier trésor.",              icon: "🎉" },
  { id: "combo5",      title: "Doigts agiles",         desc: "Atteindre un combo ×5.",                       icon: "✋" },
  { id: "combo10",     title: "Frénésie !",            desc: "Atteindre un combo ×10.",                      icon: "🔥" },
  { id: "gold1k",      title: "Petit magot",           desc: "Amasser 1 000 pièces d'or.",                   icon: "💰" },
  { id: "gold5k",      title: "Coffre plein",          desc: "Amasser 5 000 pièces d'or.",                   icon: "🏦" },
  { id: "gold10k",     title: "Fortune colossale",     desc: "Amasser 10 000 pièces d'or.",                  icon: "🤑" },
  { id: "gems10",      title: "Joaillier amateur",     desc: "Collecter 10 gemmes.",                         icon: "💎" },
  { id: "crown",       title: "Voleur de couronne",    desc: "Voler la couronne royale.",                    icon: "👑" },
  { id: "wake3",       title: "Insouciant",            desc: "Réveiller Brasérion 3 fois.",                  icon: "😬" },
  { id: "survive10",   title: "Neuf vies",             desc: "Survivre à 10 réveils du dragon.",             icon: "🐱" },
  { id: "potion",      title: "Alchimiste malin",      desc: "Utiliser un Élixir de silence.",               icon: "🧪" },
  { id: "scroll",      title: "Lecteur érudit",        desc: "Utiliser un Parchemin doré.",                  icon: "📜" },
  { id: "level5",      title: "Maître-voleur",         desc: "Atteindre le niveau 5.",                       icon: "🎭" },
  { id: "level8",      title: "Divinité du larcin",    desc: "Atteindre le niveau 8.",                       icon: "⚡" },
  { id: "collect50",   title: "Kleptomane",            desc: "Voler 50 trésors.",                            icon: "🧲" },
  { id: "collect200",  title: "Trou noir",             desc: "Voler 200 trésors.",                           icon: "🌀" },
];

/* ---------- Dialogues narratifs contextuels ---------- */
export interface StoryLine {
  trigger: string;
  speaker: "pipin" | "dragon" | "guilde";
  text: string;
}

export const STORY_LINES: StoryLine[] = [
  { trigger: "start",     speaker: "pipin",  text: "Bon… allons-y. Qu'est-ce qui pourrait mal tourner ?" },
  { trigger: "first",     speaker: "pipin",  text: "Ha ! Mon premier trésor ! La Guilde serait fière." },
  { trigger: "combo5",    speaker: "pipin",  text: "Mes doigts sont en feu ! Je suis le roi des pickpockets !" },
  { trigger: "combo10",   speaker: "guilde", text: "Impressionnant… mais n'oublie pas : l'excès de confiance est fatal." },
  { trigger: "gold1k",    speaker: "pipin",  text: "Mille pièces ! De quoi se payer une taverne… ou deux." },
  { trigger: "gold5k",    speaker: "guilde", text: "Tu deviens riche, Pipin. Méfie-toi… la cupidité a un prix." },
  { trigger: "gold10k",   speaker: "pipin",  text: "Dix mille ! Même les rois seraient jaloux !" },
  { trigger: "wake1",     speaker: "dragon", text: "*GRRRR*… Qui ose troubler mon sommeil millénaire ?!" },
  { trigger: "wake2",     speaker: "dragon", text: "ENCORE TOI ?! Je sens l'odeur d'un voleur de pièces…" },
  { trigger: "wake3",     speaker: "pipin",  text: "Il faudrait que je sois plus discret… ou plus rapide." },
  { trigger: "wake5",     speaker: "dragon", text: "JE T'AURAI UN JOUR, PETITE VERMINE FURTIVE !" },
  { trigger: "wake10",    speaker: "guilde", text: "10 réveils ? La Guilde est partagée entre l'admiration et la consternation." },
  { trigger: "crown",     speaker: "pipin",  text: "La couronne du roi Aldric III ! Ça, c'est du larcin de classe." },
  { trigger: "potion",    speaker: "pipin",  text: "Un élixir de silence… le dragon ne m'entendra même pas." },
  { trigger: "scroll",    speaker: "pipin",  text: "Un parchemin doré ! Mon prochain vol vaudra double !" },
  { trigger: "level3",    speaker: "guilde", text: "Bienvenue au rang de Cambrioleur, Pipin. Tu progresses." },
  { trigger: "level5",    speaker: "guilde", text: "Maître-voleur ! La Guilde te salue. Peu arrivent jusque-là." },
  { trigger: "level8",    speaker: "guilde", text: "Tu es devenu un Dieu du Larcin. Même les légendes parlent de toi." },
  { trigger: "diamond",   speaker: "pipin",  text: "Un diamant ! Brasérion va sentir celui-là… mais ça vaut le risque." },
];

export function getStoryLine(trigger: string): StoryLine | undefined {
  return STORY_LINES.find((s) => s.trigger === trigger);
}
