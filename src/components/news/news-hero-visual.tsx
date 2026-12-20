"use client";

import * as React from "react";

const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, k: number): number {
  return a + (b - a) * k;
}

function r1(n: number): number {
  return Math.round(n * 10) / 10;
}

function r2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Time-based clock, ~30 fps, paused off-screen and with reduced motion. */
function useSceneClock(
  ref: React.RefObject<SVGSVGElement | null>,
  perSecond: number,
  initialT = 0.55,
  fps = 30
): number {
  const [t, setT] = React.useState(initialT);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let visible = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    observer.observe(el);

    const frameMs = 1000 / fps;
    let last = performance.now();
    let rafId = 0;
    const tick = (now: number) => {
      const dt = now - last;
      if (dt >= frameMs) {
        last = now;
        if (visible) {
          setT((prev) => (prev + (Math.min(dt, 100) / 1000) * perSecond) % 1);
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(rafId);
    };
  }, [ref, perSecond, fps]);

  return t;
}

const GREEN = "#34d399";
const SKY = "#38bdf8";
const VIOLET = "#a855f7";

// Each card gets a highlight "slot" in the loop (auto-advancing spotlight)
const SLOTS: ReadonlyArray<readonly [number, number]> = [
  [0.45, 0.62],
  [0.62, 0.79],
  [0.79, 0.94],
];

const SMALL_ITEMS = [
  { tag: "GRANT", title: "ICSETEP-PUSTCSE-B9", color: SKY, y: 104 },
  { tag: "EVENT", title: "Research Seminar", color: VIOLET, y: 144 },
];

