'use client';

import { Fragment, useMemo, useSyncExternalStore } from 'react';
import { motion } from 'framer-motion';
import Garland, { Bauble, DecoDefs, Holly } from './Garland';
import MusicBox from './MusicBox';

/* ------------------------------------------------------------------ *
 *  ЭНД ЗАСНА УУ — бүх текст, огноо, байршил энэ нэг объектод байна.
 * ------------------------------------------------------------------ */
export const INVITE = {
  label: 'Гэр бүлийн',
  titleLines: ['Шинэ жилийн', 'үдэшлэг'],
  message: 'Шинэ оны анхны өдрийг гэр бүлээрээ хамтдаа тэмдэглэцгээе!',
  /** ISO огноо — тоолуур үүнээс тоолно */
  dateISO: '2027-01-01T16:00:00+08:00',
  dateText: '2027.01.01',
  weekday: 'Баасан гараг',
  timeText: '16:00',
  timeSub: 'Орой',
  dressCode: 'Гоёлын',
  venue: 'Clubhouse Ulaanbaatar Karaoke',
  room: 'Penthouse өрөө',
  building: 'SANSAR Center, 6 давхар',
  venueDetail: 'Хороолол, APEX их дэлгүүрийн зүүн талд',
  /** Google Maps холбоос — хоосон бол "газрын зураг" холбоос харагдахгүй */
  mapUrl: 'https://maps.app.goo.gl/uTBpcY4KfN9x5L4p6',
  mapText: 'Газрын зураг харах',
  doneText: 'Шинэ оны мэнд хүргэе!',
} as const;

/* --------------------------- countdown ---------------------------- */

// Одоогийн цаг (секундээр) — секунд бүр шинэчлэгдэнэ.
const subscribeClock = (cb: () => void) => {
  const id = setInterval(cb, 1000);
  return () => clearInterval(id);
};
const clockSnapshot = () => Math.floor(Date.now() / 1000) * 1000;
const serverClock = () => null;

function useCountdown(target: string) {
  const targetMs = useMemo(() => new Date(target).getTime(), [target]);
  // hydration-safe: серверт null, mount хийсний дараа л тоо гарна
  const now = useSyncExternalStore(subscribeClock, clockSnapshot, serverClock);
  if (now === null) return null;

  const diff = Math.max(0, targetMs - now);
  const s = Math.floor(diff / 1000);
  return {
    done: diff === 0,
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
  };
}

/* ------------------------------ icons ----------------------------- */

const iconProps = {
  width: 20,
  height: 20,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

const Icon = {
  calendar: (
    <svg {...iconProps}>
      <rect x="3.5" y="5" width="17" height="15" rx="2" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </svg>
  ),
  clock: (
    <svg {...iconProps}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  ),
  pin: (
    <svg {...iconProps}>
      <path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.4" />
    </svg>
  ),
};

/** Ornamental divider under the title. */
function Flourish() {
  return (
    <svg viewBox="0 0 240 16" className="w-[200px] text-[#b07a4f]" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round">
        <path d="M6 8H94" />
        <path d="M146 8H234" />
        <path d="M94 8c5-6 12-6 14-1s-5 6-7 2" />
        <path d="M146 8c-5-6-12-6-14-1s5 6 7 2" />
      </g>
      <path d="M120 2.5l5.5 5.5-5.5 5.5-5.5-5.5z" fill="currentColor" />
    </svg>
  );
}

/** Wrapped gift peeking out from behind the card (desktop). */
function Gift() {
  return (
    <svg viewBox="0 0 160 170" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="ig-giftshade" x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".25" />
          <stop offset=".35" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".3" />
        </linearGradient>
      </defs>
      <rect x="6" y="40" width="148" height="126" rx="4" fill="#b3172a" />
      <rect x="6" y="40" width="148" height="126" rx="4" fill="url(#ig-giftshade)" />
      {/* little snowflakes */}
      {[
        [30, 70], [110, 64], [44, 120], [128, 132], [70, 150], [24, 152], [134, 92],
      ].map(([x, y]) => (
        <path
          key={`${x}-${y}`}
          d={`M${x - 5} ${y}H${x + 5}M${x} ${y - 5}V${y + 5}M${x - 3.5} ${y - 3.5}l7 7M${x + 3.5} ${y - 3.5}l-7 7`}
          stroke="#f7d9d9"
          strokeWidth="1.3"
          strokeLinecap="round"
          opacity=".75"
        />
      ))}
      <rect x="66" y="40" width="28" height="126" fill="url(#ig-cap)" />
      <rect x="6" y="84" width="148" height="24" fill="url(#ig-cap)" opacity=".95" />
      {/* bow */}
      <path d="M80 42C58 10 24 14 34 34c6 12 30 10 46 8z" fill="#e8c46c" stroke="#9c7426" strokeWidth="1.5" />
      <path d="M80 42c22-32 56-28 46-8-6 12-30 10-46 8z" fill="#e8c46c" stroke="#9c7426" strokeWidth="1.5" />
      <circle cx="80" cy="42" r="9" fill="#f3d98f" stroke="#9c7426" strokeWidth="1.5" />
    </svg>
  );
}

/* ----------------------------- page ------------------------------- */

const fade = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0 },
};

