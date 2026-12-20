"use client";

import * as React from "react";

function useLoopClock(initial: number, speed: number): number {
  const [t, setT] = React.useState(initial);
  React.useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setT((prev) => (prev + dt * speed) % 1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [speed]);
  return t;
}

const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

const BANDS = [
  { nm: "450 nm", color: "#3b82f6" },
  { nm: "500 nm", color: "#06b6d4" },
  { nm: "550 nm", color: "#10b981" },
  { nm: "600 nm", color: "#84cc16" },
  { nm: "650 nm", color: "#eab308" },
  { nm: "700 nm", color: "#f97316" },
  { nm: "750 nm", color: "#ef4444" },
  { nm: "800 nm", color: "#ec4899" },
  { nm: "850 nm", color: "#d946ef" },
  { nm: "900 nm", color: "#a855f7" },
  { nm: "950 nm", color: "#6366f1" },
];

// Small, readable network: 3 -> 4 -> 4 -> 5 nodes
const NN_LAYERS = [
  { x: 120, color: "#38bdf8", nodes: [76, 100, 124] },
  { x: 152, color: "#22d3ee", nodes: [64, 88, 112, 136] },
  { x: 184, color: "#22d3ee", nodes: [64, 88, 112, 136] },
  { x: 216, color: "#c084fc", nodes: [52, 76, 100, 124, 148] },
];

const NN_EDGES = NN_LAYERS.slice(0, -1).flatMap((layer, li) => {
  const next = NN_LAYERS[li + 1];
  return layer.nodes.flatMap((y1) =>
    next.nodes.map((y2) => ({ x1: layer.x, y1, x2: next.x, y2, mid: (layer.x + next.x) / 2 }))
  );
});

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}

