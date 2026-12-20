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

const ARTIFACTS = [
  { kind: "data", label: "HSI Datasets", sub: "ENVI / HDF5", exts: [".hdr", ".h5"], color: "#38bdf8", y: 36 },
  { kind: "code", label: "Open Code", sub: "PyTorch / XAI", exts: [".py", ".ipynb"], color: "#34d399", y: 82 },
  { kind: "model", label: "Model Weights", sub: "Checkpoints", exts: [".pt", ".pth"], color: "#a855f7", y: 128 },
];

const ROW_X = 24;
const ROW_W = 332;
const ROW_H = 42;
const RING_R = 11;
const RING_C = 2 * Math.PI * RING_R;

function ArtIcon({ kind, color }: { kind: string; color: string }) {
  const p = { stroke: color, strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };
  if (kind === "data") {
    return (
      <g {...p}>
        <ellipse cx="0" cy="-6" rx="7.5" ry="2.8" />
        <path d="M -7.5 -6 V 0 C -7.5 2.2 -4 3.6 0 3.6 C 4 3.6 7.5 2.2 7.5 0 V -6" />
        <path d="M -7.5 0 V 6 C -7.5 8.2 -4 9.6 0 9.6 C 4 9.6 7.5 8.2 7.5 6 V 0" />
      </g>
    );
  }
  if (kind === "code") {
    return (
      <g {...p}>
        <path d="M -4.5 -5.5 L -10 0 L -4.5 5.5" />
        <path d="M 4.5 -5.5 L 10 0 L 4.5 5.5" />
        <path d="M 1.8 -7.5 L -1.8 7.5" />
      </g>
    );
  }
  return (
    <g {...p}>
      <circle cx="-7" cy="-5" r="2.3" />
      <circle cx="-7" cy="5" r="2.3" />
      <circle cx="0" cy="0" r="2.6" />
      <circle cx="7" cy="0" r="2.3" />
      <path d="M -4.8 -4 L -2.4 -1.6 M -4.8 4 L -2.4 1.6 M 2.6 0 H 4.7" />
    </g>
  );
}

export function ResourcesHeroVisual() {
  const svgRef = React.useRef<SVGSVGElement>(null);
  const t = useSceneClock(svgRef, 0.14, 0.78);

  const loopFade = t > 0.94 ? 1 - smoothstep(0.94, 1.0, t) : 1;
  const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 8);

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-lg bg-[#060d1a] p-2 select-none">
      <svg
        ref={svgRef}
        viewBox="0 0 380 215"
        className="h-full w-full"
        fill="none"
        role="img"
        aria-label="Open datasets, code repositories and pretrained model weights available for download"
      >
        <defs>
          <radialGradient id="res-bg" cx="50%" cy="45%" r="62%">
            <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#060d1a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="res-row" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#0f1d36" />
            <stop offset="100%" stopColor="#0a1426" />
          </linearGradient>
          <filter id="res-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="2" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect x="0" y="0" width="380" height="215" fill="url(#res-bg)" />

        {/* header pill */}
        <rect x="24" y="8" width="132" height="20" rx="10" fill="#09111e" stroke="#1e3a5f" />
        <circle cx="38" cy="18" r="3.2" fill="#34d399" fillOpacity={r2(0.45 + 0.55 * pulse)} filter="url(#res-glow)" />
        <text x="48" y="21.6" fontSize="9.5" fontWeight="700" fontFamily={MONO} fill="#6ee7b7">
          OPEN RESOURCES
        </text>

        {ARTIFACTS.map((art, idx) => {
          const pop = smoothstep(0.06 + idx * 0.14, 0.24 + idx * 0.14, t) * loopFade;
          const prog = (((t * 2.2 - idx * 0.3) % 1) + 1) % 1;
          const bounce = r1(1.4 * Math.sin(t * Math.PI * 12 + idx));
          const ringX = ROW_X + ROW_W - 24;
          const ringY = art.y + ROW_H / 2;

          // file-type chips, right aligned before the download ring
          const widths = art.exts.map((e) => r1(e.length * 5.7 + 12));
          let cursor = ringX - RING_R - 10;
          const chips = [...art.exts]
            .map((e, i) => ({ e, w: widths[i] }))
            .reverse()
            .map((c) => {
              cursor -= c.w;
              const x = cursor;
              cursor -= 4;
              return { ...c, x };
            })
            .reverse();

          return (
            <g key={art.label} opacity={r2(pop)} transform={`translate(${r1((1 - pop) * 14)}, 0)`}>
              <rect x={ROW_X} y={art.y} width={ROW_W} height={ROW_H} rx="10" fill="url(#res-row)" stroke={art.color} strokeOpacity="0.55" strokeWidth="1.1" />
              <rect x={ROW_X + 14} y={art.y} width="56" height="2.2" rx="1.1" fill={art.color} fillOpacity="0.7" />

              {/* icon tile */}
              <rect x={ROW_X + 10} y={art.y + 7} width="28" height="28" rx="8" fill={art.color} fillOpacity="0.13" stroke={art.color} strokeOpacity="0.6" />
              <g transform={`translate(${ROW_X + 24}, ${art.y + 21})`}>
                <ArtIcon kind={art.kind} color={art.color} />
              </g>

              <text x={ROW_X + 48} y={art.y + 19} fontSize="11" fontWeight="700" fontFamily={MONO} fill="#f1f5f9">
                {art.label}
              </text>
              <text x={ROW_X + 48} y={art.y + 32} fontSize="9.5" fontFamily={MONO} fill="#94a3b8">
                {art.sub}
              </text>

              {chips.map((c) => (
                <g key={c.e}>
                  <rect x={c.x} y={art.y + 14} width={c.w} height="15" rx="7.5" fill="#09111e" stroke={art.color} strokeOpacity="0.5" />
                  <text x={r1(c.x + c.w / 2)} y={art.y + 24.6} textAnchor="middle" fontSize="9.5" fontFamily={MONO} fill={art.color}>
                    {c.e}
                  </text>
                </g>
              ))}

              {/* download ring */}
              <circle cx={ringX} cy={ringY} r={RING_R} fill="#09111e" stroke="#1a2a44" strokeWidth="2.6" />
              <circle
                cx={ringX}
                cy={ringY}
                r={RING_R}
                fill="none"
                stroke={art.color}
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeDasharray={RING_C}
                strokeDashoffset={r1(RING_C * (1 - prog))}
                transform={`rotate(-90 ${ringX} ${ringY})`}
                filter="url(#res-glow)"
              />
              <g transform={`translate(${ringX}, ${r1(ringY + bounce * 0.5)})`} stroke={art.color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d="M 0 -4.5 V 3" />
                <path d="M -3.6 -0.4 L 0 3.4 L 3.6 -0.4" />
              </g>
            </g>
          );
        })}

        <text x="190" y="203" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily={MONO} fill="#e2e8f0">
          Open science · datasets · code
        </text>
      </svg>
    </div>
  );
}
