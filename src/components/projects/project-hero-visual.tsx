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

const X0 = 20;
const STEP = 122;
const CW = 96;
const CY = 40;
const CH = 104;

const PHASES = [
  { title: "Data", sub: "HSI · UAV · RGB", verb: "Collect", color: "#38bdf8" },
  { title: "Models", sub: "Deep learning", verb: "Train", color: "#a855f7" },
  { title: "Field", sub: "Farms & labs", verb: "Deploy", color: "#34d399" },
];

const MODEL_LAYERS = [
  { dx: -30, n: 3 },
  { dx: -10, n: 4 },
  { dx: 10, n: 4 },
  { dx: 30, n: 2 },
];

function nodeYs(n: number, cy: number): number[] {
  const gap = n === 2 ? 16 : n === 3 ? 14 : 11;
  return Array.from({ length: n }, (_, i) => cy + (i - (n - 1) / 2) * gap);
}

/* ---------- mini illustrations ---------- */

function DataArt({ cx, t }: { cx: number; t: number }) {
  const y0 = 72;
  const scan = r1(y0 + 28 * ((t * 3) % 1));
  return (
    <g>
      <polygon points={`${cx - 22},${y0} ${cx + 6},${y0} ${cx + 18},${y0 - 10} ${cx - 10},${y0 - 10}`} fill="url(#proj-rainbow-h)" />
      <polygon points={`${cx + 6},${y0} ${cx + 18},${y0 - 10} ${cx + 18},${y0 + 18} ${cx + 6},${y0 + 28}`} fill="url(#proj-rainbow-v)" />
      <rect x={cx - 22} y={y0} width="28" height="28" rx="1.5" fill="url(#proj-leaf)" stroke="#bae6fd" strokeOpacity="0.7" strokeWidth="0.8" />
      <g stroke="#fff" strokeOpacity="0.35" strokeWidth="0.6">
        {[1, 2, 3, 4, 5].map((k) => {
          const u = k / 6;
          return (
            <g key={k}>
              <line x1={r1(cx - 22 + 12 * u)} y1={r1(y0 - 10 * u)} x2={r1(cx + 6 + 12 * u)} y2={r1(y0 - 10 * u)} />
              <line x1={r1(cx + 6 + 12 * u)} y1={r1(y0 - 10 * u)} x2={r1(cx + 6 + 12 * u)} y2={r1(y0 + 28 - 10 * u)} />
            </g>
          );
        })}
      </g>
      <line x1={cx - 22} y1={scan} x2={cx + 6} y2={scan} stroke="#e0f2fe" strokeWidth="1.3" strokeLinecap="round" filter="url(#proj-glow)" />
    </g>
  );
}

function ModelsArt({ cx, t }: { cx: number; t: number }) {
  const cy = 82;
  const sx = cx - 30 + 60 * ((t * 3) % 1);
  const cols = MODEL_LAYERS.map((l) => ({ x: cx + l.dx, ys: nodeYs(l.n, cy) }));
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
              <circle cx={c.x} cy={y} r="3.4" fill="#0b1626" stroke="#c084fc" strokeWidth="1.3" strokeOpacity={r2(0.55 + g * 0.45)} />
              <circle cx={c.x} cy={y} r="1.5" fill="#e9d5ff" fillOpacity={r2(0.5 + g * 0.5)} />
            </g>
          );
        })
      )}
    </g>
  );
}

