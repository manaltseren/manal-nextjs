'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/* ------------------------------------------------------------------ *
 *  Background music — a music-box "Jingle Bells" (public-domain tune)
 *  synthesised live with the Web Audio API: no audio file, no licence.
 *  Browsers block autoplay with sound, so it starts on the visitor's
 *  first tap / click / key press anywhere; the corner button toggles it.
 * ------------------------------------------------------------------ */

const BPM = 112;
const MASTER = 0.55;

// MIDI note numbers (G major)
const G = 67, A = 69, B = 71, C = 72, D = 74;

type Chord = 'G' | 'C' | 'D';
/** One 4-beat bar: its chord and the melody as [midi, beats]. */
const BARS: [Chord, [number, number][]][] = [
  ['G', [[B, 1], [B, 1], [B, 2]]],
  ['G', [[B, 1], [B, 1], [B, 2]]],
  ['G', [[B, 1], [D, 1], [G, 1.5], [A, 0.5]]],
  ['G', [[B, 4]]],
  ['C', [[C, 1], [C, 1], [C, 1.5], [C, 0.5]]],
  ['G', [[C, 1], [B, 1], [B, 1], [B, 0.5], [B, 0.5]]],
  ['D', [[B, 1], [A, 1], [A, 1], [B, 1]]],
  ['D', [[A, 2], [D, 2]]],
  ['G', [[B, 1], [B, 1], [B, 2]]],
  ['G', [[B, 1], [B, 1], [B, 2]]],
  ['G', [[B, 1], [D, 1], [G, 1.5], [A, 0.5]]],
  ['G', [[B, 4]]],
  ['C', [[C, 1], [C, 1], [C, 1.5], [C, 0.5]]],
  ['G', [[C, 1], [B, 1], [B, 1], [B, 0.5], [B, 0.5]]],
  ['D', [[D, 1], [D, 1], [C, 1], [A, 1]]],
  ['G', [[G, 4]]],
  ['G', []], // a quiet bar before the loop starts again
];

const TRIAD: Record<Chord, number[]> = { G: [55, 59, 62], C: [55, 60, 64], D: [54, 57, 62] };
const BASS: Record<Chord, [number, number]> = { G: [43, 50], C: [48, 43], D: [50, 45] };

type Ev = { beat: number; kind: 'bell' | 'pluck' | 'bass' | 'jingle'; midi: number; vel: number };

/** Flatten the score into timed events (in beats) once. */
const EVENTS: Ev[] = (() => {
  const evs: Ev[] = [];
  BARS.forEach(([chord, notes], bar) => {
    const start = bar * 4;
    let t = start;
    for (const [midi, len] of notes) {
      evs.push({ beat: t, kind: 'bell', midi: midi + 12, vel: 0.2 });
      t += len;
    }
    const last = bar === BARS.length - 1;
    TRIAD[chord].forEach((m, i) =>
      evs.push({ beat: start + i * 0.04, kind: 'pluck', midi: m, vel: last ? 0.05 : 0.055 }),
    );
    if (!last) {
      evs.push({ beat: start, kind: 'bass', midi: BASS[chord][0], vel: 0.16 });
      evs.push({ beat: start + 2, kind: 'bass', midi: BASS[chord][1], vel: 0.12 });
      TRIAD[chord].forEach((m) => evs.push({ beat: start + 2, kind: 'pluck', midi: m, vel: 0.035 }));
      for (let b = 0; b < 4; b++) {
        evs.push({ beat: start + b, kind: 'jingle', midi: 0, vel: b % 2 ? 0.05 : 0.028 });
        evs.push({ beat: start + b + 0.5, kind: 'jingle', midi: 0, vel: 0.016 });
      }
    }
  });
  return evs.sort((a, b) => a.beat - b.beat);
})();
const LOOP_BEATS = BARS.length * 4;

const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);

/* ------------------------------ engine ------------------------------ */

type Engine = { ctx: AudioContext; stop: () => void };

