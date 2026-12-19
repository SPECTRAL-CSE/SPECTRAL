"use client";

import * as React from "react";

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

/**
 * Lightweight animation clock that pauses when off-screen or when
 * prefers-reduced-motion is enabled.
 */
function useSceneClock(
  ref: React.RefObject<SVGSVGElement | null>,
  speed: number,
  initialT = 0.72
): number {
  const [t, setT] = React.useState(initialT);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    let visible = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    observer.observe(el);

    let rafId = 0;
    const tick = () => {
      if (visible) {
        setT((prev) => (prev + speed) % 1);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(rafId);
    };
  }, [ref, speed]);

  return t;
}

/* ============================================================================
 * DOMAIN 01: HYPERSPECTRAL IMAGING
 * SPECIM IQ Camera inside 3D Cube -> Plant Sample -> Emerging SPECTRAL Bands
 * ============================================================================ */
const HSI_BANDS = [
  { nm: "450 nm", y: 122, color: "#3b82f6" },
  { nm: "550 nm", y: 110, color: "#22c55e" },
  { nm: "660 nm", y: 98, color: "#ef4444" },
  { nm: "720 nm", y: 86, color: "#06b6d4" },
  { nm: "850 nm", y: 74, color: "#a855f7" },
  { nm: "950 nm", y: 62, color: "#ec4899" },
];

export function HyperspectralCubeDomainVisual() {
  const svgRef = React.useRef<SVGSVGElement>(null);
  const t = useSceneClock(svgRef, 0.0024, 0.78);

  const loopFade = t > 0.94 ? 1 - smoothstep(0.94, 1.0, t) : 1;
  const beamOn = smoothstep(0.04, 0.16, t) * (1 - smoothstep(0.36, 0.44, t));
  const scanX = 160 + smoothstep(0.18, 0.36, t) * 60;

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 380 215"
      className="h-full w-full bg-[#060d1a]"
      role="img"
      aria-label="SPECIM IQ Hyperspectral Camera capturing SPECTRAL bands inside a 3D cube"
    >
      <defs>
        <linearGradient id="dom1-beam" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.06" />
        </linearGradient>
      </defs>

      {/* Transparent 3D Glass Cube Frame */}
      <polygon points="105,36 275,36 295,54 125,54" fill="#0ea5e9" fillOpacity="0.05" stroke="#38bdf8" strokeOpacity="0.4" strokeWidth="1" />
      <polygon points="105,168 275,168 295,186 125,186" fill="#0ea5e9" fillOpacity="0.06" stroke="#38bdf8" strokeOpacity="0.45" strokeWidth="1" />
      <line x1="105" y1="36" x2="105" y2="168" stroke="#38bdf8" strokeOpacity="0.35" strokeWidth="1" />
      <line x1="275" y1="36" x2="275" y2="168" stroke="#38bdf8" strokeOpacity="0.35" strokeWidth="1" />
      <line x1="295" y1="54" x2="295" y2="186" stroke="#38bdf8" strokeOpacity="0.6" strokeWidth="1.2" />
      <line x1="125" y1="54" x2="125" y2="186" stroke="#38bdf8" strokeOpacity="0.6" strokeWidth="1.2" />

      {/* Wheat Leaf Sample at Bottom Inside Cube */}
      <path
        d="M 148 168 Q 190 156, 242 166 Q 196 176, 148 168 Z"
        fill="#16a34a"
        stroke="#4ade80"
        strokeWidth="1.2"
      />
      <line x1="152" y1="168" x2="238" y2="166" stroke="#bbf7d0" strokeWidth="1" strokeOpacity="0.8" />

      {/* Optical Scanning Beam */}
      {beamOn > 0.02 && (
        <polygon
          points={`195,74 ${r1(scanX - 18)},166 ${r1(scanX + 18)},166`}
          fill="url(#dom1-beam)"
          opacity={r2(beamOn)}
        />
      )}

      {/* Emerging SPECTRAL Band Layers */}
      {HSI_BANDS.map((band, idx) => {
        const emerge = smoothstep(0.38 + idx * 0.04, 0.56 + idx * 0.04, t) * loopFade;
        const curY = 166 + (band.y - 166) * emerge;
        return emerge > 0.03 ? (
          <g key={band.nm} opacity={r2(emerge)}>
            <polygon
              points={`142,${r1(curY)} 242,${r1(curY - 6)} 256,${r1(curY + 4)} 156,${r1(curY + 10)}`}
              fill={band.color}
              fillOpacity="0.24"
              stroke={band.color}
              strokeWidth="1.2"
            />
            {emerge > 0.7 && (
              <text x="262" y={r1(curY + 2)} className="fill-slate-200 font-mono text-[7px] font-bold">
                {band.nm}
              </text>
            )}
          </g>
        ) : null;
      })}

      {/* SPECIM IQ Handheld Camera Inside Upper Cube */}
      <g transform="translate(172, 46)">
        <rect x="0" y="0" width="46" height="20" rx="3" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.2" />
        <rect x="17" y="20" width="12" height="8" rx="1.5" fill="#1e293b" stroke="#38bdf8" strokeWidth="1" />
        <circle cx="23" cy="29" r="3.5" fill="#0ea5e9" fillOpacity="0.65" />
        <circle cx="38" cy="6" r="2" fill="#22d3ee" />
      </g>
      <text x="195" y="202" textAnchor="middle" className="fill-sky-300 font-mono text-[8px] font-bold">
        SPECIM IQ · 3D HSI Cube
      </text>
    </svg>
  );
}

