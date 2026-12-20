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
  initialT = 0.78,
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

const CARD_W = 162;
const CARD_H = 80;

const SERVICES = [
  { title: "HSI Acquisition", sub: "400–1000 nm", color: "#38bdf8", x: 20, y: 20 },
  { title: "Spectral Analysis", sub: "Chemometrics", color: "#22d3ee", x: 198, y: 20 },
  { title: "AI Model Dev", sub: "XAI & Vision", color: "#a855f7", x: 20, y: 106 },
  { title: "Consultancy", sub: "Lab & Field", color: "#34d399", x: 198, y: 106 },
];

// Reflectance-like curve (green bump + red edge + NIR plateau), computed once
const CURVE = Array.from({ length: 41 }, (_, i) => {
  const u = i / 40;
  const f =
    0.08 +
    0.3 * Math.exp(-(((u - 0.27) / 0.07) ** 2)) +
    0.62 / (1 + Math.exp(-(u - 0.58) / 0.035)) -
    0.08 * Math.exp(-(((u - 0.45) / 0.05) ** 2));
  return { x: r1(14 + 134 * u), y: r1(45 - 32 * f) };
});
const CURVE_D = CURVE.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");

const LAYER_COLORS = ["#3b82f6", "#22c55e", "#eab308", "#ef4444", "#a855f7"];

const NET = [
  { x: 18, n: 3 },
  { x: 42, n: 4 },
  { x: 66, n: 4 },
  { x: 90, n: 2 },
];

function netYs(n: number): number[] {
  const gap = n === 2 ? 14 : n === 3 ? 11 : 9;
  return Array.from({ length: n }, (_, i) => 26 + (i - (n - 1) / 2) * gap);
}

/* ---------- mini scenes (coordinates relative to the card) ---------- */