function createEngine(): Engine {
  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);

  // small room reverb from a decaying-noise impulse
  const len = Math.floor(ctx.sampleRate * 2.2);
  const ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;
  }
  const bus = ctx.createGain();
  const dry = ctx.createGain();
  dry.gain.value = 0.85;
  const conv = ctx.createConvolver();
  conv.buffer = ir;
  const wet = ctx.createGain();
  wet.gain.value = 0.32;
  bus.connect(dry).connect(master);
  bus.connect(conv).connect(wet).connect(master);

  // white noise for the sleigh bells
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const nd = noise.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;

  const tone = (type: OscillatorType, f: number, t: number, peak: number, decay: number) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = f;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    o.connect(g).connect(bus);
    o.start(t);
    o.stop(t + decay + 0.05);
  };

  const play = (ev: Ev, t: number) => {
    const f = hz(ev.midi);
    switch (ev.kind) {
      case 'bell': // music-box tine: fundamental + bright, fast-fading partials
        tone('sine', f, t, ev.vel, 1.6);
        tone('sine', f * 2, t, ev.vel * 0.22, 0.6);
        tone('sine', f * 3.01, t, ev.vel * 0.07, 0.25);
        break;
      case 'pluck':
        tone('triangle', f, t, ev.vel, 1.1);
        break;
      case 'bass':
        tone('triangle', f, t, ev.vel, 0.9);
        break;
      case 'jingle': {
        const src = ctx.createBufferSource();
        src.buffer = noise;
        const bp = ctx.createBiquadFilter();
        bp.type = 'highpass';
        bp.frequency.value = 7000;
        const g = ctx.createGain();
        g.gain.setValueAtTime(ev.vel, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
        src.connect(bp).connect(g).connect(bus);
        src.start(t, Math.random() * 0.8, 0.15);
        break;
      }
    }
  };

  // look-ahead scheduler
  const spb = 60 / BPM;
  let loopStart = ctx.currentTime + 0.15;
  let idx = 0;
  const timer = window.setInterval(() => {
    const now = ctx.currentTime;
    const ahead = now + 0.3;
    for (;;) {
      const ev = EVENTS[idx];
      const t = loopStart + ev.beat * spb;
      if (t > ahead) break;
      if (t > now - 0.05) play(ev, t); // skip anything a throttled timer let slip by
      if (++idx >= EVENTS.length) {
        idx = 0;
        loopStart += LOOP_BEATS * spb;
      }
    }
  }, 60);

  master.gain.setTargetAtTime(MASTER, ctx.currentTime, 0.6); // gentle fade-in

  return {
    ctx,
    stop: () => {
      window.clearInterval(timer);
      void ctx.close();
    },
  };
}

/* ------------------------------- UI -------------------------------- */

export default function MusicBox() {
  const engine = useRef<Engine | null>(null);
  const button = useRef<HTMLButtonElement | null>(null);
  const [playing, setPlaying] = useState(false);

  const start = useCallback(() => {
    // iOS: let Web Audio play even with the ringer switch on silent
    const nav = navigator as Navigator & { audioSession?: { type: string } };
    if (nav.audioSession) nav.audioSession.type = 'playback';
    if (!engine.current) engine.current = createEngine();
    void engine.current.ctx.resume();
    setPlaying(true);
  }, []);

  const pause = useCallback(() => {
    void engine.current?.ctx.suspend();
    setPlaying(false);
  }, []);

  // Start on the first interaction anywhere (the button handles its own click).
  useEffect(() => {
    const first = (e: Event) => {
      if (button.current?.contains(e.target as Node)) return;
      start();
      remove();
    };
    const remove = () => {
      window.removeEventListener('pointerdown', first, true);
      window.removeEventListener('keydown', first, true);
    };
    window.addEventListener('pointerdown', first, true);
    window.addEventListener('keydown', first, true);
    return remove;
  }, [start]);

  // Go quiet while the tab is hidden; pick up again when it's back.
  useEffect(() => {
    const onVis = () => {
      const ctx = engine.current?.ctx;
      if (!ctx || !playing) return;
      void (document.hidden ? ctx.suspend() : ctx.resume());
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [playing]);

  useEffect(() => () => engine.current?.stop(), []);

  return (
    <button
      ref={button}
      type="button"
      onClick={() => (playing ? pause() : start())}
      aria-pressed={playing}
      aria-label={playing ? 'Хөгжим унтраах' : 'Хөгжим асаах'}
      title={playing ? 'Хөгжим унтраах' : 'Хөгжим асаах'}
      className="mb-toggle fixed right-4 bottom-4 z-50 grid h-12 w-12 place-items-center rounded-full border border-[#c9a26a] bg-[#f8f1e4] text-[#8a3a1d] shadow-[0_10px_24px_-8px_rgba(30,0,4,.7)] transition-transform duration-200 hover:scale-105 sm:right-6 sm:bottom-6"
      data-playing={playing}
    >
      <style>{`
        .mb-toggle[data-playing="false"]::after {
          content: ''; position: absolute; inset: -4px; border-radius: 9999px;
          border: 2px solid #f3d98f; animation: mb-ping 1.8s ease-out infinite;
        }
        @keyframes mb-ping { from { opacity: .9; transform: scale(.9); } to { opacity: 0; transform: scale(1.35); } }
        .mb-bar { transform-origin: bottom; animation: mb-eq .9s ease-in-out infinite alternate; }
        @keyframes mb-eq { from { transform: scaleY(.35); } to { transform: scaleY(1); } }
        @media (prefers-reduced-motion: reduce) {
          .mb-toggle::after, .mb-bar { animation: none !important; }
        }
      `}</style>
      {playing ? (
        // little equaliser while playing
        <svg width="20" height="18" viewBox="0 0 20 18" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <rect
              key={i}
              className="mb-bar"
              x={1 + i * 5}
              y={2}
              width={3}
              height={16}
              rx={1.5}
              fill="currentColor"
              style={{ animationDelay: `${[-0.2, -0.6, -0.1, -0.45][i]}s` }}
            />
          ))}
        </svg>
      ) : (
        // music note = tap to play
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 18V5l11-2v13" />
          <circle cx="6" cy="18" r="3" />
          <circle cx="17" cy="16" r="3" />
        </svg>
      )}
    </button>
  );
}