/* ============================================================================
 * DOMAIN 02: SPECTROSCOPIC PERCEPTION
 * White Light -> Optical Prism -> SPECTRAL Dispersion -> SPECTRAL Signature
 * ============================================================================ */
const PRISM_RAYS = [
  { color: "#ef4444", yEnd: 62 },
  { color: "#f97316", yEnd: 74 },
  { color: "#eab308", yEnd: 86 },
  { color: "#22c55e", yEnd: 98 },
  { color: "#06b6d4", yEnd: 110 },
  { color: "#3b82f6", yEnd: 122 },
  { color: "#8b5cf6", yEnd: 134 },
];

export function SpectroscopyPrismVisual() {
  const svgRef = React.useRef<SVGSVGElement>(null);
  const t = useSceneClock(svgRef, 0.0024, 0.75);

  const beamProgress = smoothstep(0.02, 0.25, t);
  const disperse = smoothstep(0.22, 0.52, t);
  const graphReveal = smoothstep(0.48, 0.78, t);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 380 215"
      className="h-full w-full bg-[#060d1a]"
      role="img"
      aria-label="3D Optical Prism dispersing white light into SPECTRAL wavelengths and signature curve"
    >
      {/* Incoming White Light Beam */}
      <line
        x1="20"
        y1="104"
        x2={r1(20 + 108 * beamProgress)}
        y2="104"
        stroke="#f8fafc"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <text x="64" y="92" textAnchor="middle" className="fill-slate-300 font-mono text-[7.5px] font-bold">
        White Light
      </text>

      {/* 3D Optical Glass Prism */}
      <polygon
        points="146,52 118,142 178,142"
        fill="#38bdf8"
        fillOpacity="0.16"
        stroke="#7dd3fc"
        strokeWidth="1.5"
      />
      <polygon
        points="146,52 178,142 192,132 160,46"
        fill="#0ea5e9"
        fillOpacity="0.1"
        stroke="#38bdf8"
        strokeOpacity="0.6"
        strokeWidth="1"
      />

      {/* Dispersed SPECTRAL Rays */}
      {disperse > 0.02 &&
        PRISM_RAYS.map((ray) => (
          <line
            key={ray.color}
            x1="164"
            y1="102"
            x2={r1(164 + 86 * disperse)}
            y2={r1(102 + (ray.yEnd - 102) * disperse)}
            stroke={ray.color}
            strokeWidth="2"
            strokeOpacity="0.88"
          />
        ))}

      {/* SPECTRAL Detector & Signature Curve (Right) */}
      <g transform="translate(256, 48)" opacity={r2(0.35 + graphReveal * 0.65)}>
        <rect x="0" y="0" width="106" height="106" rx="6" fill="#0f172a" stroke="#1e293b" strokeWidth="1.2" />
        <line x1="14" y1="88" x2="96" y2="88" stroke="#475569" strokeWidth="1" />
        <line x1="14" y1="16" x2="14" y2="88" stroke="#475569" strokeWidth="1" />
        <path
          d="M 14 82 C 28 80, 36 52, 46 60 C 56 68, 62 34, 74 28 C 84 24, 90 48, 96 56"
          fill="none"
          stroke="#22d3ee"
          strokeWidth="2.2"
          strokeDasharray="140"
          strokeDashoffset={r1(140 * (1 - graphReveal))}
        />
        <text x="55" y="100" textAnchor="middle" className="fill-slate-400 font-mono text-[6.5px] font-bold">
          400 – 1000 nm
        </text>
      </g>

      <text x="190" y="196" textAnchor="middle" className="fill-sky-300 font-mono text-[8px] font-bold">
        Optical Dispersion · SPECTRAL Signature
      </text>
    </svg>
  );
}

/* ============================================================================
 * DOMAIN 03: COMPUTER VISION
 * Leaf Image -> Sensor Scan -> Feature Points, Contours & Bounding Box
 * ============================================================================ */