function r2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function RgbToHsiVisual() {
  const t = useLoopClock(0.75, 0.132);

  // Seamless loop fade at the very end
  const loopFade = t > 0.94 ? 1 - smoothstep(0.94, 1.0, t) : 1;

  // Stage 1: R, G, B planes converge into one RGB image (0.02 -> 0.20)
  const rgbConverge = smoothstep(0.02, 0.2, t);
  const spread = (1 - rgbConverge) * 10;

  // Stage 2: signal travels through the network (0.28 -> 0.72)
  const nnActive = smoothstep(0.28, 0.36, t) * (1 - smoothstep(0.62, 0.72, t));
  const signalX = 104 + smoothstep(0.32, 0.62, t) * (232 - 104);

  // Stage 3: hypercube appears, then the bands peel apart (0.54 -> 0.84)
  const hsiAppear = smoothstep(0.54, 0.64, t) * loopFade;
  const sep = smoothstep(0.62, 0.84, t);

  // Hypercube geometry: every band is a layer; depth axis = wavelength
  const N = BANDS.length;
  const LW = 44;
  const X0 = 262;
  const Y0 = 108;
  const dx = 22 + (54 - 22) * sep;
  const dy = -16 + (-40 + 16) * sep;
  const layers = BANDS.map((band, i) => ({ band, i })).reverse(); // back -> front

  const arrow1 = 0.25 + 0.75 * rgbConverge;
  const arrow2 = 0.25 + 0.75 * hsiAppear;

  return (
    <svg
      viewBox="0 0 380 215"
      className="h-full w-full bg-[#060d1a]"
      role="img"
      aria-label="RGB image converted to a hyperspectral cube by a deep neural network"
    >
      <defs>
        <clipPath id="rgb-plane-clip">
          <polygon points="0,10 70,0 70,84 0,94" />
        </clipPath>
        <radialGradient id="rgb-stage-glow" cx="50%" cy="46%" r="60%">
          <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#060d1a" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect x="0" y="0" width="380" height="215" fill="url(#rgb-stage-glow)" />

      {/* ---------- Stage 1: RGB input ---------- */}
      <g transform="translate(14, 52)" opacity={r2(loopFade)}>
        {[
          { dx: -spread, dy: -spread * 0.5, color: "#ef4444", label: "R" },
          { dx: 0, dy: 0, color: "#22c55e", label: "G" },
          { dx: spread, dy: spread * 0.5, color: "#3b82f6", label: "B" },
        ].map((ch) => (
          <g key={ch.label} transform={`translate(${r2(ch.dx)}, ${r2(ch.dy)})`}>
            <polygon
              points="0,10 70,0 70,84 0,94"
              fill={ch.color}
              fillOpacity="0.22"
              stroke={ch.color}
              strokeWidth="1.1"
            />
            <text
              x="6"
              y="24"
              fontSize="10"
              fontWeight="700"
              fontFamily={MONO}
              fill={ch.color}
              opacity={r2(1 - rgbConverge)}
            >
              {ch.label}
            </text>
          </g>
        ))}
        <g opacity={r2(rgbConverge)} clipPath="url(#rgb-plane-clip)">
          <image
            href="/images/apple.jpg"
            x="0"
            y="0"
            width="70"
            height="94"
            preserveAspectRatio="xMidYMid slice"
          />
        </g>
        <polygon
          points="0,10 70,0 70,84 0,94"
          fill="none"
          stroke="#7dd3fc"
          strokeWidth="1.2"
          opacity={r2(rgbConverge)}
        />
      </g>

      {/* flow arrows */}
      <path d="M 95 94 L 101 100 L 95 106" fill="none" stroke="#38bdf8" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" opacity={r2(arrow1)} />
      <path d="M 237 94 L 243 100 L 237 106" fill="none" stroke="#38bdf8" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" opacity={r2(arrow2)} />

      {/* ---------- Stage 2: deep network ---------- */}
      <g>
        {NN_EDGES.map((e, i) => {
          const prox = clamp01(1 - Math.abs(signalX - e.mid) / 26) * nnActive;
          return (
            <line
              key={i}
              x1={e.x1}
              y1={e.y1}
              x2={e.x2}
              y2={e.y2}
              stroke="#38bdf8"
              strokeWidth={r2(0.6 + prox * 0.5)}
              strokeOpacity={r2(0.16 + prox * 0.55)}
            />
          );
        })}
        {NN_LAYERS.map((layer, li) =>
          layer.nodes.map((ny) => {
            const g = clamp01(1 - Math.abs(signalX - layer.x) / 22) * nnActive;
            return (
              <g key={`${li}-${ny}`}>
                {g > 0.03 && (
                  <circle cx={layer.x} cy={ny} r={r2(4 + g * 6)} fill={layer.color} fillOpacity={r2(g * 0.28)} />
                )}
                <circle
                  cx={layer.x}
                  cy={ny}
                  r="3.7"
                  fill="#0b1626"
                  stroke={layer.color}
                  strokeWidth="1.3"
                  strokeOpacity={r2(0.6 + g * 0.4)}
                />
                <circle cx={layer.x} cy={ny} r="1.7" fill={layer.color} fillOpacity={r2(0.55 + g * 0.45)} />
              </g>
            );
          })
        )}
      </g>

      {/* ---------- Stage 3: hyperspectral cube ---------- */}
      <g opacity={r2(hsiAppear)} transform={`translate(0, ${r2((1 - hsiAppear) * 6)})`}>
        {layers.map(({ band, i }) => {
          const k = i / (N - 1);
          const x = X0 + dx * k;
          const y = Y0 + dy * k;
          return (
            <g key={band.nm}>
              <image
                href="/images/apple.jpg"
                x={r2(x)}
                y={r2(y)}
                width={LW}
                height={LW}
                preserveAspectRatio="xMidYMid slice"
              />
              <rect
                x={r2(x)}
                y={r2(y)}
                width={LW}
                height={LW}
                fill={band.color}
                fillOpacity={i === 0 ? 0.12 : 0.6}
                style={{ mixBlendMode: "color" }}
              />
              <rect
                x={r2(x)}
                y={r2(y)}
                width={LW}
                height={LW}
                fill="none"
                stroke={band.color}
                strokeWidth="1"
                strokeOpacity="0.95"
              />
            </g>
          );
        })}

        {sep > 0.6 && (
          <g opacity={r2(smoothstep(0.6, 0.8, sep))} fontFamily={MONO} fontSize="9.5" fontWeight="700" textAnchor="middle">
            <text x={X0 + LW / 2} y={Y0 + LW + 12} fill="#93c5fd">
              450 nm
            </text>
            <text x={X0 + dx + LW / 2} y={Y0 + dy - 5} fill="#a5b4fc">
              950 nm
            </text>
          </g>
        )}
      </g>

      {/* ---------- Captions ---------- */}
      <g fontFamily={MONO} textAnchor="middle">
        <text x="49" y="184" fontSize="11" fontWeight="700" fill="#e2e8f0">
          RGB image
        </text>
        <text x="49" y="198" fontSize="9" fill="#94a3b8">
          3 channels
        </text>

        <text x="168" y="184" fontSize="11" fontWeight="700" fill="#e2e8f0">
          Deep network
        </text>
        <text x="168" y="198" fontSize="9" fill="#94a3b8">
          RGB to spectra
        </text>

        <g opacity={r2(hsiAppear)}>
          <text x="312" y="184" fontSize="11" fontWeight="700" fill="#e2e8f0">
            HSI cube
          </text>
          <text x="312" y="198" fontSize="9" fill="#94a3b8">
            11 bands · 450-950 nm
          </text>
        </g>
      </g>
    </svg>
  );
}