function FieldArt({ cx, t }: { cx: number; t: number }) {
  const dx = r1(cx + 12 * Math.sin(t * Math.PI * 2));
  const blade = 0.45 + 0.55 * Math.abs(Math.cos(t * Math.PI * 40));
  return (
    <g>
      {/* crop field in perspective */}
      <polygon points={`${cx - 44},106 ${cx + 44},106 ${cx + 30},84 ${cx - 30},84`} fill="url(#proj-ground)" stroke="#4ade80" strokeOpacity="0.35" strokeWidth="0.8" />
      <g stroke="#86efac" strokeOpacity="0.4" strokeWidth="0.7">
        {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((k) => (
          <line key={k} x1={cx + k * 10} y1="106" x2={r1(cx + k * 6.5)} y2="84" />
        ))}
      </g>
      <ellipse cx={cx - 14} cy="96" rx="15" ry="5" fill="url(#proj-ndvi-g)" />
      <ellipse cx={cx + 14} cy="94" rx="14" ry="4.5" fill="url(#proj-ndvi-y)" />

      {/* beam + footprint */}
      <polygon points={`${dx},68 ${r1(dx - 15)},93 ${r1(dx + 15)},93`} fill="url(#proj-beam)" />
      <ellipse cx={dx} cy="93" rx="15" ry="3.6" fill="#22d3ee" fillOpacity="0.22" stroke="#7dd3fc" strokeWidth="0.9" strokeDasharray="3 2" />

      {/* drone */}
      <g>
        <line x1={dx - 7} y1="59" x2={dx - 15} y2="55" stroke="#94a3b8" strokeWidth="1.4" strokeLinecap="round" />
        <line x1={dx + 7} y1="59" x2={dx + 15} y2="55" stroke="#94a3b8" strokeWidth="1.4" strokeLinecap="round" />
        <ellipse cx={dx - 15} cy="54" rx={r1(6.5 * blade)} ry="1.5" fill="#e0f2fe" fillOpacity="0.55" stroke="#7dd3fc" strokeWidth="0.6" />
        <ellipse cx={dx + 15} cy="54" rx={r1(6.5 * blade)} ry="1.5" fill="#e0f2fe" fillOpacity="0.55" stroke="#7dd3fc" strokeWidth="0.6" />
        <rect x={dx - 8} y="56" width="16" height="7" rx="3.2" fill="url(#proj-drone)" stroke="#94a3b8" strokeOpacity="0.6" strokeWidth="0.7" />
        <circle cx={dx} cy="65.5" r="2" fill="#0b1220" stroke="#38bdf8" strokeWidth="0.8" />
        <circle cx={dx} cy="65.5" r="0.9" fill="#7dd3fc" />
      </g>
    </g>
  );
}