const CV_KEYPOINTS = [
  { x: 190, y: 58 },
  { x: 170, y: 86 },
  { x: 210, y: 88 },
  { x: 164, y: 116 },
  { x: 214, y: 118 },
  { x: 190, y: 146 },
];

export function ComputerVisionLeafVisual() {
  const svgRef = React.useRef<SVGSVGElement>(null);
  const t = useSceneClock(svgRef, 0.0026, 0.65);

  const scanY = 44 + smoothstep(0.05, 0.45, t) * 120;
  const showScan = t >= 0.04 && t <= 0.48;
  const featReveal = smoothstep(0.35, 0.72, t);
  const boxReveal = smoothstep(0.6, 0.85, t);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 380 215"
      className="h-full w-full bg-[#060d1a]"
      role="img"
      aria-label="3D Computer Vision feature extraction and object detection on a mango fruit"
    >
      <defs>
        <clipPath id="cv-leaf-clip">
          <polygon points="134,46 246,34 246,162 134,174" />
        </clipPath>
      </defs>

      {/* 3D Floating Mango Image Plane */}
      <g clipPath="url(#cv-leaf-clip)">
        <image
          href="/images/mango.jpg"
          x="134"
          y="34"
          width="112"
          height="140"
          preserveAspectRatio="xMidYMid slice"
        />
      </g>
      <polygon
        points="134,46 246,34 246,162 134,174"
        fill="none"
        stroke="#38bdf8"
        strokeOpacity="0.65"
        strokeWidth="1.4"
      />

      {/* Vision Scan Line */}
      {showScan && (
        <line x1="130" y1={r1(scanY)} x2="250" y2={r1(scanY - 8)} stroke="#22d3ee" strokeWidth="2" />
      )}

      {/* Extracted Feature Keypoints & Edges */}
      {featReveal > 0.05 && (
        <g opacity={r2(featReveal)}>
          <polyline
            points={CV_KEYPOINTS.map((p) => `${p.x},${p.y}`).join(" ")}
            fill="none"
            stroke="#38bdf8"
            strokeOpacity="0.6"
            strokeWidth="1"
            strokeDasharray="3 2"
          />
          {CV_KEYPOINTS.map((pt, i) => (
            <circle key={i} cx={pt.x} cy={pt.y} r="3.2" fill="#22d3ee" stroke="#0f172a" strokeWidth="1" />
          ))}
        </g>
      )}

      {/* Object Detection Bounding Box */}
      {boxReveal > 0.05 && (
        <g opacity={r2(boxReveal)}>
          <rect
            x="148"
            y="46"
            width="84"
            height="112"
            rx="3"
            fill="none"
            stroke="#4ade80"
            strokeWidth="1.4"
            strokeDasharray="6 3"
          />
          <rect x="148" y="32" width="68" height="14" rx="2" fill="#16a34a" />
          <text x="182" y="42" textAnchor="middle" className="fill-white font-mono text-[7px] font-bold">
            LEAF · DETECTED
          </text>
        </g>
      )}

      <text x="190" y="198" textAnchor="middle" className="fill-sky-300 font-mono text-[8px] font-bold">
        Feature Extraction · Object Recognition
      </text>
    </svg>
  );
}

/* ============================================================================
 * DOMAIN 04: ARTIFICIAL INTELLIGENCE AND MACHINE LEARNING
 * Input Data -> 3D Neural Network -> Feature Learning -> Prediction Output
 * ============================================================================ */
const AIML_LAYERS = [
  { x: 86, nodes: [66, 98, 130] },
  { x: 146, nodes: [54, 82, 110, 138] },
  { x: 206, nodes: [54, 82, 110, 138] },
  { x: 266, nodes: [72, 102, 132] },
];

