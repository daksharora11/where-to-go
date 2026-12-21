import type { Listing } from './planner';
import type { Locality } from './localities';

// Illustrated covers. Every place, party and neighbourhood gets its own picture, drawn in code,
// so there are no photo licences to worry about. Real photos can replace these later.
const INK = '#0E0B16', CREAM = '#F4F1EA', RED = '#E5383B', GOLD = '#FFC857';
type Pal = [string, string];
const PALS: Record<string, Pal[]> = {
  Food: [['#FF8A3D', '#FF3D9A'], ['#FFD23D', '#FF8A3D'], ['#FF3D9A', '#8B5CFF']],
  Activity: [['#C6FF3D', '#35E0FF'], ['#35E0FF', '#8B5CFF'], ['#C6FF3D', '#2FBF71']],
  'Night out': [['#8B5CFF', '#FF3D9A'], ['#4A2BA8', '#8B5CFF'], ['#FF3D9A', '#35E0FF']],
  Shop: [['#35E0FF', '#C6FF3D'], ['#FFD23D', '#FF3D9A'], ['#8B5CFF', '#35E0FF']],
};
const GENRE: Record<string, Pal> = {
  Afrobeats: ['#FFB020', '#FF3D3D'], 'Bollywood & Punjabi': ['#FF3D9A', '#FFB020'], Techno: ['#35E0FF', '#4A2BA8'], House: ['#8B5CFF', '#35E0FF'],
  'Hip hop & R&B': ['#C6FF3D', '#8B5CFF'], Latin: ['#FF3D3D', '#FFB020'], 'Dancehall & Caribbean': ['#2FBF71', '#FFD23D'], Electronic: ['#35E0FF', '#FF3D9A'], 'Open format': ['#FF3D9A', '#8B5CFF'],
};
const LOC_PALS: Pal[] = [['#8B5CFF', '#FF3D9A'], ['#35E0FF', '#8B5CFF'], ['#FF8A3D', '#FF3D9A'], ['#C6FF3D', '#35E0FF'], ['#FF3D9A', '#FFD23D'], ['#4A2BA8', '#35E0FF'], ['#FFD23D', '#FF8A3D'], ['#35E0FF', '#2FBF71']];

export function hash(s: string) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
const has = (t: string, ...w: string[]) => w.some((x) => t.includes(x));
type Scene = (a: string, b: string) => React.ReactElement;

// Scenes are drawn in a 100 by 100 box and centred by Cover.
const Steam = ({ x = 0 }: { x?: number }) => <path d={`M${34 + x} 40c-6-8 6-10 0-18M${50 + x} 40c-6-8 6-10 0-18M${66 + x} 40c-6-8 6-10 0-18`} stroke={CREAM} strokeWidth="4" fill="none" strokeLinecap="round" />;
const bowl: Scene = (a, b) => (<g>
  <Steam />
  <path d="M62 34L92 4M70 38L98 10" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
  <path d="M12 52h76a38 38 0 0 1-76 0z" fill={CREAM} /><path d="M12 52h76" stroke={INK} strokeWidth="3" />
  <path d="M26 64h48" stroke={b} strokeWidth="6" strokeLinecap="round" /><circle cx="36" cy="76" r="3" fill={a} /><circle cx="50" cy="78" r="3" fill={a} /><circle cx="64" cy="76" r="3" fill={a} />
  <rect x="38" y="88" width="24" height="6" rx="3" fill={INK} /></g>);
const cup: Scene = (a, b) => (<g>
  <Steam x={-2} />
  <path d="M74 50h6a11 11 0 0 1 0 24h-9" stroke={CREAM} strokeWidth="7" fill="none" />
  <path d="M20 46h56l-6 40a9 9 0 0 1-9 8H35a9 9 0 0 1-9-8z" fill={CREAM} /><path d="M24 62h48l-2 14H26z" fill={b} /><circle cx="48" cy="69" r="4" fill={a} />
  <ellipse cx="48" cy="97" rx="34" ry="4" fill={INK} opacity=".3" /></g>);
