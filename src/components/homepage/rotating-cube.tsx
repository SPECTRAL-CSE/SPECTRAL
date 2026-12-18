"use client";

import * as React from "react";

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface Pt2 {
  x: number;
  y: number;
}

// 8 corners of the outer wireframe bounding cube
const CUBE_VERTS: Vec3[] = [
  { x: -1, y: -1, z: -1 },
  { x: 1, y: -1, z: -1 },
  { x: 1, y: 1, z: -1 },
  { x: -1, y: 1, z: -1 },
  { x: -1, y: -1, z: 1 },
  { x: 1, y: -1, z: 1 },
  { x: 1, y: 1, z: 1 },
  { x: -1, y: 1, z: 1 },
];

const CUBE_EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 0], // back face
  [4, 5], [5, 6], [6, 7], [7, 4], // front face
  [0, 4], [1, 5], [2, 6], [3, 7], // connectors
];

const CUBE_FACES: [number, number, number, number][] = [
  [4, 5, 6, 7],
  [1, 0, 3, 2],
  [5, 1, 2, 6],
  [0, 4, 7, 3],
  [0, 1, 5, 4],
  [3, 7, 6, 2],
];

interface SpectralBandDef {
  id: string;
  label: string;
  targetY: number;
  stroke: string;
  fill: string;
}

// 6 illustrative wavelength layers stacked from bottom (Blue) to top (NIR 950 nm)
const BAND_PLANES: SpectralBandDef[] = [
  {
    id: "blue-450",
    label: "Blue · 450 nm",
    targetY: 0.54,
    stroke: "#3b82f6",
    fill: "#2563eb",
  },
  {
    id: "green-550",
    label: "Green · 550 nm",
    targetY: 0.36,
    stroke: "#22c55e",
    fill: "#16a34a",
  },
  {
    id: "red-660",
    label: "Red · 660 nm",
    targetY: 0.18,
    stroke: "#ef4444",
    fill: "#dc2626",
  },
  {
    id: "red-edge-720",
    label: "Red Edge · 720 nm",
    targetY: 0.0,
    stroke: "#06b6d4",
    fill: "#0891b2",
  },
  {
    id: "nir-850",
    label: "NIR · 850 nm",
    targetY: -0.18,
    stroke: "#a855f7",
    fill: "#9333ea",
  },
  {
    id: "nir-950",
    label: "NIR · 950 nm",
    targetY: -0.36,
    stroke: "#ec4899",
    fill: "#db2777",
  },
];

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function r2(n: number): number {
  return Math.round(n * 100) / 100;
}

function rotate3D(v: Vec3, ax: number, ay: number): Vec3 {
  const cosY = Math.cos(ay);
  const sinY = Math.sin(ay);
  const x1 = v.x * cosY + v.z * sinY;
  const z1 = -v.x * sinY + v.z * cosY;

  const cosX = Math.cos(ax);
  const sinX = Math.sin(ax);
  const y2 = v.y * cosX - z1 * sinX;
  const z2 = v.y * sinX + z1 * cosX;

  return { x: x1, y: y2, z: z2 };
}

function projectPt(v: Vec3, cx = 230, cy = 230, scale = 180, dist = 5.2): Pt2 {
  const f = dist / (dist - v.z);
  return {
    x: r2(cx + v.x * scale * f),
    y: r2(cy + v.y * scale * f),
  };
}

function toPointsStr(pts: Pt2[]): string {
  return pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
}

