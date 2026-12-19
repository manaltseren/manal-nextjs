import { readFileSync } from 'node:fs';
import { ImageResponse } from 'next/og';
import sharp from 'sharp';
import {
  DECO,
  H,
  LEAF,
  NEEDLE_COLORS,
  PINE,
  W,
  bulbs,
  wirePath,
  type BaubleKind,
} from '@/components/invite/Garland';

// Social-share image for /invite (1200×630) — the same red / cream-paper /
// pine-garland look as the page, so Messenger & Facebook show the invitation
// instead of the portfolio card. satori can't draw the SVG gradients itself,
// so every decoration is an SVG string embedded as a data-URI <img>.
export const runtime = 'nodejs';
export const alt = 'Шинэ жилийн үдэшлэг — Гэр бүлийн урилга';
export const size = { width: 1200, height: 630 };
// JPEG, not PNG: the PNG is ~575 KB and Messenger's scraper silently drops
// large previews (the Facebook debugger accepts it). As JPEG it's ~110 KB.
export const contentType = 'image/jpeg';

const BROWN = '#8a3a1d';
const MUTED = '#9b6b4e';

/* ---------------------------- svg pieces ---------------------------- */

const DEFS = `<defs>
  <radialGradient id="g" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff7d6"/><stop offset=".25" stop-color="#f0cf7a"/><stop offset=".62" stop-color="#c08f30"/><stop offset="1" stop-color="#6e4b10"/></radialGradient>
  <radialGradient id="r" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ffb4a8"/><stop offset=".28" stop-color="#e2343e"/><stop offset=".66" stop-color="#a1121f"/><stop offset="1" stop-color="#4a050a"/></radialGradient>
  <radialGradient id="c" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fffaf0"/><stop offset=".3" stop-color="#ebdfc6"/><stop offset=".68" stop-color="#b8a37e"/><stop offset="1" stop-color="#62523a"/></radialGradient>
  <linearGradient id="cap" x1="0" x2="1"><stop offset="0" stop-color="#7a5a1c"/><stop offset=".5" stop-color="#f3d98f"/><stop offset="1" stop-color="#7a5a1c"/></linearGradient>
  <radialGradient id="berry" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#ff9a8c"/><stop offset=".4" stop-color="#d0202c"/><stop offset="1" stop-color="#5e0710"/></radialGradient>
  <linearGradient id="leaf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f8f4c"/><stop offset=".5" stop-color="#1f5f2e"/><stop offset="1" stop-color="#103a1b"/></linearGradient>
  <radialGradient id="glow"><stop offset="0" stop-color="#fff1c2" stop-opacity=".95"/><stop offset=".3" stop-color="#ffd27a" stop-opacity=".45"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
</defs>`;

const FILL: Record<BaubleKind, string> = { gold: 'g', red: 'r', champagne: 'c' };

const bauble = (x: number, y: number, r: number, kind: BaubleKind) => {
  const hx = x - r * 0.36;
  const hy = y - r * 0.42;
  return `<rect x="${x - r * 0.22}" y="${y - r * 1.26}" width="${r * 0.44}" height="${r * 0.32}" rx="1.5" fill="url(#cap)"/>
<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${FILL[kind]})"/>
<ellipse cx="${hx}" cy="${hy}" rx="${r * 0.24}" ry="${r * 0.12}" fill="#fff" opacity=".6" transform="rotate(-38 ${hx} ${hy})"/>`;
};

const holly = (x: number, y: number, rot: number, s: number) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${[-28, 152, 68]
    .map(
      (a) =>
        `<g transform="rotate(${a})"><path d="${LEAF}" fill="url(#leaf)" stroke="#0c2e15" stroke-width=".6"/><path d="M3 0L42 0" stroke="#6fae6a" stroke-width=".9" opacity=".8"/></g>`,
    )
    .join('')}${[
    [0, 0],
    [9, -5],
    [7, 8],
  ]
    .map(([bx, by]) => `<circle cx="${bx}" cy="${by}" r="6" fill="url(#berry)"/><circle cx="${bx - 2}" cy="${by - 2}" r="1.6" fill="#fff" opacity=".7"/>`)
    .join('')}</g>`;

function garland(position: 'top' | 'bottom', width: number, height: number) {
  const pine = PINE[position];
  const deco = DECO[position];
  const body = [
    `<path d="${pine.stems}" stroke="#3b2a17" stroke-width="3" stroke-linecap="round"/>`,
    ...pine.needles.map(
      (d, i) => `<path d="${d}" stroke="${NEEDLE_COLORS[i]}" stroke-width="2.4" stroke-linecap="round"/>`,
    ),
    ...deco.holly.map((h) => holly(h.x, h.y, h.rot, h.s)),
    ...deco.baubles.map((b) => bauble(b.x, b.y, b.r, b.kind)),
    `<path d="${wirePath(deco.wire)}" fill="none" stroke="#1d1a10" stroke-width="1.6" opacity=".8"/>`,
    ...bulbs(deco.wire).map(
      ([x, y]) => `<circle cx="${x}" cy="${y}" r="20" fill="url(#glow)"/><circle cx="${x}" cy="${y}" r="4.2" fill="#fff4cf"/>`,
    ),
  ].join('');
  // satori stretches an <img> to its box and ignores "slice", so crop the
  // viewBox to the strip's exact aspect ratio instead (full width, top or bottom).
  const vh = (W * height) / width;
  const y0 = position === 'top' ? 0 : H - vh;
  // Fade the cut edge out so needles and lights don't end in a hard line.
  const solid = position === 'top' ? y0 + vh * 0.7 : y0 + vh * 0.3;
  const clear = position === 'top' ? y0 + vh : y0;
  const fade = `<linearGradient id="fade" gradientUnits="userSpaceOnUse" x1="0" y1="${solid}" x2="0" y2="${clear}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="m" maskUnits="userSpaceOnUse" x="-100" y="${y0}" width="${W + 200}" height="${vh}"><rect x="-100" y="${y0}" width="${W + 200}" height="${vh}" fill="url(#fade)"/></mask>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 ${y0} ${W} ${vh}">${DEFS}<defs>${fade}</defs><g mask="url(#m)">${body}</g></svg>`;
}