const cone: Scene = (a, b) => (<g>
  <path d="M30 50h40L50 96z" fill={GOLD} /><path d="M38 58l12 26M50 54l0 36M62 58l-12 26" stroke="#D98E2B" strokeWidth="2.5" />
  <circle cx="50" cy="40" r="22" fill={b} /><circle cx="50" cy="22" r="16" fill={CREAM} /><circle cx="50" cy="6" r="5" fill={RED} />
  <circle cx="40" cy="38" r="2.5" fill={CREAM} /><circle cx="58" cy="44" r="2.5" fill={CREAM} /><circle cx="46" cy="24" r="2" fill={a} /></g>);
const pizza: Scene = () => (<g>
  <path d="M50 94L10 22a62 62 0 0 1 80 0z" fill={GOLD} /><path d="M10 22a62 62 0 0 1 80 0" stroke="#D98E2B" strokeWidth="10" fill="none" strokeLinecap="round" />
  <circle cx="38" cy="40" r="7" fill={RED} /><circle cx="60" cy="36" r="7" fill={RED} /><circle cx="50" cy="62" r="7" fill={RED} /><circle cx="48" cy="46" r="2.5" fill="#3B7D3A" /><circle cx="56" cy="76" r="2.5" fill="#3B7D3A" /></g>);
const bowling: Scene = () => (<g>
  <circle cx="34" cy="64" r="26" fill={INK} /><circle cx="27" cy="54" r="3.6" fill={CREAM} /><circle cx="38" cy="51" r="3.6" fill={CREAM} /><circle cx="33" cy="62" r="3.6" fill={CREAM} />
  <g><path d="M72 8c7 0 9 7 7 12-2 6-5 8-5 15 0 6 5 10 5 16v6H65v-6c0-6 5-10 5-16 0-7-3-9-5-15-2-5 0-12 7-12z" fill={CREAM} /><rect x="66" y="22" width="12" height="4" fill={RED} /></g>
  <g transform="translate(14 22)"><path d="M72 8c7 0 9 7 7 12-2 6-5 8-5 15 0 6 5 10 5 16v6H65v-6c0-6 5-10 5-16 0-7-3-9-5-15-2-5 0-12 7-12z" fill={CREAM} opacity=".92" /><rect x="66" y="22" width="12" height="4" fill={RED} /></g></g>);
const pad: Scene = (a, b) => (<g>
  <rect x="8" y="30" width="84" height="44" rx="22" fill={INK} />
  <path d="M30 42v20M20 52h20" stroke={CREAM} strokeWidth="6" strokeLinecap="round" />
  <circle cx="66" cy="44" r="6" fill={a} /><circle cx="78" cy="54" r="6" fill={b} /><circle cx="66" cy="64" r="6" fill={CREAM} /><circle cx="54" cy="54" r="6" fill={RED} />
  <path d="M14 78h72" stroke={INK} strokeWidth="3" opacity=".3" /></g>);
const lock: Scene = (a) => (<g>
  <path d="M30 46V32a20 20 0 0 1 40 0v14" stroke={CREAM} strokeWidth="9" fill="none" />
  <rect x="20" y="44" width="60" height="46" rx="9" fill={CREAM} /><circle cx="50" cy="62" r="7" fill={INK} /><path d="M46 66h8l3 14H43z" fill={INK} />
  <rect x="26" y="50" width="48" height="5" rx="2.5" fill={a} opacity=".9" /></g>);
const target: Scene = (a, b) => (<g>
  <circle cx="46" cy="56" r="38" fill={CREAM} /><circle cx="46" cy="56" r="29" fill={b} /><circle cx="46" cy="56" r="20" fill={CREAM} /><circle cx="46" cy="56" r="11" fill={a} /><circle cx="46" cy="56" r="4" fill={RED} />
  <path d="M46 56L88 10" stroke={INK} strokeWidth="4" strokeLinecap="round" /><path d="M80 8l12 2-2 12z" fill={INK} /></g>);