export function ProjectHeroVisual() {
  const svgRef = React.useRef<SVGSVGElement>(null);
  const t = useSceneClock(svgRef, 0.14, 0.78);

  const loopFade = t > 0.94 ? 1 - smoothstep(0.94, 1.0, t) : 1;
  const raw = smoothstep(0.08, 0.76, t);
  const flow = raw * loopFade;
  const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 8);
  const cxs = PHASES.map((_, i) => X0 + i * STEP + CW / 2);

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-lg bg-[#060d1a] p-2 select-none">
      <svg
        ref={svgRef}
        viewBox="0 0 380 215"
        className="h-full w-full"
        fill="none"
        role="img"
        aria-label="Applied research pipeline: collect data, train models, deploy in the field"
      >
        <defs>
          <radialGradient id="proj-bg" cx="50%" cy="45%" r="62%">
            <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#060d1a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="proj-card" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f1d36" />
            <stop offset="100%" stopColor="#0a1426" />
          </linearGradient>
          <linearGradient id="proj-rainbow-h" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#8b5cf6" />
            <stop offset="25%" stopColor="#3b82f6" />
            <stop offset="50%" stopColor="#22c55e" />
            <stop offset="75%" stopColor="#eab308" />
            <stop offset="100%" stopColor="#ef4444" />
          </linearGradient>
          <linearGradient id="proj-rainbow-v" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="35%" stopColor="#eab308" />
            <stop offset="65%" stopColor="#22c55e" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>
          <linearGradient id="proj-leaf" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#14532d" />
            <stop offset="55%" stopColor="#22c55e" />
            <stop offset="100%" stopColor="#bbf7d0" />
          </linearGradient>
          <linearGradient id="proj-ground" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#14532d" />
            <stop offset="100%" stopColor="#166534" />
          </linearGradient>
          <radialGradient id="proj-ndvi-g">
            <stop offset="0%" stopColor="#22c55e" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#22c55e" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="proj-ndvi-y">
            <stop offset="0%" stopColor="#eab308" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#eab308" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="proj-beam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.06" />
          </linearGradient>
          <linearGradient id="proj-drone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
          <linearGradient id="proj-track" gradientUnits="userSpaceOnUse" x1="68" y1="0" x2="312" y2="0">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="50%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#34d399" />
          </linearGradient>
          <filter id="proj-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="2" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect x="0" y="0" width="380" height="215" fill="url(#proj-bg)" />

        {/* header pill */}
        <rect x="20" y="10" width="136" height="20" rx="10" fill="#09111e" stroke="#1e3a5f" />
        <circle cx="34" cy="20" r="3.2" fill="#38bdf8" fillOpacity={r2(0.45 + 0.55 * pulse)} filter="url(#proj-glow)" />
        <text x="44" y="23.6" fontSize="9.5" fontWeight="700" fontFamily={MONO} fill="#7dd3fc">
          ACTIVE RESEARCH
        </text>

        {/* connectors with flowing packets */}
        {[0, 1].map((i) => {
          const x1 = X0 + i * STEP + CW;
          const x2 = x1 + (STEP - CW);
          const seg = clamp01(raw * 3 - i) * loopFade;
          const color = PHASES[i + 1].color;
          const px = x1 + (x2 - x1) * ((t * 5 + i * 0.4) % 1);
          return (
            <g key={i}>
              <line x1={x1 + 2} y1="92" x2={x2 - 6} y2="92" stroke="#1a2a44" strokeWidth="3" strokeLinecap="round" />
              <line x1={x1 + 2} y1="92" x2={r1(lerp(x1 + 2, x2 - 6, seg))} y2="92" stroke={color} strokeWidth="3" strokeLinecap="round" filter="url(#proj-glow)" />
              <path d={`M ${x2 - 8} 87 L ${x2 - 3} 92 L ${x2 - 8} 97`} stroke={color} strokeOpacity={r2(0.3 + 0.7 * seg)} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              {seg > 0.05 && px < lerp(x1 + 2, x2 - 6, seg) && <circle cx={r1(px)} cy="92" r="2.4" fill="#fff" />}
            </g>
          );
        })}

        {/* phase cards */}
        {PHASES.map((p, i) => {
          const x = X0 + i * STEP;
          const cx = cxs[i];
          const active = smoothstep(0.08 + i * 0.22, 0.26 + i * 0.22, t) * loopFade;
          return (
            <g key={p.title} opacity={r2(0.45 + 0.55 * active)}>
              <rect x={x} y={CY} width={CW} height={CH} rx="11" fill="url(#proj-card)" stroke={p.color} strokeOpacity={r2(0.35 + 0.5 * active)} strokeWidth="1.2" />
              <rect x={x + 16} y={CY} width="64" height="2.4" rx="1.2" fill={p.color} fillOpacity={r2(0.4 + 0.6 * active)} />
              <ellipse cx={cx} cy="82" rx="40" ry="30" fill={p.color} fillOpacity="0.07" />
              <text x={x + 10} y={CY + 16} fontSize="9.5" fontWeight="700" fontFamily={MONO} fill={p.color} fillOpacity="0.9">
                {`0${i + 1}`}
              </text>
              {i === 0 && <DataArt cx={cx} t={t} />}
              {i === 1 && <ModelsArt cx={cx} t={t} />}
              {i === 2 && <FieldArt cx={cx} t={t} />}
              <text x={cx} y={CY + 84} textAnchor="middle" fontSize="11.5" fontWeight="700" fontFamily={MONO} fill="#f1f5f9">
                {p.title}
              </text>
              <text x={cx} y={CY + 97} textAnchor="middle" fontSize="9.5" fontFamily={MONO} fill="#94a3b8">
                {p.sub}
              </text>
            </g>
          );
        })}

        {/* pipeline progress */}
        <line x1={cxs[0]} y1="160" x2={cxs[2]} y2="160" stroke="#1a2a44" strokeWidth="3" strokeLinecap="round" />
        <line x1={cxs[0]} y1="160" x2={r1(lerp(cxs[0], cxs[2], flow))} y2="160" stroke="url(#proj-track)" strokeWidth="3" strokeLinecap="round" filter="url(#proj-glow)" />
        {PHASES.map((p, i) => {
          const a = smoothstep(i / 2 - 0.04, i / 2 + 0.02, raw) * loopFade;
          return (
            <g key={p.verb}>
              <circle cx={cxs[i]} cy="160" r="5.5" fill="#060d1a" stroke={p.color} strokeWidth="1.8" strokeOpacity={r2(0.35 + 0.65 * a)} />
              <circle cx={cxs[i]} cy="160" r="2.4" fill={p.color} fillOpacity={r2(a)} />
              <text x={cxs[i]} y="177" textAnchor="middle" fontSize="10" fontWeight="700" fontFamily={MONO} fill={a > 0.5 ? p.color : "#64748b"}>
                {p.verb}
              </text>
            </g>
          );
        })}

        <text x="190" y="203" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily={MONO} fill="#e2e8f0">
          Funded grants · applied deployments
        </text>
      </svg>
    </div>
  );
}