const HANGING = [
  { side: 'left-[7%]', len: 150, r: 30, kind: 'gold' as const, delay: '-1s' },
  { side: 'right-[8%]', len: 210, r: 24, kind: 'red' as const, delay: '-3s' },
];

export default function Invitation() {
  const left = useCountdown(INVITE.dateISO);

  return (
    <div className="inv-root relative min-h-screen w-full overflow-hidden">
      <style>{`
        .inv-root {
          font-family: var(--font-mont), 'Montserrat', system-ui, sans-serif;
          background:
            radial-gradient(70% 55% at 50% 45%, #a51d2b 0%, rgba(165,29,43,0) 70%),
            radial-gradient(120% 90% at 50% 50%, #8a1421 0%, #5a0a13 100%);
        }
        .inv-serif { font-family: var(--font-serif), 'Prata', Georgia, serif; }
        .inv-paper {
          background-color: #f8f1e4;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .45 0 0 0 0 .32 0 0 0 0 .18 0 0 0 .09 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
          box-shadow: 0 50px 80px -30px rgba(30, 0, 4, .75), 0 18px 30px -18px rgba(30, 0, 4, .5);
        }
        .ig-light { animation: ig-twinkle 2.4s ease-in-out infinite; }
        @keyframes ig-twinkle { 0%, 100% { opacity: 1; } 50% { opacity: .45; } }
        .ig-swing { transform-origin: top center; animation: ig-swing 5s ease-in-out infinite alternate; }
        @keyframes ig-swing { from { transform: rotate(-4deg); } to { transform: rotate(4deg); } }
        @media (prefers-reduced-motion: reduce) {
          .ig-light, .ig-swing { animation: none !important; }
        }
      `}</style>

      <DecoDefs />
      <Garland position="top" />
      <Garland position="bottom" />
      <MusicBox />

      {/* hanging baubles on the sides (desktop) */}
      {HANGING.map((o) => (
        <div
          key={o.side}
          className={`ig-swing pointer-events-none absolute top-0 z-20 hidden lg:block ${o.side}`}
          style={{ animationDelay: o.delay }}
          aria-hidden="true"
        >
          <div className="mx-auto w-px bg-[#e8c46c]/70" style={{ height: o.len }} />
          <svg
            width={o.r * 2 + 4}
            height={o.r * 2 + 14}
            viewBox={`${-o.r - 2} ${-o.r - 12} ${o.r * 2 + 4} ${o.r * 2 + 14}`}
          >
            <Bauble x={0} y={0} r={o.r} kind={o.kind} />
          </svg>
        </div>
      ))}

      {/* content */}
      <div className="relative z-20 mx-auto flex min-h-screen w-full max-w-[580px] flex-col items-center px-4 pt-[clamp(118px,15vw,172px)] pb-[clamp(150px,17vw,200px)]">
        <motion.div
          initial="hidden"
          animate="show"
          transition={{ staggerChildren: 0.1, delayChildren: 0.15 }}
          className="relative w-full"
        >
          {/* gift behind the card (desktop) */}
          <div
            className="pointer-events-none absolute top-[30%] -right-[150px] z-0 hidden h-[190px] w-[180px] rotate-[8deg] md:block"
            aria-hidden="true"
          >
            <Gift />
          </div>

          {/* paper card */}
          <motion.article
            variants={fade}
            className="inv-paper relative z-10 w-full px-6 pt-14 pb-10 text-center text-[#6b3a26] sm:px-10 sm:pt-16"
          >
            {/* thin gold inner frame */}
            <span className="pointer-events-none absolute inset-3 border border-[#c9a26a]/50" aria-hidden="true" />

            <p className="text-[12px] font-medium tracking-[0.38em] text-[#9b6b4e] uppercase">
              {INVITE.label}
            </p>

            <h1 className="inv-serif mt-3 text-[clamp(1.75rem,7.6vw,2.85rem)] leading-[1.1] tracking-[0.02em] text-[#8a3a1d] uppercase">
              {INVITE.titleLines.map((l) => (
                <span key={l} className="block">
                  {l}
                </span>
              ))}
            </h1>

            <div className="mt-4 flex justify-center">
              <Flourish />
            </div>

            <p className="mx-auto mt-6 max-w-[320px] text-[clamp(1rem,4.3vw,1.15rem)] leading-relaxed">
              {INVITE.message}
            </p>

            {/* date | time */}
            <div className="mt-8 flex items-stretch justify-center gap-5 sm:gap-7">
              {[
                { icon: Icon.calendar, value: INVITE.dateText, sub: INVITE.weekday },
                { icon: Icon.clock, value: INVITE.timeText, sub: INVITE.timeSub },
              ].map((d, i) => (
                <Fragment key={d.value}>
                  {i > 0 && <span className="w-px bg-[#c9a26a]/60" aria-hidden="true" />}
                  <div className="flex flex-col items-center">
                    <span className="flex items-center gap-2 text-[clamp(1.1rem,4.8vw,1.35rem)] font-bold text-[#8a3a1d]">
                      <span className="text-[#b07a4f]">{d.icon}</span>
                      {d.value}
                    </span>
                    <span className="mt-1 text-[11px] font-medium tracking-[0.2em] text-[#a8775c] uppercase">
                      {d.sub}
                    </span>
                  </div>
                </Fragment>
              ))}
            </div>

            {/* dress code */}
            <p className="mt-8 text-[15px]">
              <span className="font-semibold text-[#8a3a1d]">Хувцаслалт:</span> {INVITE.dressCode}
            </p>

            {/* location */}
            <div className="mx-auto mt-7 max-w-[360px] rounded-2xl border border-[#c9a26a]/70 px-5 py-4">
              <p className="text-[clamp(1rem,4.3vw,1.1rem)] font-semibold text-balance text-[#8a3a1d]">
                <span className="mr-1.5 inline-block align-[-4px] text-[#b07a4f]">{Icon.pin}</span>
                {INVITE.venue}
              </p>
              <p className="mt-2">
                <span className="inline-block rounded-full bg-[#8a3a1d]/10 px-3 py-1 text-[12px] font-bold tracking-[0.12em] text-[#8a3a1d] uppercase">
                  {INVITE.room}
                </span>
              </p>
              <p className="mt-2.5 text-[14px] font-medium text-[#6b3a26]">{INVITE.building}</p>
              <p className="mt-0.5 text-[13px] text-[#8d6450]">{INVITE.venueDetail}</p>
              {INVITE.mapUrl && (
                <a
                  href={INVITE.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#8a3a1d] px-6 py-3 text-[13px] font-semibold tracking-[0.06em] text-[#fbefd9] uppercase shadow-[0_10px_20px_-10px_rgba(90,20,5,.8)] transition-[background-color,transform] duration-200 hover:-translate-y-0.5 hover:bg-[#a4461f] active:translate-y-0"
                >
                  {Icon.pin}
                  {INVITE.mapText}
                </a>
              )}
            </div>
          </motion.article>

          {/* holly + baubles on the card's corners */}
          <svg
            viewBox="0 0 150 120"
            className="pointer-events-none absolute -right-5 -bottom-10 z-20 w-[120px] sm:-right-10 sm:w-[160px]"
            aria-hidden="true"
          >
            <Holly x={52} y={62} rot={-35} s={1.2} />
            <Bauble x={96} y={70} r={30} kind="gold" />
            <Bauble x={56} y={92} r={20} kind="red" />
          </svg>
          <svg
            viewBox="0 0 120 100"
            className="pointer-events-none absolute -top-8 -left-5 z-20 w-[90px] sm:-left-9 sm:w-[120px]"
            aria-hidden="true"
          >
            <Holly x={60} y={52} rot={20} s={1.15} />
          </svg>
        </motion.div>

        {/* countdown */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-14 w-full text-center text-[#fbe9c6]"
        >
          {left?.done ? (
            <p className="inv-serif text-3xl">{INVITE.doneText}</p>
          ) : (
            <>
              <p className="text-[11px] font-medium tracking-[0.3em] text-[#fbe9c6]/75 uppercase">
                Үдэшлэг эхлэхэд
              </p>
              <div className="mt-3 flex items-start justify-center gap-1 sm:gap-3">
                {[
                  { v: left?.days, l: 'Өдөр' },
                  { v: left?.hours, l: 'Цаг' },
                  { v: left?.minutes, l: 'Минут' },
                  { v: left?.seconds, l: 'Секунд' },
                ].map((c, i) => (
                  <Fragment key={c.l}>
                    {i > 0 && (
                      <span
                        className="inv-serif text-[clamp(1.5rem,6.5vw,2rem)] leading-none text-[#fbe9c6]/40"
                        aria-hidden="true"
                      >
                        :
                      </span>
                    )}
                    <div className="w-16 sm:w-20">
                      <div className="inv-serif text-[clamp(1.8rem,8vw,2.4rem)] leading-none tabular-nums">
                        {left ? String(c.v).padStart(2, '0') : '--'}
                      </div>
                      <div className="mt-2 text-[10px] tracking-[0.18em] text-[#fbe9c6]/60 uppercase">{c.l}</div>
                    </div>
                  </Fragment>
                ))}
              </div>
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
}