const tree: Scene = (a, b) => (<g>
  <circle cx="78" cy="22" r="11" fill={GOLD} /><rect x="44" y="62" width="12" height="32" fill="#7A4B2A" />
  <circle cx="50" cy="40" r="26" fill={b} /><circle cx="34" cy="54" r="17" fill={a} /><circle cx="66" cy="54" r="17" fill={a} /><path d="M10 94h80" stroke={INK} strokeWidth="3" opacity=".35" /></g>);
const palette: Scene = (a, b) => (<g>
  <path d="M50 12C28 12 10 28 10 50s16 38 34 38c9 0 11-6 7-11s-2-11 7-11h14c13 0 18-9 18-17C90 28 72 12 50 12z" fill={CREAM} />
  <circle cx="30" cy="44" r="6" fill={a} /><circle cx="46" cy="30" r="6" fill={b} /><circle cx="66" cy="34" r="6" fill={RED} /><circle cx="76" cy="52" r="6" fill={INK} /></g>);
const disco: Scene = (a, b) => (<g>
  <path d="M50 0v22" stroke={CREAM} strokeWidth="3" />
  <circle cx="50" cy="50" r="30" fill={CREAM} />
  <g stroke={INK} strokeWidth="1.6" opacity=".4" fill="none"><ellipse cx="50" cy="50" rx="30" ry="12" /><ellipse cx="50" cy="50" rx="14" ry="30" /><path d="M20 50h60M26 34h48M26 66h48M50 20v60" /></g>
  <path d="M34 36l8-8 6 6-8 8z" fill={a} opacity=".9" /><path d="M58 56l8-6 5 7-8 6z" fill={b} opacity=".9" />
  <path d="M86 14l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill={CREAM} /><path d="M12 70l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill={CREAM} /></g>);
const cocktail: Scene = (a, b) => (<g>
  <path d="M16 18h68L50 58z" fill={CREAM} /><path d="M26 28h48L50 52z" fill={b} /><path d="M50 58v26" stroke={CREAM} strokeWidth="6" /><path d="M30 90h40" stroke={CREAM} strokeWidth="7" strokeLinecap="round" />
  <path d="M60 6L52 36" stroke={INK} strokeWidth="3" /><circle cx="61" cy="9" r="6" fill={a} /></g>);
const vinyl: Scene = (a) => (<g>
  <circle cx="46" cy="54" r="40" fill={INK} /><g fill="none" stroke={CREAM} strokeWidth="1.6" opacity=".3"><circle cx="46" cy="54" r="32" /><circle cx="46" cy="54" r="24" /><circle cx="46" cy="54" r="17" /></g>
  <circle cx="46" cy="54" r="11" fill={a} /><circle cx="46" cy="54" r="2.6" fill={INK} />
  <ellipse cx="82" cy="30" rx="8" ry="6" fill={CREAM} /><path d="M89 30V6l10 4" stroke={CREAM} strokeWidth="4" fill="none" strokeLinecap="round" /></g>);
const bags: Scene = (a, b) => (<g>
  <path d="M26 44v-8a12 12 0 0 1 24 0v8" stroke={CREAM} strokeWidth="5" fill="none" /><path d="M16 42h44l4 52H12z" fill={CREAM} /><circle cx="38" cy="66" r="9" fill={a} /><path d="M34 66l3 3 6-7" stroke={INK} strokeWidth="2.6" fill="none" />
  <path d="M62 50v-6a10 10 0 0 1 20 0v6" stroke={b} strokeWidth="5" fill="none" /><path d="M52 50h38l3 44H49z" fill={b} /><path d="M60 62h22" stroke={CREAM} strokeWidth="4" strokeLinecap="round" /></g>);