export function AiMlNetworkVisual() {
  const svgRef = React.useRef<SVGSVGElement>(null);
  const t = useSceneClock(svgRef, 0.0026, 0.65);

  const signalX = 86 + smoothstep(0.08, 0.72, t) * (266 - 86);
  const predReveal = smoothstep(0.65, 0.9, t);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 380 215"
      className="h-full w-full bg-[#060d1a]"
      role="img"
      aria-label="3D Deep Neural Network processing input data into prediction output"
    >
      {/* Connections */}
      {AIML_LAYERS.slice(0, -1).map((layer, lIdx) => {
        const next = AIML_LAYERS[lIdx + 1];
        return layer.nodes.flatMap((y1) =>
          next.nodes.map((y2) => (
            <line
              key={`${lIdx}-${y1}-${y2}`}
              x1={layer.x}
              y1={y1}
              x2={next.x}
              y2={y2}
              stroke="#38bdf8"
              strokeOpacity="0.48"
              strokeWidth="1.15"
            />
          ))
        );
      })}

      {/* Traveling Signal Glow */}
      <circle cx={r1(signalX)} cy="98" r="18" fill="#06b6d4" fillOpacity="0.22" />

      {/* 3D Layer Planes & Nodes */}
      {AIML_LAYERS.map((layer, idx) => (
        <g key={layer.x}>
          <rect
            x={layer.x - 10}
            y="40"
            width="20"
            height="114"
            rx="4"
            fill="#0ea5e9"
            fillOpacity="0.06"
            stroke="#38bdf8"
            strokeOpacity="0.45"
            strokeWidth="1"
          />
          {layer.nodes.map((ny) => {
            const active = Math.abs(signalX - layer.x) < 22 ? 1 : 0.45;
            return (
              <circle
                key={`${idx}-${ny}`}
                cx={layer.x}
                cy={ny}
                r="4"
                fill={idx === 0 ? "#38bdf8" : idx === 3 ? "#a855f7" : "#22d3ee"}
                fillOpacity={active}
              />
            );
          })}
        </g>
      ))}

      {/* Prediction Output Indicator (Right) */}
      <g transform="translate(294, 72)" opacity={r2(0.35 + predReveal * 0.65)}>
        <rect x="0" y="0" width="66" height="50" rx="5" fill="#0f172a" stroke="#a855f7" strokeWidth="1.2" />
        <text x="33" y="20" textAnchor="middle" className="fill-purple-300 font-mono text-[7px] font-bold">
          PREDICTION
        </text>
        <text x="33" y="36" textAnchor="middle" className="fill-emerald-400 font-mono text-[8.5px] font-bold">
          CLASS A
        </text>
      </g>

      <text x="190" y="196" textAnchor="middle" className="fill-sky-300 font-mono text-[8px] font-bold">
        Deep Neural Network · Prediction
      </text>
    </svg>
  );
}

/* ============================================================================
 * DOMAIN 06: REMOTE SENSING
 * Curved Earth -> Orbiting Satellite with Solar Panels -> Surface Scanning
 * ============================================================================ */
export function RemoteSensingSatelliteVisual() {
  const svgRef = React.useRef<SVGSVGElement>(null);
  const t = useSceneClock(svgRef, 0.0022, 0.4);

  const satX = r1(80 + ((Math.sin(t * Math.PI * 2) + 1) / 2) * 220);
  const satY = r1(54 - Math.sin(t * Math.PI) * 12);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 380 215"
      className="h-full w-full bg-[#040914]"
      role="img"
      aria-label="Earth observation satellite orbiting and scanning Earth surface"
    >
      <defs>
        <radialGradient id="earth-grad" cx="50%" cy="20%" r="75%">
          <stop offset="0%" stopColor="#0284c7" />
          <stop offset="55%" stopColor="#0f766e" />
          <stop offset="100%" stopColor="#064e3b" />
        </radialGradient>
        <linearGradient id="sat-beam" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.06" />
        </linearGradient>
      </defs>

      {/* Curved Earth & Atmospheric Glow */}
      <ellipse cx="190" cy="245" rx="220" ry="104" fill="none" stroke="#38bdf8" strokeOpacity="0.35" strokeWidth="6" />
      <ellipse cx="190" cy="245" rx="216" ry="100" fill="url(#earth-grad)" stroke="#7dd3fc" strokeWidth="1.2" />

      {/* Sensing Beam & Surface Footprint */}
      <polygon
        points={`${satX},${satY + 8} ${satX - 36},162 ${satX + 36},162`}
        fill="url(#sat-beam)"
      />
      <ellipse
        cx={satX}
        cy="162"
        rx="36"
        ry="10"
        fill="#22d3ee"
        fillOpacity="0.22"
        stroke="#38bdf8"
        strokeWidth="1.2"
        strokeDasharray="4 3"
      />

      {/* Orbiting Satellite with Solar Panels */}
      <g transform={`translate(${satX}, ${satY})`}>
        <rect x="-28" y="-5" width="18" height="10" rx="1" fill="#1d4ed8" stroke="#60a5fa" strokeWidth="1" />
        <rect x="10" y="-5" width="18" height="10" rx="1" fill="#1d4ed8" stroke="#60a5fa" strokeWidth="1" />
        <rect x="-8" y="-7" width="16" height="14" rx="2" fill="#0f172a" stroke="#e2e8f0" strokeWidth="1.1" />
        <circle cx="0" cy="8" r="2.5" fill="#22d3ee" />
      </g>

      <text x="190" y="198" textAnchor="middle" className="fill-sky-300 font-mono text-[8px] font-bold">
        Satellite Orbit · Earth Observation
      </text>
    </svg>
  );
}