export function RotatingCube() {
  const [state, setState] = React.useState({
    ax: -0.44,
    ay: 0.62,
    t: 0.78, // Start at formed state on SSR / reduced motion
  });
  const hoveredRef = React.useRef(false);
  const pointerTarget = React.useRef({ ax: -0.44, speedY: 0.005 });

  React.useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    let rafId = 0;
    const tick = () => {
      setState((prev) => ({
        ax: prev.ax + (pointerTarget.current.ax - prev.ax) * 0.06,
        ay: prev.ay + pointerTarget.current.speedY,
        t: performance.now() / 3800,
      }));
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const dragRef = React.useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (dragRef.current.active) {
      const dx = e.clientX - dragRef.current.lastX;
      const dy = e.clientY - dragRef.current.lastY;
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;
      setState((prev) => ({
        ...prev,
        ax: Math.max(-1.35, Math.min(1.35, prev.ax + dy * 0.008)),
        ay: prev.ay + dx * 0.008,
      }));
      pointerTarget.current.ax = Math.max(
        -1.35,
        Math.min(1.35, pointerTarget.current.ax + dy * 0.008)
      );
      return;
    }
    if (!hoveredRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    pointerTarget.current = {
      ax: -0.44 + ny * 0.75,
      speedY: nx * 0.025,
    };
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const { ax, ay, t } = state;
  // Seamless 0..1 animation cycle
  const cycle = t % 1;

  // Step 1 (0.00-0.18): Camera init & optical glow
  // Step 2 (0.18-0.34): Image capturing & scan sweep
  // Step 3 (0.34-0.66): SPECTRAL band extraction & display, then fade out
  // Step 4 (0.68-0.94): SPECTRAL reflectance curve only (layers gone)
  // Fade out (0.94-1.00) for seamless loop
  const loopFade = cycle > 0.94 ? 1 - smoothstep(0.94, 1.0, cycle) : 1;
  const beamIntensity =
    cycle < 0.54
      ? smoothstep(0.0, 0.05, cycle) * (1 - smoothstep(0.46, 0.54, cycle))
      : 0;
  const scanProgress =
    cycle >= 0 && cycle <= 0.52 ? smoothstep(0.0, 0.52, cycle) : 0;
  const shutterPulse =
    cycle >= 0.18 && cycle <= 0.26 ? Math.sin(((cycle - 0.18) / 0.08) * Math.PI) : 0;
  const bandsFadeOut = cycle >= 0.6 ? 1 - smoothstep(0.6, 0.68, cycle) : 1;

  // Transform outer cube vertices
  const tVerts = CUBE_VERTS.map((v) => rotate3D(v, ax, ay));
  const pVerts = tVerts.map((v) => projectPt(v));

  const edges = CUBE_EDGES.map(([a, b]) => ({
    a: pVerts[a],
    b: pVerts[b],
    avgZ: (tVerts[a].z + tVerts[b].z) / 2,
  })).sort((e1, e2) => e1.avgZ - e2.avgZ);

  const glassFaces = CUBE_FACES.map((indices) => {
    const avgZ = indices.reduce((s, i) => s + tVerts[i].z, 0) / 4;
    const pts = toPointsStr(indices.map((i) => pVerts[i]));
    return { avgZ, pts };
  }).sort((f1, f2) => f1.avgZ - f2.avgZ);

  // --- SPECIM IQ Hyperspectral Camera (positioned INSIDE upper cube) ---
  const camY = -0.68 + 0.012 * Math.sin(t * Math.PI * 2);
  const projCam = (lx: number, ly: number, lz: number) =>
    projectPt(rotate3D({ x: lx, y: camY + ly, z: lz }, ax, ay));

  // Camera main body box (compact handheld SPECIM IQ silhouette)
  const bw = 0.26;
  const bh = 0.14;
  const bd = 0.18;
  const bodyVerts: Vec3[] = [
    { x: -bw, y: -bh, z: -bd },
    { x: bw, y: -bh, z: -bd },
    { x: bw, y: bh, z: -bd },
    { x: -bw, y: bh, z: -bd },
    { x: -bw, y: -bh, z: bd },
    { x: bw, y: -bh, z: bd },
    { x: bw, y: bh, z: bd },
    { x: -bw, y: bh, z: bd },
  ];
  const tBody = bodyVerts.map((v) =>
    rotate3D({ x: v.x, y: camY + v.y, z: v.z }, ax, ay)
  );
  const pBody = tBody.map((v) => projectPt(v));
  const bodyFaces = CUBE_FACES.map((indices, idx) => ({
    avgZ: indices.reduce((s, i) => s + tBody[i].z, 0) / 4,
    pts: toPointsStr(indices.map((i) => pBody[i])),
    shade: idx === 4 ? "#334155" : idx === 0 ? "#1e293b" : "#0f172a",
  })).sort((a, b) => a.avgZ - b.avgZ);

  // Downward-facing SPECIM IQ optical lens & blue glow ring
  const lensCenter = projCam(0, bh + 0.06, 0);
  const lensBase = projCam(0, bh, 0);
  const statusLed = projCam(bw * 0.65, -bh * 0.2, bd + 0.01);

  // --- Wheat Leaf / Plant Sample at bottom of cube (y = 0.85) ---
  const leafY = 0.85;
  const leafOutline3D: Vec3[] = [
    { x: -0.56, y: leafY, z: 0.06 },
    { x: -0.32, y: leafY - 0.03, z: -0.14 },
    { x: 0.0, y: leafY - 0.04, z: -0.16 },
    { x: 0.34, y: leafY - 0.02, z: -0.09 },
    { x: 0.58, y: leafY, z: 0.02 },
    { x: 0.34, y: leafY, z: 0.14 },
    { x: 0.0, y: leafY, z: 0.18 },
    { x: -0.32, y: leafY, z: 0.15 },
  ];
  const pLeaf = leafOutline3D.map((v) => projectPt(rotate3D(v, ax, ay)));
  const leafMidrib = [
    { x: -0.54, y: leafY, z: 0.06 },
    { x: 0.0, y: leafY - 0.02, z: 0.01 },
    { x: 0.56, y: leafY, z: 0.02 },
  ].map((v) => projectPt(rotate3D(v, ax, ay)));

  // Scanning beam cone from SPECIM IQ lens onto wheat leaf
  const scanX = -0.45 + scanProgress * 0.9;
  const scanHalfW = cycle >= 0.18 && cycle <= 0.34 ? 0.14 : 0.32;
  const beamTarget3D: Vec3[] = [
    { x: scanX - scanHalfW, y: leafY, z: -0.22 },
    { x: scanX + scanHalfW, y: leafY, z: -0.22 },
    { x: scanX + scanHalfW, y: leafY, z: 0.22 },
    { x: scanX - scanHalfW, y: leafY, z: 0.22 },
  ];
  const pBeamTarget = beamTarget3D.map((v) => projectPt(rotate3D(v, ax, ay)));

  // --- Depth-sorted SPECTRAL Band Layers emerging from the leaf ---
  const spectralLayers = BAND_PLANES.map((band, idx) => {
    const startT = 0.34 + idx * 0.032;
    const endT = startT + 0.12;
    const emerge = smoothstep(startT, endT, cycle) * bandsFadeOut;
    const floatOffset =
      cycle >= 0.5 && cycle < 0.68
        ? 0.012 * Math.sin(t * Math.PI * 4 + idx * 0.8)
        : 0;
    const curY = leafY + (band.targetY - leafY) * emerge + floatOffset;

    const half = 0.58;
    const corners3D: Vec3[] = [
      { x: -half, y: curY, z: -half },
      { x: half, y: curY, z: -half },
      { x: half, y: curY, z: half },
      { x: -half, y: curY, z: half },
    ];
    const tCorners = corners3D.map((v) => rotate3D(v, ax, ay));
    const pCorners = tCorners.map((v) => projectPt(v));
    const avgZ = tCorners.reduce((s, v) => s + v.z, 0) / 4;

    // Rightmost corner for floating wavelength label
    const labelPt = pCorners.reduce((best, cur) =>
      cur.x > best.x ? cur : best
    );

    return {
      ...band,
      emerge,
      avgZ,
      pts: toPointsStr(pCorners),
      labelPt,
    };
  }).sort((a, b) => a.avgZ - b.avgZ);

  // --- 3D SPECTRAL Reflectance Curve (400 nm -> 1000 nm) with X/Y Axes ---
  // Appears immediately as the scan happens
  const curveProgress = smoothstep(0.22, 0.42, cycle) * loopFade;
  const curveSamples: Array<{ x: number; r: number }> = [
    { x: -0.54, r: 0.05 }, // 400 nm
    { x: -0.42, r: 0.08 }, // 450 nm (Blue)
    { x: -0.26, r: 0.28 }, // 550 nm (Green peak)
    { x: -0.06, r: 0.11 }, // 660 nm (Red dip)
    { x: 0.08, r: 0.42 },  // 720 nm (Red Edge)
    { x: 0.30, r: 0.82 },  // 850 nm (NIR plateau)
    { x: 0.54, r: 0.76 },  // 1000 nm
  ];
  const curveBaseY = 0.54;
  const curveHeight = 0.92;
  const curveZ = 0.62;
  const pCurve = curveSamples.map((pt) =>
    projectPt(
      rotate3D(
        {
          x: pt.x,
          y: curveBaseY - pt.r * curveHeight * curveProgress,
          z: curveZ,
        },
        ax,
        ay
      )
    )
  );
  const pAxisOrigin = projectPt(rotate3D({ x: -0.56, y: curveBaseY, z: curveZ }, ax, ay));
  const pAxisXEnd = projectPt(rotate3D({ x: 0.58, y: curveBaseY, z: curveZ }, ax, ay));
  const pAxisYEnd = projectPt(
    rotate3D({ x: -0.56, y: curveBaseY - curveHeight, z: curveZ }, ax, ay)
  );
  const xTicks = [
    { label: "400", x: -0.54 },
    { label: "700", x: 0.02 },
    { label: "1000 nm", x: 0.54 },
  ].map((tk) => ({
    label: tk.label,
    pt: projectPt(rotate3D({ x: tk.x, y: curveBaseY + 0.04, z: curveZ }, ax, ay)),
  }));

  const stageStatus =
    cycle < 0.18
      ? "INITIALIZING"
      : cycle < 0.34
        ? "CAPTURING"
        : cycle < 0.68
          ? "EXTRACTING BANDS"
          : "SPECTRAL SIGNATURE";

  return (
    <div className="relative flex w-full flex-col items-center justify-center">
      <svg
        viewBox="0 0 460 460"
        className="mx-auto aspect-square h-auto w-full max-w-[300px] cursor-grab select-none touch-none active:cursor-grabbing sm:max-w-[380px] lg:max-w-[420px]"
        role="img"
        aria-label="3D SPECIM IQ Hyperspectral Camera capturing SPECTRAL bands from a mango sample inside a transparent cube"
        onPointerEnter={() => {
          hoveredRef.current = true;
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={() => {
          hoveredRef.current = false;
          dragRef.current.active = false;
          pointerTarget.current = { ax: -0.44, speedY: 0.005 };
        }}
      >
        <defs>
          <filter id="neon-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="specim-beam" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.06" />
          </linearGradient>
        </defs>

        {/* Back wireframe edges */}
        {edges
          .filter((e) => e.avgZ <= 0)
          .map((e, i) => (
            <line
              key={`be-${i}`}
              x1={e.a.x}
              y1={e.a.y}
              x2={e.b.x}
              y2={e.b.y}
              stroke="#38bdf8"
              strokeOpacity="0"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          ))}

        {/* Back glass faces */}
        {glassFaces
          .filter((f) => f.avgZ <= 0)
          .map((f, i) => (
            <polygon
              key={`bf-${i}`}
              points={f.pts}
              fill="#0ea5e9"
              fillOpacity="0"
            />
          ))}

        {/* Photorealistic 3D Mango Sample at bottom of cube */}
        {(() => {
          const cx =
            pLeaf.reduce((acc, p) => acc + p.x, 0) / Math.max(1, pLeaf.length);
          const cy =
            pLeaf.reduce((acc, p) => acc + p.y, 0) / Math.max(1, pLeaf.length);
          const cosA = Math.cos(ay);
          const scaleX = (cosA >= 0 ? 1 : -1) * (0.65 + 0.35 * Math.abs(cosA));
          return (
            <g transform={`translate(${r2(cx)}, ${r2(cy)}) scale(${r2(scaleX * 1.45)}, 1.45)`}>
              <image
                href="/images/mango-3d.jpg"
                x="-36"
                y="-28"
                width="72"
                height="56"
                preserveAspectRatio="xMidYMid meet"
                style={{ mixBlendMode: "multiply" }}
              />
            </g>
          );
        })()}

        {/* Optical Scanning Beam from SPECIM IQ lens to Wheat Leaf */}
        {beamIntensity > 0.02 && (
          <g opacity={r2(beamIntensity)}>
            {pBeamTarget.map((corner, i) => {
              const next = pBeamTarget[(i + 1) % 4];
              return (
                <polygon
                  key={`beam-${i}`}
                  points={`${lensCenter.x.toFixed(1)},${lensCenter.y.toFixed(1)} ${corner.x.toFixed(1)},${corner.y.toFixed(1)} ${next.x.toFixed(1)},${next.y.toFixed(1)}`}
                  fill="url(#specim-beam)"
                />
              );
            })}
            <polygon
              points={toPointsStr(pBeamTarget)}
              fill="#22d3ee"
              fillOpacity="0.22"
              stroke="#38bdf8"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
          </g>
        )}

        {/* Emerging 3D Hyperspectral Band Layers (disabled) */}
        {false && spectralLayers.map(
          (layer) =>
            layer.emerge > 0.02 && (
              <g key={layer.id} opacity={r2(layer.emerge)}>
                <polygon
                  points={layer.pts}
                  fill={layer.fill}
                  fillOpacity="0.24"
                  stroke={layer.stroke}
                  strokeWidth="1.5"
                  filter="url(#neon-glow)"
                />
                {layer.emerge > 0.65 && (
                  <text
                    x={r2(layer.labelPt.x + 8)}
                    y={r2(layer.labelPt.y + 3)}
                    textAnchor="start"
                    className="fill-slate-700 font-mono text-[8px] font-semibold dark:fill-slate-200"
                  >
                    {layer.label}
                  </text>
                )}
              </g>
            )
        )}

        {/* 3D SPECTRAL Reflectance Curve (400 - 1000 nm) with X/Y Axes */}
        {curveProgress > 0.04 && (
          <g opacity={r2(curveProgress)}>
            {/* X-axis (Wavelength: 400 - 1000 nm) & Y-axis (Reflectance %) */}
            <line
              x1={pAxisOrigin.x}
              y1={pAxisOrigin.y}
              x2={pAxisXEnd.x}
              y2={pAxisXEnd.y}
              stroke="#64748b"
              strokeWidth="1.2"
            />
            <line
              x1={pAxisOrigin.x}
              y1={pAxisOrigin.y}
              x2={pAxisYEnd.x}
              y2={pAxisYEnd.y}
              stroke="#64748b"
              strokeWidth="1.2"
            />
            {xTicks.map((tk) => (
              <text
                key={tk.label}
                x={tk.pt.x}
                y={r2(tk.pt.y + 8)}
                textAnchor="middle"
                className="fill-slate-500 font-mono text-[7.5px] dark:fill-slate-400"
              >
                {tk.label}
              </text>
            ))}

            <polyline
              points={toPointsStr(pCurve)}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#neon-glow)"
            />
            {pCurve.map((pt, idx) => (
              <circle
                key={`cp-${idx}`}
                cx={pt.x}
                cy={pt.y}
                r="2.6"
                fill="#e0f2fe"
                stroke="#0284c7"
                strokeWidth="1.2"
              />
            ))}
          </g>
        )}

        {/* SPECIM IQ Handheld Hyperspectral Camera (INSIDE upper cube) */}
        <g>
          {bodyFaces.map((f, i) => (
            <polygon
              key={`cam-${i}`}
              points={f.pts}
              fill={f.shade}
              stroke="#38bdf8"
              strokeOpacity="0.55"
              strokeWidth="1"
            />
          ))}
          {/* Downward optical lens barrel & blue optical glow */}
          <line
            x1={lensBase.x}
            y1={lensBase.y}
            x2={lensCenter.x}
            y2={lensCenter.y}
            stroke="#0f172a"
            strokeWidth="10"
            strokeLinecap="round"
          />
          {/* SPECIM IQ Protruding Concentric Optical Lens (rotates in 3D with camera) */}
          <g
            transform={`translate(${r2(lensCenter.x)}, ${r2(lensCenter.y)}) scale(${r2(
              Math.max(0.25, Math.abs(Math.cos(ay)))
            )}, 1)`}
          >
            <circle
              cx={0}
              cy={0}
              r={r2(9.5 + shutterPulse * 2)}
              fill="#020617"
              stroke="#334155"
              strokeWidth="2"
            />
            <circle
              cx={0}
              cy={0}
              r={r2(7 + shutterPulse * 2)}
              fill="#0ea5e9"
              fillOpacity={r2(0.32 + shutterPulse * 0.45)}
              stroke="#38bdf8"
              strokeWidth="1.4"
              filter="url(#neon-glow)"
            />
            {/* Blue/Green/Reddish optical glass reflections */}
            <circle cx={-1.5} cy={-1.5} r="2.2" fill="#22d3ee" fillOpacity="0.75" />
            <circle cx={2} cy={1.5} r="1.4" fill="#f43f5e" fillOpacity="0.55" />
            {/* Small secondary optical sensor above main lens */}
            <circle
              cx={0}
              cy={-13}
              r="2.2"
              fill="#0f172a"
              stroke="#64748b"
              strokeWidth="1"
            />
          </g>
          {/* Signature SPECIM IQ orange control button */}
          <circle
            cx={statusLed.x}
            cy={statusLed.y}
            r="2.6"
            fill="#f97316"
            stroke="#fed7aa"
            strokeWidth="0.6"
          />
        </g>

        {/* Front glass faces */}
        {glassFaces
          .filter((f) => f.avgZ > 0)
          .map((f, i) => (
            <polygon
              key={`ff-${i}`}
              points={f.pts}
              fill="#38bdf8"
              fillOpacity="0"
            />
          ))}

        {/* Front wireframe edges */}
        {edges
          .filter((e) => e.avgZ > 0)
          .map((e, i) => (
            <line
              key={`fe-${i}`}
              x1={e.a.x}
              y1={e.a.y}
              x2={e.b.x}
              y2={e.b.y}
              stroke="#0284c7"
              strokeOpacity="0"
              strokeWidth="2"
              strokeLinecap="round"
              filter="url(#neon-glow)"
            />
          ))}
      </svg>

      {/* Subtle scientific acquisition status caption */}
      <div className="mt-1 flex items-center gap-2 font-mono text-[11px] tracking-wider text-slate-500 dark:text-slate-400">
        <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
        <span>SPECIM IQ · {stageStatus}</span>
      </div>
    </div>
  );
}