const storefront: Scene = (a, b) => (<g>
  <rect x="14" y="44" width="72" height="46" fill={CREAM} />
  <path d="M10 28h80l4 18H6z" fill={a} />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${10 + i * 16 + (i % 2 ? 0 : 0)} 28h8l-1 18h-8z`} fill={i % 2 ? CREAM : b} opacity=".95" />)}
  <rect x="22" y="56" width="26" height="20" fill={INK} opacity=".8" /><rect x="58" y="56" width="20" height="34" fill={b} /><circle cx="73" cy="74" r="2" fill={CREAM} /><path d="M10 92h80" stroke={INK} strokeWidth="3" opacity=".3" /></g>);

function pickScene(l: Pick<Listing, 'name' | 'type' | 'kind'>): Scene {
  const t = l.name.toLowerCase();
  if (l.kind === 'event') return vinyl;
  if (l.type === 'Food') return has(t, 'coffee', 'cafe', 'café', 'tea', 'arabica', 'bakery', 'espresso', 'qamaria', 'roast') ? cup : has(t, 'demetres', 'ice cream', 'gelato', 'creamery', 'yogurt', 'dessert', 'cake', 'sweet') ? cone : has(t, 'pizza', 'pizzeria', 'pizzaria') ? pizza : bowl;
  if (l.type === 'Activity') return has(t, 'bowl') ? bowling : has(t, 'escape', 'trapped', 'enigma', 'manor', 'omventure', 'locked', 'mystery') ? lock : has(t, 'axe', 'throw', 'batl', 'dart') ? target : has(t, 'park', 'trail', 'garden') ? tree : has(t, 'pottery', 'paint', 'art', 'studio', 'gallery', 'museum') ? palette : pad;
  if (l.type === 'Night out') return has(t, ' bar', 'pub', 'lounge', 'brewery', 'wine', 'cocktail', 'tavern', 'taproom') ? cocktail : disco;
  return has(t, 'mall', 'centre', 'center', 'shopping', 'outlet', 'plaza', 'market', 'district') ? storefront : bags;
}

type CoverListing = Pick<Listing, 'id' | 'name' | 'type' | 'kind'> & { music?: string | null };

/** A square thumbnail by default, or a wide banner. variant 0 to 2 gives different looks for a photo strip. */
export function Cover({ l, variant = 0, wide = false, className = '' }: { l: CoverListing; variant?: number; wide?: boolean; className?: string }) {
  const h = hash(l.id + l.name);
  const pals = PALS[l.type] ?? PALS.Food;
  const [a, b] = l.kind === 'event' && l.music && GENRE[l.music] ? (variant % 2 ? [GENRE[l.music][1], GENRE[l.music][0]] as Pal : GENRE[l.music]) : pals[(h + variant) % pals.length];
  const [W, H] = wide ? [320, 150] : [120, 120];
  const s = (wide ? 1.1 : 0.74) * (variant === 1 ? 1.5 : 1);
  const id = `c${h.toString(36)}${variant}${wide ? 'w' : 's'}`;
  const flip = variant === 2 ? -1 : 1;
  const cx = W / 2, cy = H / 2 + (variant === 1 ? 14 : 2);
  return (
    <svg className={`cover ${className}`} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${l.type} illustration`}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      <rect width={W} height={H} fill={`url(#${id})`} />
      <circle cx={W * ((h % 3) * 0.12 + 0.1)} cy={H * 0.18} r={H * 0.42} fill="#fff" opacity=".16" />
      <circle cx={W * 0.92} cy={H * 0.95} r={H * 0.46} fill={INK} opacity=".14" />
      <path d={`M${-W * 0.1} ${H * 0.9}L${W * 0.5} ${-H * 0.1}M${W * 0.3} ${H * 1.1}L${W * 0.95} ${H * 0.1}`} stroke="#fff" strokeWidth={H * 0.05} opacity=".14" />
      <ellipse cx={cx} cy={cy + 46 * s} rx={34 * s} ry={4.5 * s} fill={INK} opacity=".22" />
      <g transform={`translate(${cx - 50 * s * flip} ${cy - 50 * s}) scale(${s * flip} ${s})`}>{pickScene(l)(a, b)}</g>
    </svg>
  );
}

