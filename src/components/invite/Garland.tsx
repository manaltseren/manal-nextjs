/* Pine garland with baubles, holly and warm string lights — drawn as SVG.
 * All geometry comes from a seeded RNG at module load, so the server and the
 * client render identical markup (no hydration mismatch). */

export const W = 1000;
export const H = 230;

/* ------------------------------ helpers ------------------------------ */

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const r1 = (n: number) => Math.round(n * 10) / 10;

export const NEEDLE_COLORS = ['#0f3a1d', '#174a26', '#1f5c30', '#2a6e3b', '#3a834a'];

/** Pine needles hanging from the top edge (dir 1) or rising from the bottom (dir -1). */
function buildPine(seed: number, dir: 1 | -1) {
  const rand = rng(seed);
  const paths: string[][] = NEEDLE_COLORS.map(() => []);
  const stems: string[] = [];
  const baseY = dir === 1 ? -14 : H + 14;

  for (const front of [false, true]) {
    for (let x = -70; x < W + 70; x += 58 + rand() * 30) {
      const ang = (dir * Math.PI) / 2 + (rand() - 0.5) * 2.1;
      const len = (front ? 85 : 115) + rand() * 55;
      const bx = x + (rand() - 0.5) * 24;
      const ex = bx + Math.cos(ang) * len;
      const ey = baseY + Math.sin(ang) * len;
      stems.push(`M${r1(bx)} ${r1(baseY)}L${r1(ex)} ${r1(ey)}`);

      const n = Math.round(len / 5.2);
      for (let i = 2; i < n; i++) {
        const t = i / n;
        const px = bx + Math.cos(ang) * len * t;
        const py = baseY + Math.sin(ang) * len * t;
        const nl = (25 - 15 * t) * (0.8 + rand() * 0.4);
        for (const side of [-1, 1]) {
          const a = ang + side * (0.8 + rand() * 0.3);
          const ci = front ? 1 + Math.floor(rand() * 4) : Math.floor(rand() * 3);
          paths[ci].push(
            `M${r1(px)} ${r1(py)}L${r1(px + Math.cos(a) * nl)} ${r1(py + Math.sin(a) * nl)}`,
          );
        }
      }
    }
  }
  return { needles: paths.map((p) => p.join('')), stems: stems.join('') };
}

export const PINE = { top: buildPine(7, 1), bottom: buildPine(19, -1) };

export type BaubleKind = 'gold' | 'red' | 'champagne';
type Deco = {
  baubles: { x: number; y: number; r: number; kind: BaubleKind }[];
  holly: { x: number; y: number; rot: number; s: number }[];
  wire: [number, number][];
};

export const DECO: Record<'top' | 'bottom', Deco> = {
  top: {
    baubles: [
      { x: 95, y: 92, r: 34, kind: 'gold' },
      { x: 300, y: 112, r: 22, kind: 'red' },
      { x: 455, y: 72, r: 26, kind: 'gold' },
      { x: 610, y: 118, r: 20, kind: 'champagne' },
      { x: 770, y: 98, r: 36, kind: 'gold' },
      { x: 920, y: 78, r: 24, kind: 'red' },
    ],
    holly: [
      { x: 205, y: 62, rot: 10, s: 1.25 },
      { x: 545, y: 86, rot: -20, s: 1.1 },
      { x: 860, y: 58, rot: 25, s: 1.3 },
    ],
    wire: [[-20, 70], [80, 118], [180, 96], [280, 138], [380, 104], [480, 132], [580, 98], [680, 136], [780, 108], [880, 132], [1020, 96]],
  },
  bottom: {
    baubles: [
      { x: 70, y: 150, r: 38, kind: 'gold' },
      { x: 250, y: 168, r: 24, kind: 'red' },
      { x: 400, y: 150, r: 28, kind: 'champagne' },
      { x: 640, y: 158, r: 32, kind: 'gold' },
      { x: 800, y: 172, r: 22, kind: 'red' },
      { x: 945, y: 148, r: 34, kind: 'gold' },
    ],
    holly: [
      { x: 160, y: 176, rot: -15, s: 1.3 },
      { x: 520, y: 168, rot: 15, s: 1.15 },
      { x: 880, y: 182, rot: -30, s: 1.2 },
    ],
    wire: [[-20, 150], [90, 112], [190, 138], [290, 104], [390, 128], [490, 100], [590, 126], [690, 100], [790, 130], [890, 106], [1020, 134]],
  },
};

export const wirePath = (pts: [number, number][]) =>
  pts
    .map(([x, y], i) => {
      if (i === 0) return `M${x} ${y}`;
      const [px, py] = pts[i - 1];
      return `Q${(px + x) / 2} ${Math.max(py, y) + 16} ${x} ${y}`;
    })
    .join('');

/** Bulbs at every wire point and halfway between them. */
export const bulbs = (pts: [number, number][]) =>
  pts.flatMap(([x, y], i) => {
    if (i === 0) return [[x, y]];
    const [px, py] = pts[i - 1];
    return [
      [(px + x) / 2, Math.max(py, y) + 8],
      [x, y],
    ];
  });

/* --------------------------- shared defs --------------------------- */