export function NewsHeroVisual() {
  const svgRef = React.useRef<SVGSVGElement>(null);
  const t = useSceneClock(svgRef, 0.14, 0.55);

  const loopFade = t > 0.94 ? 1 - smoothstep(0.94, 1.0, t) : 1;
  const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 8);

  const win = (a: number, b: number) =>
    smoothstep(a, a + 0.025, t) * (1 - smoothstep(b - 0.025, b, t));
  const hl = SLOTS.map(([a, b]) => win(a, b));
  const prog = SLOTS.map(([a, b]) => clamp01((t - a) / (b - a)));
  const reveal = [0, 1, 2].map((i) => smoothstep(0.06 + i * 0.1, 0.22 + i * 0.1, t) * loopFade);

  const spineY = r1(lerp(46, 166, (t * 2) % 1));
  const sweepX = r1(lerp(20, 380, (t * 1.6) % 1));
  const bellSwing = r1(7 * Math.sin(t * Math.PI * 14) * (0.4 + 0.6 * pulse));
  const ringP = 0.3 + 0.65 * smoothstep(0.08, 0.5, t);

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-lg bg-[#060d1a] p-2 select-none">
      <svg
        ref={svgRef}
        viewBox="0 0 380 215"
        className="h-full w-full"
        fill="none"
        role="img"
        aria-label="SPECTRAL Lab news feed: a featured paper, a grant and an upcoming seminar"
      >
        <defs>
          <radialGradient id="news-bg" cx="50%" cy="42%" r="62%">
            <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#060d1a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="news-card" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#0e1c33" />
            <stop offset="100%" stopColor="#0a1426" />
          </linearGradient>
          <linearGradient id="news-card-feat" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0f2f31" />
            <stop offset="55%" stopColor="#0c1a2c" />
            <stop offset="100%" stopColor="#0a1426" />
          </linearGradient>
          <linearGradient id="news-shimmer" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#fff" stopOpacity="0" />
            <stop offset="50%" stopColor="#fff" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <clipPath id="news-feat-clip">
            <rect x="44" y="36" width="320" height="60" rx="10" />
          </clipPath>
          <filter id="news-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="2.2" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect x="0" y="0" width="380" height="215" fill="url(#news-bg)" />

        {/* Live header pill */}
        <rect x="44" y="10" width="110" height="20" rx="10" fill="#09111e" stroke="#1e3a5f" />
        <circle cx="58" cy="20" r="3.2" fill={SKY} fillOpacity={r2(0.45 + 0.55 * pulse)} filter="url(#news-glow)" />
        <text x="68" y="23.6" fontSize="9.5" fontWeight="700" fontFamily={MONO} fill="#7dd3fc">
          LAB UPDATES
        </text>

        {/* Notification bell */}
        <g transform={`translate(352, 12) rotate(${bellSwing} 0 0)`}>
          <path
            d="M 0 0 C -5 0 -7 4 -7 8 V 12 L -9 15 H 9 L 7 12 V 8 C 7 4 5 0 0 0 Z"
            fill="#0e1c33"
            stroke="#7dd3fc"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <path d="M -2.2 17.5 a 2.2 2.2 0 0 0 4.4 0" stroke="#7dd3fc" strokeWidth="1.3" strokeLinecap="round" />
        </g>
        <circle cx="361" cy="12" r="6.5" fill="#ef4444" />
        <text x="361" y="15.4" textAnchor="middle" fontSize="9.5" fontWeight="700" fontFamily={MONO} fill="#fff">
          3
        </text>

        {/* Timeline spine with a travelling light */}
        <line x1="28" y1="40" x2="28" y2="172" stroke="#1e3a5f" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="28" cy={spineY} r="5" fill="#22d3ee" fillOpacity="0.3" filter="url(#news-glow)" />
        <circle cx="28" cy={spineY} r="2.2" fill="#a5f3fc" />

        {/* ---------- Featured card: PAPER ---------- */}
        <g opacity={r2(reveal[0])} transform={`translate(${r1((1 - reveal[0]) * 14)}, 0)`}>
          <circle cx="28" cy="66" r="5" fill="#060d1a" stroke={GREEN} strokeWidth="2" />
          <line x1="33" y1="66" x2="44" y2="66" stroke={GREEN} strokeOpacity="0.5" strokeWidth="1.4" />

          <rect x="44" y="36" width="320" height="60" rx="10" fill="url(#news-card-feat)" stroke={GREEN} strokeOpacity={r2(0.35 + 0.65 * hl[0])} strokeWidth="1.2" />
          {hl[0] > 0.03 && (
            <rect x="44" y="36" width="320" height="60" rx="10" fill="none" stroke={GREEN} strokeWidth="2" opacity={r2(hl[0] * 0.8)} filter="url(#news-glow)" />
          )}
          <g clipPath="url(#news-feat-clip)">
            <rect x={r1(sweepX - 60)} y="30" width="34" height="72" fill="url(#news-shimmer)" transform="skewX(-18)" />
          </g>

          {/* icon: document with check */}
          <rect x="54" y="48" width="36" height="36" rx="9" fill={GREEN} fillOpacity="0.12" stroke={GREEN} strokeOpacity="0.6" />
          <g transform="translate(72, 66)" stroke={GREEN} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M -7 -9 H 3 L 8 -4 V 9 H -7 Z" />
            <path d="M 3 -9 V -4 H 8" />
            <path d="M -4 -1 H 4 M -4 3 H 1" />
          </g>
          <circle cx="79" cy="77" r="5.5" fill={GREEN} />
          <path d="M 76.4 77 L 78.4 79 L 81.8 75" stroke="#052e1f" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />

          {/* text */}
          <rect x="104" y="44" width="50" height="15" rx="7.5" fill="#09111e" stroke={GREEN} strokeOpacity="0.8" />
          <text x="129" y="54.6" textAnchor="middle" fontSize="9.5" fontWeight="700" fontFamily={MONO} fill={GREEN}>
            PAPER
          </text>
          <text x="104" y="76" fontSize="12.5" fontWeight="700" fontFamily={MONO} fill="#f1f5f9">
            Q1 Journal Accepted
          </text>
          <text x="104" y="88" fontSize="9.5" fontFamily={MONO} fill="#94a3b8">
            Peer-reviewed publication
          </text>

          {/* Q1 ring */}
          <circle cx="338" cy="64" r="15" fill="none" stroke="#12304a" strokeWidth="3.2" />
          <circle
            cx="338"
            cy="64"
            r="15"
            fill="none"
            stroke={GREEN}
            strokeWidth="3.2"
            strokeLinecap="round"
            pathLength="100"
            strokeDasharray="100"
            strokeDashoffset={r1(100 * (1 - ringP))}
            transform="rotate(-90 338 64)"
          />
          <text x="338" y="68" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily={MONO} fill="#6ee7b7">
            Q1
          </text>

          {/* NEW dot */}
          <circle cx="355" cy="45" r={r2(3 + pulse * 1.2)} fill="#ef4444" fillOpacity="0.3" />
          <circle cx="355" cy="45" r="2.6" fill="#ef4444" />

          {/* spotlight progress */}
          <rect x="56" y="91" width="296" height="2" rx="1" fill={GREEN} fillOpacity="0.12" />
          <rect x="56" y="91" width={r1(296 * prog[0] * (hl[0] > 0.02 ? 1 : 0))} height="2" rx="1" fill={GREEN} />
        </g>

        {/* ---------- Small cards: GRANT / EVENT ---------- */}
        {SMALL_ITEMS.map((item, idx) => {
          const i = idx + 1;
          const y = item.y;
          return (
            <g key={item.tag} opacity={r2(reveal[i])} transform={`translate(${r1((1 - reveal[i]) * 14)}, 0)`}>
              <circle cx="28" cy={y + 16} r="4.5" fill="#060d1a" stroke={item.color} strokeWidth="2" />
              <line x1="33" y1={y + 16} x2="44" y2={y + 16} stroke={item.color} strokeOpacity="0.5" strokeWidth="1.4" />

              <rect x="44" y={y} width="320" height="32" rx="8" fill="url(#news-card)" stroke={item.color} strokeOpacity={r2(0.2 + 0.8 * hl[i])} strokeWidth="1.1" />
              {hl[i] > 0.03 && (
                <rect x="44" y={y} width="320" height="32" rx="8" fill="none" stroke={item.color} strokeWidth="1.8" opacity={r2(hl[i] * 0.8)} filter="url(#news-glow)" />
              )}

              {/* icon */}
              <rect x="54" y={y + 4} width="24" height="24" rx="7" fill={item.color} fillOpacity="0.13" stroke={item.color} strokeOpacity="0.6" />
              <g transform={`translate(66, ${y + 16})`} stroke={item.color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" fill="none">
                {item.tag === "GRANT" ? (
                  <>
                    <circle cx="0" cy="-2" r="4.6" />
                    <path d="M -2.6 2.6 L -4 7.4 L 0 5.4 L 4 7.4 L 2.6 2.6" />
                  </>
                ) : (
                  <>
                    <rect x="-6" y="-5" width="12" height="11" rx="2" />
                    <path d="M -6 -1.5 H 6 M -3 -7.5 V -4 M 3 -7.5 V -4" />
                    <circle cx="-1.8" cy="2.2" r="0.7" fill={item.color} />
                    <circle cx="1.8" cy="2.2" r="0.7" fill={item.color} />
                  </>
                )}
              </g>

              <rect x="88" y={y + 8.5} width="50" height="15" rx="7.5" fill="#09111e" stroke={item.color} strokeOpacity="0.8" />
              <text x="113" y={y + 19.1} textAnchor="middle" fontSize="9.5" fontWeight="700" fontFamily={MONO} fill={item.color}>
                {item.tag}
              </text>
              <text x="148" y={y + 20} fontSize="10.5" fontWeight="700" fontFamily={MONO} fill="#e2e8f0">
                {item.title}
              </text>

              <path d={`M 343 ${y + 12} L 348 ${y + 16} L 343 ${y + 20}`} stroke={item.color} strokeOpacity={r2(0.4 + 0.6 * hl[i])} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />

              <rect x="56" y={y + 28.5} width="296" height="2" rx="1" fill={item.color} fillOpacity="0.1" />
              <rect x="56" y={y + 28.5} width={r1(296 * prog[i] * (hl[i] > 0.02 ? 1 : 0))} height="2" rx="1" fill={item.color} />
            </g>
          );
        })}

        <text x="190" y="199" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily={MONO} fill="#e2e8f0">
          Announcements · milestones · events
        </text>
      </svg>
    </div>
  );
}