const corner = (inner: string, vw: number, vh: number, w: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${(w * vh) / vw}" viewBox="0 0 ${vw} ${vh}">${DEFS}${inner}</svg>`;

const FLOURISH = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="16" viewBox="0 0 240 16"><g fill="none" stroke="#b07a4f" stroke-width="1.2" stroke-linecap="round"><path d="M6 8H94"/><path d="M146 8H234"/><path d="M94 8c5-6 12-6 14-1s-5 6-7 2"/><path d="M146 8c-5-6-12-6-14-1s5 6 7 2"/></g><path d="M120 2.5l5.5 5.5-5.5 5.5-5.5-5.5z" fill="#b07a4f"/></svg>`;

const uri = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;

/* ------------------------------- image ------------------------------- */


export default async function Image() {
  const fonts = [
    // Each path must be a literal string: the bundler only resolves static
    // `new URL('./…', import.meta.url)` asset paths (a template literal made
    // all three point to the same file).
    {
      name: 'Prata',
      data: readFileSync(new URL('./fonts/Prata-Regular.ttf', import.meta.url)),
      weight: 400 as const,
      style: 'normal' as const,
    },
    {
      name: 'Montserrat',
      data: readFileSync(new URL('./fonts/Montserrat-Medium.ttf', import.meta.url)),
      weight: 500 as const,
      style: 'normal' as const,
    },
    {
      name: 'Montserrat',
      data: readFileSync(new URL('./fonts/Montserrat-Bold.ttf', import.meta.url)),
      weight: 700 as const,
      style: 'normal' as const,
    },
  ];

  const png = new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          fontFamily: 'Montserrat',
          backgroundImage: 'radial-gradient(circle at 50% 50%, #a51d2b 0%, #8a1421 45%, #5a0a13 100%)',
        }}
      >
        {/* paper card */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            position: 'relative',
            width: 720,
            marginTop: 26,
            padding: '46px 40px 42px',
            backgroundColor: '#f8f1e4',
            boxShadow: '0 30px 60px rgba(30, 0, 4, 0.55)',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 12,
              left: 12,
              right: 12,
              bottom: 12,
              border: '1px solid rgba(201, 162, 106, 0.55)',
            }}
          />
          <div style={{ fontSize: 17, fontWeight: 500, letterSpacing: 7, color: MUTED }}>
            ГЭР БҮЛИЙН
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              marginTop: 12,
              fontFamily: 'Prata',
              fontSize: 56,
              lineHeight: 1.12,
              color: BROWN,
            }}
          >
            <span>ШИНЭ ЖИЛИЙН</span>
            <span>ҮДЭШЛЭГ</span>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={uri(FLOURISH)} width={240} height={16} style={{ marginTop: 18 }} alt="" />
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              marginTop: 24,
              fontSize: 30,
              fontWeight: 700,
              color: BROWN,
            }}
          >
            <span>2027.01.01</span>
            <span style={{ width: 2, height: 30, margin: '0 26px', backgroundColor: 'rgba(201, 162, 106, 0.7)' }} />
            <span>ОРОЙ 16:00</span>
          </div>
          <div style={{ marginTop: 14, fontSize: 21, fontWeight: 700, color: BROWN }}>
            Clubhouse Ulaanbaatar Karaoke · Penthouse өрөө
          </div>
          <div style={{ marginTop: 6, fontSize: 18, fontWeight: 500, color: '#6b3a26' }}>
            SANSAR Center, 6 давхар · Хороолол
          </div>
        </div>

        {/* card-corner decorations */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={uri(corner(holly(60, 52, 20, 1.15), 120, 100, 120))}
          width={120}
          height={100}
          style={{ position: 'absolute', left: 220, top: 128 }}
          alt=""
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={uri(
            corner(holly(52, 62, -35, 1.2) + bauble(96, 70, 30, 'gold') + bauble(56, 92, 20, 'red'), 150, 120, 170),
          )}
          width={170}
          height={136}
          style={{ position: 'absolute', right: 180, bottom: 60 }}
          alt=""
        />

        {/* garlands, painted last so they sit over the card */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={uri(garland('top', 1200, 175))}
          width={1200}
          height={175}
          style={{ position: 'absolute', top: 0, left: 0 }}
          alt=""
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={uri(garland('bottom', 1200, 145))}
          width={1200}
          height={145}
          style={{ position: 'absolute', bottom: 0, left: 0 }}
          alt=""
        />
      </div>
    ),
    { ...size, fonts },
  );

  const jpeg = await sharp(Buffer.from(await png.arrayBuffer()))
    .jpeg({ quality: 85, mozjpeg: true })
    .toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { 'Content-Type': contentType } });
}