function AcquisitionArt({ t }: { t: number }) {
  const beam = 0.4 + 0.3 * (0.5 + 0.5 * Math.sin(t * Math.PI * 8));
  return (
    <g>
      <polygon points="35,30 17,44 53,44" fill="url(#fac-beam)" opacity={r2(beam + 0.3)} />
      <ellipse cx="35" cy="45" rx="26" ry="3.6" fill="#0b1220" stroke="#475569" strokeWidth="0.9" />
      <path d="M 27 43.5 Q 35 36 44 43.5 Q 35 47.5 27 43.5 Z" fill="#22c55e" fillOpacity="0.9" />
      <rect x="18" y="7" width="34" height="14" rx="3.5" fill="url(#fac-cam)" stroke="#94a3b8" strokeOpacity="0.6" strokeWidth="0.8" />
      <rect x="45" y="5" width="5" height="2.4" rx="1" fill="#fb923c" />
      <rect x="29" y="21" width="12" height="6" rx="1.6" fill="#111827" stroke="#475569" strokeWidth="0.7" />
      <ellipse cx="35" cy="28" rx="6" ry="1.8" fill="#38bdf8" fillOpacity="0.85" filter="url(#fac-glow)" />

      <path d="M 66 27 L 72 30 L 66 33" stroke="#7dd3fc" strokeOpacity="0.7" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />

      {LAYER_COLORS.map((c, k) => {
        const y = 41 - k * 7;
        const on = smoothstep(0.1 + k * 0.07, 0.24 + k * 0.07, t);
        return (
          <g key={c} opacity={r2(0.35 + 0.65 * on)}>
            <polygon points={`90,${y} 138,${y - 4} 146,${y + 2} 98,${y + 6}`} fill={c} fillOpacity="0.22" stroke={c} strokeWidth="0.9" />
            <line x1="90" y1={y} x2="138" y2={y - 4} stroke={c} strokeWidth="1.4" strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
}

function AnalysisArt({ t }: { t: number }) {
  const reveal = smoothstep(0.08, 0.5, t);
  const u = (t * 2) % 1;
  const idx = Math.min(40, Math.floor(u * 40));
  const cur = CURVE[idx];
  return (
    <g>
      <line x1="14" y1="45" x2="148" y2="45" stroke="#475569" strokeWidth="1" />
      <line x1="14" y1="10" x2="14" y2="45" stroke="#475569" strokeWidth="1" />
      <line x1="14" y1="29" x2="148" y2="29" stroke="#1e293b" />
      <path d={`${CURVE_D} L 148 45 L 14 45 Z`} fill="url(#fac-area)" opacity={r2(reveal)} />
      <path
        d={CURVE_D}
        pathLength="100"
        fill="none"
        stroke="#22d3ee"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="100"
        strokeDashoffset={r1(100 * (1 - reveal))}
        filter="url(#fac-glow)"
      />
      {reveal > 0.95 && (
        <g>
          <line x1={cur.x} y1={cur.y} x2={cur.x} y2="45" stroke="#7dd3fc" strokeOpacity="0.6" strokeDasharray="2 2" />
          <circle cx={cur.x} cy={cur.y} r="5" fill="#22d3ee" fillOpacity="0.3" />
          <circle cx={cur.x} cy={cur.y} r="2.4" fill="#e0f2fe" />
        </g>
      )}
    </g>
  );
}

function AiArt({ t }: { t: number }) {
  const sx = 18 + 72 * ((t * 2.5) % 1);
  const cols = NET.map((l) => ({ x: l.x, ys: netYs(l.n) }));
  const heat = 0.75 + 0.25 * Math.sin(t * Math.PI * 6);
  return (
    <g>
      {cols.slice(0, -1).flatMap((c, i) =>
        c.ys.flatMap((y1) =>
          cols[i + 1].ys.map((y2) => (
            <line key={`${i}-${y1}-${y2}`} x1={c.x} y1={y1} x2={cols[i + 1].x} y2={y2} stroke="#c084fc" strokeOpacity="0.3" strokeWidth="0.8" />
          ))
        )
      )}
      {cols.map((c, ci) =>
        c.ys.map((y) => {
          const g = clamp01(1 - Math.abs(sx - c.x) / 14);
          return (
            <g key={`${ci}-${y}`}>
              {g > 0.05 && <circle cx={c.x} cy={y} r={r1(4 + g * 5)} fill="#c084fc" fillOpacity={r2(g * 0.3)} />}
              <circle cx={c.x} cy={y} r="3.2" fill="#0b1626" stroke="#c084fc" strokeWidth="1.2" strokeOpacity={r2(0.55 + g * 0.45)} />
              <circle cx={c.x} cy={y} r="1.4" fill="#e9d5ff" fillOpacity={r2(0.5 + g * 0.5)} />
            </g>
          );
        })
      )}
      <path d="M 100 22 L 105 26 L 100 30" stroke="#c084fc" strokeOpacity="0.7" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <rect x="110" y="7" width="40" height="38" rx="6" fill="#0b1424" stroke="#a855f7" strokeOpacity="0.6" />
      <path d="M 116 40 Q 120 14 144 12 Q 146 36 116 40 Z" fill="#22c55e" fillOpacity="0.45" stroke="#4ade80" strokeOpacity="0.6" strokeWidth="0.8" />
      <circle cx="131" cy="26" r="12" fill="url(#fac-heat)" opacity={r2(heat)} />
    </g>
  );
}

function ConsultArt({ t }: { t: number }) {
  return (
    <g>
      <rect x="18" y="7" width="62" height="24" rx="9" fill="#0e2236" stroke="#38bdf8" strokeOpacity="0.8" />
      <polygon points="28,31 23,39 38,31" fill="#0e2236" stroke="#38bdf8" strokeOpacity="0.8" strokeLinejoin="round" />
      <rect x="29" y="30" width="9" height="2" fill="#0e2236" />
      {[0, 1, 2].map((k) => {
        const lift = Math.max(0, Math.sin(t * Math.PI * 8 - k * 0.9));
        return <circle key={k} cx={36 + k * 13} cy={r1(19 - 2.6 * lift)} r="2.6" fill="#7dd3fc" fillOpacity={r2(0.5 + 0.5 * lift)} />;
      })}

      <rect x="84" y="20" width="62" height="24" rx="9" fill="#0f2a24" stroke="#34d399" strokeOpacity="0.8" />
      <polygon points="134,44 140,52 124,44" fill="#0f2a24" stroke="#34d399" strokeOpacity="0.8" strokeLinejoin="round" />
      <rect x="125" y="43" width="10" height="2" fill="#0f2a24" />
      <rect x="93" y="27" width="22" height="2.6" rx="1.3" fill="#6ee7b7" fillOpacity="0.8" />
      <rect x="93" y="34" width="14" height="2.6" rx="1.3" fill="#6ee7b7" fillOpacity="0.5" />
      <circle cx="128" cy="32" r="7" fill="#34d399" />
      <path d="M 124.6 32 L 127 34.4 L 131.6 29.6" stroke="#052e1f" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </g>
  );
}

export function FacilitiesHeroVisual() {
  const svgRef = React.useRef<SVGSVGElement>(null);
  const t = useSceneClock(svgRef, 0.14, 0.78);

  const loopFade = t > 0.94 ? 1 - smoothstep(0.94, 1.0, t) : 1;

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-lg bg-[#060d1a] p-2 select-none">
      <svg
        ref={svgRef}
        viewBox="0 0 380 215"
        className="h-full w-full"
        fill="none"
        role="img"
        aria-label="SPECTRAL Lab services: hyperspectral acquisition, spectral analysis, AI model development and consultancy"
      >
        <defs>
          <radialGradient id="fac-bg" cx="50%" cy="45%" r="62%">
            <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#060d1a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="fac-card" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f1d36" />
            <stop offset="100%" stopColor="#0a1426" />
          </linearGradient>
          <linearGradient id="fac-cam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
          <linearGradient id="fac-beam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.06" />
          </linearGradient>
          <linearGradient id="fac-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="fac-heat">
            <stop offset="0%" stopColor="#dc2626" stopOpacity="0.95" />
            <stop offset="35%" stopColor="#f97316" stopOpacity="0.8" />
            <stop offset="65%" stopColor="#facc15" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#4ade80" stopOpacity="0" />
          </radialGradient>
          <filter id="fac-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="1.8" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect x="0" y="0" width="380" height="215" fill="url(#fac-bg)" />

        {SERVICES.map((svc, idx) => {
          const pop = smoothstep(0.06 + idx * 0.12, 0.24 + idx * 0.12, t) * loopFade;
          return (
            <g key={svc.title} opacity={r2(pop)} transform={`translate(${svc.x}, ${r1(svc.y + (1 - pop) * 8)})`}>
              <rect width={CARD_W} height={CARD_H} rx="11" fill="url(#fac-card)" stroke={svc.color} strokeOpacity="0.5" strokeWidth="1.1" />
              <rect x="16" y="0" width="64" height="2.4" rx="1.2" fill={svc.color} fillOpacity="0.8" />
              <ellipse cx="81" cy="26" rx="62" ry="22" fill={svc.color} fillOpacity="0.05" />

              {idx === 0 && <AcquisitionArt t={t} />}
              {idx === 1 && <AnalysisArt t={t} />}
              {idx === 2 && <AiArt t={t} />}
              {idx === 3 && <ConsultArt t={t} />}

              <text x="12" y="63" fontSize="11" fontWeight="700" fontFamily={MONO} fill="#f1f5f9">
                {svc.title}
              </text>
              <text x="12" y="75" fontSize="9.5" fontFamily={MONO} fill="#94a3b8">
                {svc.sub}
              </text>
            </g>
          );
        })}

        <text x="190" y="206" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily={MONO} fill="#e2e8f0">
          Instrumentation · compute · consultancy
        </text>
      </svg>
    </div>
  );
}