// Neighbourhood scenes, drawn in a 160 by 100 box.
const Windows = ({ x, y, cols, rows, gx = 8, gy = 9, c = INK, o = 0.55 }: { x: number; y: number; cols: number; rows: number; gx?: number; gy?: number; c?: string; o?: number }) =>
  <g fill={c} opacity={o}>{Array.from({ length: cols * rows }, (_, i) => <rect key={i} x={x + (i % cols) * gx} y={y + Math.floor(i / cols) * gy} width="4" height="5" />)}</g>;
const LOC_SCENES: Record<string, (a: string, b: string, seed: number) => React.ReactElement> = {
  mall: (a, b) => (<g>
    <rect x="8" y="44" width="144" height="42" fill={INK} opacity=".88" />
    <Windows x={18} y={52} cols={5} rows={2} gx={9} gy={12} c={GOLD} o={0.95} /><Windows x={102} y={52} cols={5} rows={2} gx={9} gy={12} c={GOLD} o={0.95} />
    <rect x="56" y="22" width="48" height="64" fill={CREAM} /><rect x="56" y="22" width="48" height="12" fill={b} /><rect x="56" y="34" width="48" height="3" fill={INK} opacity=".25" />
    <path d="M74 52v-3a6 6 0 0 1 12 0v3" stroke={INK} strokeWidth="2.4" fill="none" /><rect x="70" y="52" width="20" height="16" rx="2" fill={a} /><rect x="71" y="70" width="18" height="16" fill={INK} />
    <path d="M80 6v16" stroke={CREAM} strokeWidth="2.4" /><path d="M80 6h12l-4 4 4 4H80z" fill={a} /><path d="M4 86h152" stroke={INK} strokeWidth="4" opacity=".35" /></g>),
  market: (a, b) => (<g>
    {[0, 1, 2].map((i) => (<g key={i} transform={`translate(${10 + i * 48} 0)`}>
      <rect x="2" y="54" width="36" height="32" fill={CREAM} opacity=".95" /><path d="M0 36h40l4 18H-4z" fill={i % 2 ? b : a} />
      {[0, 1, 2, 3].map((k) => <path key={k} d={`M${k * 10 - 2} 36h5l${k % 2 ? 2 : -2} 18h-5z`} fill={CREAM} opacity=".9" />)}
      <circle cx="10" cy="76" r="4" fill={RED} /><circle cx="20" cy="78" r="4" fill={GOLD} /><circle cx="30" cy="76" r="4" fill="#3B7D3A" /></g>))}
    <path d="M0 18q40 14 80 0t80 0" stroke={CREAM} strokeWidth="1.6" fill="none" />{[10, 30, 50, 70, 90, 110, 130, 150].map((x, i) => <circle key={x} cx={x} cy={i % 2 ? 26 : 22} r="2.6" fill={GOLD} />)}
    <path d="M0 90h160" stroke={INK} strokeWidth="4" opacity=".3" /></g>),
  strip: (a, b, seed) => (<g>
    {[0, 1, 2, 3, 4].map((i) => { const hgt = 38 + ((seed >>> (i * 3)) % 4) * 8; const x = 6 + i * 29; const dark = i % 2 === 0; return (<g key={i}>
      <rect x={x} y={88 - hgt} width="27" height={hgt} fill={dark ? INK : CREAM} opacity={dark ? 0.88 : 1} /><rect x={x} y={88 - hgt} width="27" height="9" fill={i % 2 ? a : b} />
      <Windows x={x + 4} y={88 - hgt + 15} cols={3} rows={Math.max(1, Math.floor((hgt - 34) / 11))} gx={7} gy={10} c={dark ? GOLD : INK} o={dark ? 0.95 : 0.6} />
      <rect x={x + 9} y="72" width="9" height="16" fill={dark ? GOLD : INK} opacity={dark ? 0.9 : 0.75} /></g>); })}
    <path d="M152 88V30" stroke={CREAM} strokeWidth="2.4" /><circle cx="152" cy="28" r="5" fill={GOLD} /><path d="M2 88h156" stroke={INK} strokeWidth="4" opacity=".35" /></g>),
  skyline: (a, b, seed) => (<g>
    <circle cx="130" cy="24" r="11" fill={CREAM} opacity=".9" />
    {[0, 1, 2, 3, 4, 5].map((i) => { const hgt = 34 + ((seed >>> (i * 2)) % 6) * 7; const x = 4 + i * 26; const dark = i % 2 === 1; return (<g key={i}><rect x={x} y={88 - hgt} width="23" height={hgt} fill={dark ? INK : CREAM} opacity={dark ? 0.88 : 1} /><Windows x={x + 3} y={88 - hgt + 6} cols={3} rows={Math.floor((hgt - 8) / 9)} gx={6} gy={9} c={dark ? GOLD : INK} o={dark ? 0.95 : 0.55} /></g>); })}
    <path d="M80 88V8" stroke={CREAM} strokeWidth="3" /><ellipse cx="80" cy="32" rx="8" ry="4" fill={a} stroke={CREAM} strokeWidth="2" /><path d="M2 88h156" stroke={INK} strokeWidth="4" opacity=".35" /></g>),
  waterfront: (a, b) => (<g>
    <circle cx="116" cy="46" r="20" fill={GOLD} /><rect x="0" y="52" width="160" height="48" fill={b} opacity=".55" />
    <path d="M0 62q10-6 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0" stroke={CREAM} strokeWidth="3" fill="none" /><path d="M0 76q10-6 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0" stroke={CREAM} strokeWidth="3" fill="none" opacity=".7" />
    <path d="M44 52V20l22 32z" fill={CREAM} /><path d="M40 54h30l-4 8H44z" fill={INK} /><rect x="43" y="14" width="2.4" height="40" fill={INK} /><path d="M0 92h160" stroke={INK} strokeWidth="4" opacity=".3" /></g>),
  town: (a, b, seed) => (<g>
    {[0, 1, 2].map((i) => { const x = 10 + i * 36; return (<g key={i}><rect x={x} y="52" width="30" height="34" fill={CREAM} /><path d={`M${x - 3} 54L${x + 15} 34L${x + 33} 54z`} fill={i % 2 ? a : b} /><rect x={x + 11} y="66" width="9" height="20" fill={INK} opacity=".75" /><rect x={x + 4} y="58" width="6" height="6" fill={INK} opacity=".6" /><rect x={x + 21} y="58" width="6" height="6" fill={INK} opacity=".6" /></g>); })}
    <rect x="124" y="30" width="16" height="56" fill={CREAM} /><path d="M122 32L132 14l10 18z" fill={a} /><circle cx="132" cy="44" r="4" fill={INK} opacity=".6" /><circle cx="150" cy="70" r="12" fill="#3B7D3A" /><rect x="148" y="78" width="4" height="10" fill="#7A4B2A" />
    <path d="M4 86h152" stroke={INK} strokeWidth="4" opacity=".3" /></g>),
};

