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

function useSceneClock(
  ref: React.RefObject<SVGSVGElement | null>,
  perSecond: number,
  initialT = 0.72,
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

const PRIMARY_CURVE =
  "M 46 144 C 84 140, 112 92, 152 96 C 186 100, 210 136, 246 72 C 276 50, 312 62, 346 58";
const SECONDARY_CURVE =
  "M 46 154 C 90 150, 122 114, 162 118 C 198 122, 224 144, 260 94 C 288 76, 318 82, 346 80";

const BANDS = [
  { x: 96, label: "550 nm", color: "#22c55e" },
  { x: 196, label: "720 nm", color: "#38bdf8" },
  { x: 292, label: "850 nm", color: "#a855f7" },
];

export function AboutHeroVisual() {
  const svgRef = React.useRef<SVGSVGElement>(null);
  const t = useSceneClock(svgRef, 0.14, 0.78);

  const loopFade = t > 0.94 ? 1 - smoothstep(0.94, 1.0, t) : 1;
  const draw = smoothstep(0.05, 0.55, t) * loopFade;
  const scanX = r1(46 + smoothstep(0.15, 0.85, t) * 300);

  return (
    <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-lg bg-[#060d1a] p-2 select-none">
      <svg
        ref={svgRef}
        viewBox="0 0 380 220"
        className="h-full w-full"
        fill="none"
        role="img"
        aria-label="SPECTRAL Lab reflectance signature and wavelength analysis"
      >
        <defs>
          <radialGradient id="about-bg" cx="50%" cy="45%" r="60%">
            <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#060d1a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="about-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="about-spectrum" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="25%" stopColor="#22c55e" />
            <stop offset="50%" stopColor="#eab308" />
            <stop offset="75%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
          <filter id="about-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="2.2" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect x="0" y="0" width="380" height="220" fill="url(#about-bg)" />

        {/* Header chips */}
        <rect x="44" y="10" width="154" height="18" rx="9" fill="#09111e" stroke="#1e3a5f" />
        <circle cx="55" cy="19" r="2.6" fill="#38bdf8" />
        <text x="63" y="22.5" fontSize="9.5" fontWeight="700" fontFamily={MONO} fill="#7dd3fc">
          PUST · CSE RESEARCH LAB
        </text>

        <rect x="262" y="10" width="84" height="18" rx="9" fill="#09111e" stroke="#10b981" strokeOpacity="0.55" />
        <text x="304" y="22.5" textAnchor="middle" fontSize="9.5" fontWeight="700" fontFamily={MONO} fill="#34d399">
          EST. SEP 2025
        </text>

        {/* Grid */}
        <path
          d="M46 46 H346 M46 84 H346 M46 122 H346 M121 40 V162 M196 40 V162 M271 40 V162"
          stroke="#1e293b"
          strokeWidth="0.8"
          strokeDasharray="3 4"
        />

        {/* Axes */}
        <line x1="46" y1="38" x2="46" y2="162" stroke="#475569" strokeWidth="1.4" />
        <line x1="46" y1="162" x2="348" y2="162" stroke="#475569" strokeWidth="1.4" />
        <text
          x="22"
          y="102"
          textAnchor="middle"
          fill="#94a3b8"
          fontSize="9.5"
          fontFamily={MONO}
          transform="rotate(-90 22 102)"
        >
          Reflectance (%)
        </text>

        {/* Area + Curves */}
        <path d={`${PRIMARY_CURVE} L 346 162 L 46 162 Z`} fill="url(#about-area)" opacity={r2(draw)} />
        <path
          d={SECONDARY_CURVE}
          pathLength="100"
          stroke="#a855f7"
          strokeOpacity="0.7"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeDasharray="100"
          strokeDashoffset={r1(100 * (1 - draw))}
        />
        <path
          d={PRIMARY_CURVE}
          pathLength="100"
          stroke="#22d3ee"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeDasharray="100"
          strokeDashoffset={r1(100 * (1 - draw))}
          filter="url(#about-glow)"
        />

        {/* Scanner line */}
        <line
          x1={scanX}
          y1="40"
          x2={scanX}
          y2="162"
          stroke="#7dd3fc"
          strokeOpacity={r2(0.45 * loopFade)}
          strokeWidth="1.2"
          strokeDasharray="3 3"
        />

        {/* Band markers */}
        {BANDS.map((b) => {
          const near = Math.abs(scanX - b.x) < 28 ? 1 : 0.65;
          return (
            <g key={b.label} opacity={r2(near * loopFade)}>
              <rect x={b.x - 24} y="168" width="48" height="15" rx="7.5" fill="#09111e" stroke={b.color} strokeOpacity="0.8" />
              <text x={b.x} y="178.8" textAnchor="middle" fontSize="9.5" fontWeight="700" fontFamily={MONO} fill="#e2e8f0">
                {b.label}
              </text>
            </g>
          );
        })}

        {/* Spectrum bar */}
        <rect x="46" y="190" width="300" height="5" rx="2.5" fill="url(#about-spectrum)" opacity="0.85" />
        <text x="196" y="210" textAnchor="middle" fontSize="10.5" fontWeight="700" fontFamily={MONO} fill="#e2e8f0">
          Optical spectroscopy · explainable AI
        </text>
      </svg>
    </div>
  );
}
