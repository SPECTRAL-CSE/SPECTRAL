"use client";

import * as React from "react";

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

const NN_LAYERS = [
  { x: 158, label: "RGB Input", nodes: [92, 118, 144] },
  { x: 196, label: "Feature Extraction", nodes: [78, 102, 126, 150] },
  { x: 234, label: "Deep Feature Learning", nodes: [78, 102, 126, 150] },
  { x: 272, label: "SPECTRAL Reconstruction", nodes: [84, 108, 132, 156] },
];

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}

export function RgbToHsiVisual() {
  const [t, setT] = React.useState(0.75);

  React.useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    let rafId = 0;
    const tick = () => {
      setT((prev) => (prev + 0.0022) % 1);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Seamless loop fade at the very end
  const loopFade = t > 0.94 ? 1 - smoothstep(0.94, 1.0, t) : 1;

  // Stage 1: R, G, B planes converge (0.00 -> 0.22), and stay visible on the left
  const rgbConverge = smoothstep(0.02, 0.2, t);
  const channelSpread = (1 - rgbConverge) * 12;
  const rgbOpacity = loopFade;

  // Stage 2: Neural network signal pulse (0.30 -> 0.62)
  const nnActive = smoothstep(0.28, 0.36, t) * (1 - smoothstep(0.62, 0.72, t));
  const signalX = 128 + smoothstep(0.32, 0.62, t) * (236 - 128);

  // Stage 3: HSI cube emergence & 11-band separation (0.56 -> 0.84)
  const hsiAppear = smoothstep(0.54, 0.64, t) * loopFade;
  const bandSeparate = smoothstep(0.62, 0.84, t);

  return (
    <svg
      viewBox="0 0 380 215"
      className="h-full w-full bg-[#060d1a]"
      role="img"
      aria-label="3D RGB to Hyperspectral Image Reconstruction via Deep Learning Neural Network"
    >
      <defs>
        <clipPath id="leaf-patch-clip">
          <polygon points="0,12 72,0 72,88 0,100" />
        </clipPath>
        <radialGradient id="rgb-stage-glow" cx="50%" cy="48%" r="58%">
          <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#060d1a" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect x="0" y="0" width="380" height="215" fill="url(#rgb-stage-glow)" />

      {/* Subtle 3D perspective floor grid */}
      <g stroke="#1e293b" strokeWidth="0.75" opacity="0.85">
        <line x1="10" y1="184" x2="370" y2="184" />
        <line x1="24" y1="170" x2="356" y2="170" />
        <line x1="48" y1="156" x2="332" y2="156" />
      </g>

      {/* STAGE 1: RGB Image Construction (Left) */}
      <g transform="translate(16, 44)" opacity={Math.round(rgbOpacity * 100) / 100}>
        {/* R, G, B separated channel planes converging */}
        {[
          { dx: -channelSpread, dy: -channelSpread * 0.4, color: "#ef4444", label: "R" },
          { dx: 0, dy: 0, color: "#22c55e", label: "G" },
          { dx: channelSpread, dy: channelSpread * 0.4, color: "#3b82f6", label: "B" },
        ].map((ch) => (
          <g key={ch.label} transform={`translate(${ch.dx}, ${ch.dy})`}>
            <polygon
              points="0,12 72,0 72,88 0,100"
              fill={ch.color}
              fillOpacity="0.24"
              stroke={ch.color}
              strokeWidth="1.2"
            />
          </g>
        ))}

        {/* Converged realistic plant RGB image */}
        <g opacity={Math.round(rgbConverge * 100) / 100} clipPath="url(#leaf-patch-clip)">
          <image
            href="/images/apple.jpg"
            x="0"
            y="0"
            width="72"
            height="100"
            preserveAspectRatio="xMidYMid slice"
          />
        </g>
        <polygon
          points="0,12 72,0 72,88 0,100"
          fill="none"
          stroke="#0284c7"
          strokeWidth="1.4"
          opacity={Math.round(rgbConverge * 100) / 100}
        />
      </g>
      <text
        x="54"
        y="164"
        textAnchor="middle"
        className="fill-slate-200 font-mono text-[8.5px] font-bold"
      >
        RGB Input (3 Ch)
      </text>

      {/* STAGE 2: 3D Deep Learning Neural Network (Center) */}
      <g>
        {/* Connecting edges between layers */}
        {NN_LAYERS.slice(0, -1).map((layer, lIdx) => {
          const next = NN_LAYERS[lIdx + 1];
          const lx1 = 128 + lIdx * 36;
          const lx2 = 128 + (lIdx + 1) * 36;
          return layer.nodes.flatMap((y1) =>
            next.nodes.map((y2) => (
              <line
                key={`${lIdx}-${y1}-${y2}`}
                x1={lx1}
                y1={y1 - 14}
                x2={lx2}
                y2={y2 - 14}
                className="stroke-slate-700"
                strokeWidth="0.8"
                strokeOpacity={0.65 + nnActive * 0.35}
              />
            ))
          );
        })}

        {/* Animated signal wave traveling through the network */}
        {nnActive > 0.05 && (
          <circle
            cx={Math.round(signalX * 10) / 10}
            cy="102"
            r="16"
            fill="#06b6d4"
            fillOpacity={Math.round(nnActive * 0.28 * 100) / 100}
          />
        )}

        {/* 3D layer frames & glowing nodes */}
        {NN_LAYERS.map((layer, idx) => {
          const lx = 128 + idx * 36;
          return (
            <g key={layer.label}>
              <rect
                x={lx - 8}
                y="46"
                width="16"
                height="104"
                rx="3"
                fill="#0ea5e9"
                fillOpacity={0.06 + nnActive * 0.09}
                stroke="#38bdf8"
                strokeOpacity={0.4 + nnActive * 0.45}
                strokeWidth="1"
              />
              {layer.nodes.map((ny) => {
                const dist = Math.abs(signalX - lx);
                const nodeGlow = nnActive > 0.05 && dist < 18 ? 1 : 0.45;
                return (
                  <circle
                    key={`${idx}-${ny}`}
                    cx={lx}
                    cy={ny - 14}
                    r="3.6"
                    fill={idx === 0 ? "#38bdf8" : idx === 3 ? "#a855f7" : "#06b6d4"}
                    fillOpacity={nodeGlow}
                  />
                );
              })}
            </g>
          );
        })}

        {/* Architecture stage labels */}
        <text x="128" y="34" textAnchor="middle" className="fill-sky-300 font-mono text-[7.5px] font-bold">
          Input
        </text>
        <text x="164" y="164" textAnchor="middle" className="fill-sky-300 font-mono text-[7.5px] font-bold">
          Features
        </text>
        <text x="200" y="34" textAnchor="middle" className="fill-sky-300 font-mono text-[7.5px] font-bold">
          Deep Net
        </text>
        <text x="236" y="164" textAnchor="middle" className="fill-sky-300 font-mono text-[7.5px] font-bold">
          Reconstruct
        </text>
      </g>

      {/* STAGE 3: Reconstructed 3D Hyperspectral Data Cube (Right) */}
      <g opacity={Math.round(hsiAppear * 100) / 100}>
        {BANDS.map((band, idx) => {
          const spreadY = (idx - 5) * 6.4 * bandSeparate;
          const spreadX = (idx - 5) * 1.8 * bandSeparate;
          const x0 = 282 + spreadX;
          const y0 = 66 - spreadY;
          return (
            <g key={band.nm}>
              <polygon
                points={`${x0},${y0 + 12} ${x0 + 62},${y0} ${x0 + 62},${y0 + 54} ${x0},${y0 + 66}`}
                fill={band.color}
                fillOpacity="0.24"
                stroke={band.color}
                strokeWidth="1.2"
              />
              {bandSeparate > 0.7 && (idx === 0 || idx === 5 || idx === 10) && (
                <text
                  x={x0 + 66}
                  y={y0 + 14}
                  className="fill-slate-200 font-mono text-[7.5px] font-bold"
                >
                  {band.nm}
                </text>
              )}
            </g>
          );
        })}

        <text
          x="315"
          y="164"
          textAnchor="middle"
          className="fill-slate-100 font-mono text-[8.5px] font-bold"
        >
          HSI Cube
        </text>
      </g>
    </svg>
  );
}