/** Banner picture for a neighbourhood tile or header. */
export function LocalityArt({ loc, className = '' }: { loc: Locality; className?: string }) {
  const h = hash(loc.id);
  const [a, b] = LOC_PALS[h % LOC_PALS.length];
  const id = `l${h.toString(36)}`;
  return (
    <svg className={`cover ${className}`} viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${loc.name} illustration`}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      <rect width="160" height="100" fill={`url(#${id})`} />
      <circle cx="20" cy="16" r="38" fill="#fff" opacity=".14" />
      {LOC_SCENES[loc.kind](a, b, h)}
    </svg>
  );
}

// Sports pictures, drawn in a 100 by 100 box.
const SPORT_ICONS: Record<string, () => React.ReactElement> = {
  hockey: () => (<g><path d="M26 14l30 54h-9L20 20z" fill={CREAM} /><path d="M50 68c6 0 20 0 26 6l-2 6H46z" fill={INK} /><path d="M74 20l-22 48" stroke={CREAM} strokeWidth="5" strokeLinecap="round" /><ellipse cx="30" cy="82" rx="12" ry="5" fill={INK} /><ellipse cx="30" cy="79" rx="12" ry="5" fill="#333" /></g>),
  futsal: () => (<g><circle cx="50" cy="50" r="32" fill={CREAM} /><path d="M50 36l13 9-5 15H42l-5-15z" fill={INK} /><path d="M50 36V20M63 45l15-5M58 60l9 13M42 60l-9 13M37 45l-15-5" stroke={INK} strokeWidth="3" /></g>),
  cricket: () => (<g><rect x="58" y="10" width="14" height="52" rx="4" transform="rotate(25 65 36)" fill={CREAM} /><rect x="70" y="52" width="6" height="26" rx="3" transform="rotate(25 73 65)" fill={INK} /><circle cx="30" cy="68" r="14" fill={RED} /><path d="M20 62q10 6 20 0M20 74q10-6 20 0" stroke={CREAM} strokeWidth="2" fill="none" /></g>),
  basketball: () => (<g><circle cx="50" cy="52" r="30" fill="#F28A2E" /><path d="M20 52h60M50 22v60M28 30q22 22 0 44M72 30q-22 22 0 44" stroke={INK} strokeWidth="2.6" fill="none" /><rect x="30" y="8" width="40" height="8" rx="2" fill={CREAM} /></g>),
  pickleball: () => (<g><rect x="22" y="12" width="40" height="50" rx="18" transform="rotate(-20 42 37)" fill={CREAM} /><rect x="42" y="56" width="9" height="28" rx="4" transform="rotate(-20 46 70)" fill={INK} /><circle cx="76" cy="66" r="12" fill={GOLD} />{[[72, 62], [78, 62], [75, 69], [80, 69], [71, 69]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.8" fill={INK} />)}</g>),
  bowling: () => (<g><circle cx="38" cy="64" r="22" fill={INK} /><circle cx="32" cy="58" r="3" fill="#444" /><circle cx="42" cy="56" r="3" fill="#444" /><circle cx="38" cy="66" r="3" fill="#444" /><path d="M72 18c-6 6-6 14 0 20l-2 30h14l-2-30c6-6 6-14 0-20z" fill={CREAM} /><path d="M71 30h14" stroke={RED} strokeWidth="3" /></g>),
  skating: () => (<g><path d="M28 20h16v34h28a8 8 0 0 1 8 8v6H28z" fill={CREAM} /><path d="M24 74h56" stroke={INK} strokeWidth="4" strokeLinecap="round" /><path d="M24 80q28 8 56 0" stroke={CREAM} strokeWidth="2.4" fill="none" /><circle cx="78" cy="22" r="3" fill={CREAM} /><circle cx="68" cy="14" r="2" fill={CREAM} /><circle cx="86" cy="34" r="2.4" fill={CREAM} /></g>),
  outdoors: () => (<g><path d="M8 80L38 28l20 34 12-18 22 36z" fill={INK} opacity=".85" /><path d="M32 40l6-10 6 10z" fill={CREAM} /><circle cx="76" cy="22" r="10" fill={GOLD} /><path d="M20 80h60" stroke={CREAM} strokeWidth="2" opacity=".6" /></g>),
};
export function SportArt({ sport, hue, className = '' }: { sport: string; hue: [string, string]; className?: string }) {
  const id = `sp${sport}`;
  const Icon = SPORT_ICONS[sport] ?? SPORT_ICONS.outdoors;
  return (
    <svg className={`cover ${className}`} viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${sport} illustration`}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={hue[0]} /><stop offset="1" stopColor={hue[1]} /></linearGradient></defs>
      <rect width="160" height="100" fill={`url(#${id})`} />
      <circle cx="20" cy="14" r="42" fill="#fff" opacity=".14" /><circle cx="150" cy="96" r="46" fill={INK} opacity=".14" />
      <g transform="translate(30 0)"><Icon /></g>
    </svg>
  );
}