/** Gradients used by every decoration. Rendered once on the page. */
export function DecoDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        <radialGradient id="ig-gold" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#fff7d6" />
          <stop offset=".25" stopColor="#f0cf7a" />
          <stop offset=".62" stopColor="#c08f30" />
          <stop offset="1" stopColor="#6e4b10" />
        </radialGradient>
        <radialGradient id="ig-red" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#ffb4a8" />
          <stop offset=".28" stopColor="#e2343e" />
          <stop offset=".66" stopColor="#a1121f" />
          <stop offset="1" stopColor="#4a050a" />
        </radialGradient>
        <radialGradient id="ig-champagne" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset=".3" stopColor="#ebdfc6" />
          <stop offset=".68" stopColor="#b8a37e" />
          <stop offset="1" stopColor="#62523a" />
        </radialGradient>
        <linearGradient id="ig-cap" x1="0" x2="1">
          <stop offset="0" stopColor="#7a5a1c" />
          <stop offset=".5" stopColor="#f3d98f" />
          <stop offset="1" stopColor="#7a5a1c" />
        </linearGradient>
        <radialGradient id="ig-berry" cx="35%" cy="30%" r="70%">
          <stop offset="0" stopColor="#ff9a8c" />
          <stop offset=".4" stopColor="#d0202c" />
          <stop offset="1" stopColor="#5e0710" />
        </radialGradient>
        <linearGradient id="ig-leaf" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3f8f4c" />
          <stop offset=".5" stopColor="#1f5f2e" />
          <stop offset="1" stopColor="#103a1b" />
        </linearGradient>
        <radialGradient id="ig-glow">
          <stop offset="0" stopColor="#fff1c2" stopOpacity=".95" />
          <stop offset=".3" stopColor="#ffd27a" stopOpacity=".45" />
          <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  );
}

/* ---------------------------- pieces ---------------------------- */

export function Bauble({ x, y, r, kind }: { x: number; y: number; r: number; kind: BaubleKind }) {
  return (
    <g>
      <rect x={x - r * 0.22} y={y - r - r * 0.26} width={r * 0.44} height={r * 0.32} rx={1.5} fill="url(#ig-cap)" />
      <circle cx={x} cy={y} r={r} fill={`url(#ig-${kind})`} />
      <ellipse
        cx={x - r * 0.36}
        cy={y - r * 0.42}
        rx={r * 0.24}
        ry={r * 0.12}
        fill="#fff"
        opacity=".6"
        transform={`rotate(-38 ${x - r * 0.36} ${y - r * 0.42})`}
      />
    </g>
  );
}

export const LEAF =
  'M0 0C6 -7 10 -4 14 -10C17 -4 23 -10 27 -9C28 -3 34 -7 37 -6C38 -1 43 -2 46 0C43 2 38 1 37 6C34 7 28 3 27 9C23 10 17 4 14 10C10 4 6 7 0 0Z';

export function Holly({ x, y, rot, s }: { x: number; y: number; rot: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {[-28, 152, 68].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <path d={LEAF} fill="url(#ig-leaf)" stroke="#0c2e15" strokeWidth=".6" />
          <path d="M3 0L42 0" stroke="#6fae6a" strokeWidth=".9" opacity=".8" />
        </g>
      ))}
      {[
        [0, 0],
        [9, -5],
        [7, 8],
      ].map(([bx, by]) => (
        <g key={`${bx}${by}`}>
          <circle cx={bx} cy={by} r={6} fill="url(#ig-berry)" />
          <circle cx={bx - 2} cy={by - 2} r={1.6} fill="#fff" opacity=".7" />
        </g>
      ))}
    </g>
  );
}

/* ---------------------------- garland ---------------------------- */

/**
 * The garland is drawn once as a <symbol> and shown at its natural aspect
 * ratio (never cropped top/bottom). Wide screens get mirrored copies on both
 * sides; mirroring makes the light wire meet seamlessly at each seam.
 */
export default function Garland({ position }: { position: 'top' | 'bottom' }) {
  const pine = PINE[position];
  const deco = DECO[position];
  const id = `ig-garland-${position}`;
  return (
    <div
      className={`pointer-events-none absolute inset-x-0 z-30 flex h-[clamp(140px,16vw,200px)] justify-center overflow-hidden ${
        position === 'top' ? 'top-0' : 'bottom-0'
      }`}
      aria-hidden="true"
    >
      <svg width="0" height="0" className="absolute">
        <symbol id={id} viewBox={`0 0 ${W} ${H}`}>
          <path d={pine.stems} stroke="#3b2a17" strokeWidth="3" strokeLinecap="round" />
          {pine.needles.map((d, i) => (
            <path key={i} d={d} stroke={NEEDLE_COLORS[i]} strokeWidth="2.4" strokeLinecap="round" />
          ))}

          {deco.holly.map((h) => (
            <Holly key={`${h.x}`} {...h} />
          ))}
          {deco.baubles.map((b) => (
            <Bauble key={`${b.x}`} {...b} />
          ))}

          {/* string lights */}
          <path d={wirePath(deco.wire)} fill="none" stroke="#1d1a10" strokeWidth="1.6" opacity=".8" />
          {bulbs(deco.wire).map(([x, y], i) => (
            <g key={i} className="ig-light" style={{ animationDelay: `${(i % 5) * 0.45}s` }}>
              <circle cx={x} cy={y} r={20} fill="url(#ig-glow)" />
              <circle cx={x} cy={y} r={4.2} fill="#fff4cf" />
            </g>
          ))}
        </symbol>
      </svg>

      {[true, false, true].map((mirror, i) => (
        <svg
          key={i}
          viewBox={`0 0 ${W} ${H}`}
          className="aspect-[1000/230] h-full shrink-0"
          style={mirror ? { transform: 'scaleX(-1)' } : undefined}
        >
          <use href={`#${id}`} width={W} height={H} />
        </svg>
      ))}
    </div>
  );
}
