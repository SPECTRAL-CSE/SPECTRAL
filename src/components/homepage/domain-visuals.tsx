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

/**
 * Animation clock: time-based, throttled to ~30 fps, and paused when the card is
 * off-screen or the user prefers reduced motion.
 */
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

/* ============================================================================
 * 01  HYPERSPECTRAL IMAGING
 * SPECIM IQ -> scan beam -> leaf sample -> wavelength layers
 * ============================================================================ */
const HSI_BANDS = [
  { nm: "450 nm", y: 134, color: "#3b82f6" },
  { nm: "550 nm", y: 120, color: "#22c55e" },
  { nm: "660 nm", y: 106, color: "#ef4444" },
  { nm: "720 nm", y: 92, color: "#06b6d4" },
  { nm: "850 nm", y: 78, color: "#a855f7" },
  { nm: "950 nm", y: 64, color: "#ec4899" },
];

export function HyperspectralCubeDomainVisual() {
  const svgRef = React.useRef<SVGSVGElement>(null);
  const t = useSceneClock(svgRef, 0.144, 0.78);

  const loopFade = t > 0.94 ? 1 - smoothstep(0.94, 1.0, t) : 1;
  const beamOn = smoothstep(0.04, 0.16, t) * (1 - smoothstep(0.36, 0.44, t));
  const scanX = r1(168 + smoothstep(0.18, 0.36, t) * 44);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 380 215"
      className="h-full w-full bg-[#060d1a]"
      role="img"
      aria-label="SPECIM IQ hyperspectral camera scanning a leaf and producing wavelength layers inside a 3D cube"
    >
      <defs>
        <linearGradient id="hsi-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.07" />
        </linearGradient>
        <linearGradient id="hsi-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#64748b" />
          <stop offset="40%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <radialGradient id="hsi-lens" cx="50%" cy="40%" r="70%">
          <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.9" />
          <stop offset="55%" stopColor="#0ea5e9" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#020617" />
        </radialGradient>
        <radialGradient id="hsi-platform" cx="50%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0b1220" />
        </radialGradient>
        <radialGradient id="hsi-bg" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#060d1a" stopOpacity="0" />
        </radialGradient>
        <filter id="hsi-glow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="2.2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect x="0" y="0" width="380" height="215" fill="url(#hsi-bg)" />

      {/* Wavelength axis */}
      <g opacity={r2(0.4 + 0.6 * loopFade)}>
        <line x1="88" y1="150" x2="88" y2="62" stroke="#64748b" strokeWidth="1.2" />
        <path d="M 84 68 L 88 60 L 92 68" fill="none" stroke="#64748b" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        <text transform="rotate(-90 76 106)" x="76" y="106" textAnchor="middle" fontSize="9.5" fontFamily={MONO} fill="#94a3b8">
          wavelength
        </text>
      </g>

      {/* Glass cube */}
      <polygon points="104,16 272,16 290,30 122,30" fill="#0ea5e9" fillOpacity="0.05" stroke="#38bdf8" strokeOpacity="0.4" />
      <polygon points="104,170 272,170 290,184 122,184" fill="#0ea5e9" fillOpacity="0.07" stroke="#38bdf8" strokeOpacity="0.5" />
      <line x1="104" y1="16" x2="104" y2="170" stroke="#38bdf8" strokeOpacity="0.38" />
      <line x1="272" y1="16" x2="272" y2="170" stroke="#38bdf8" strokeOpacity="0.38" />
      <line x1="122" y1="30" x2="122" y2="184" stroke="#38bdf8" strokeOpacity="0.28" strokeDasharray="3 3" />
      <line x1="290" y1="30" x2="290" y2="184" stroke="#38bdf8" strokeOpacity="0.55" />

      {/* Sample platform + real leaf */}
      <ellipse cx="190" cy="172" rx="64" ry="9" fill="url(#hsi-platform)" stroke="#475569" strokeWidth="1" />
      <ellipse cx="190" cy="170" rx="58" ry="6.5" fill="none" stroke="#7dd3fc" strokeOpacity="0.22" />
      <image href="/images/leaf.png" x="160" y="128" width="60" height="44" preserveAspectRatio="xMidYMid meet" />

      {/* Scan beam + footprint */}
      {beamOn > 0.02 && (
        <g opacity={r2(beamOn)}>
          <polygon points={`190,58 ${r1(scanX - 20)},166 ${r1(scanX + 20)},166`} fill="url(#hsi-beam)" />
          <ellipse cx={scanX} cy="167" rx="22" ry="5" fill="#22d3ee" fillOpacity="0.25" stroke="#7dd3fc" strokeWidth="1.1" strokeDasharray="3 2" />
        </g>
      )}

      {/* Wavelength layers */}
      {HSI_BANDS.map((band, idx) => {
        const emerge = smoothstep(0.38 + idx * 0.04, 0.56 + idx * 0.04, t) * loopFade;
        if (emerge < 0.03) return null;
        const y = r1(158 + (band.y - 158) * emerge);
        return (
          <g key={band.nm} opacity={r2(emerge)}>
            <polygon
              points={`140,${y} 224,${r1(y - 5)} 238,${r1(y + 4)} 154,${r1(y + 9)}`}
              fill={band.color}
              fillOpacity="0.2"
              stroke={band.color}
              strokeOpacity="0.85"
              strokeWidth="0.9"
            />
            <line x1="140" y1={y} x2="224" y2={r1(y - 5)} stroke={band.color} strokeWidth="1.5" strokeLinecap="round" />
            {emerge > 0.65 && (
              <g>
                <line x1="240" y1={r1(y + 1.5)} x2="298" y2={r1(y + 1.5)} stroke={band.color} strokeOpacity="0.5" strokeDasharray="2 3" />
                <rect x="298" y={r1(y - 5.5)} width="66" height="13" rx="6.5" fill="#09111e" fillOpacity="0.88" stroke={band.color} strokeWidth="1" />
                <circle cx="307" cy={r1(y + 1)} r="2.6" fill={band.color} />
                <text x="314" y={r1(y + 4.4)} fontSize="9.5" fontWeight="700" fontFamily={MONO} fill="#e2e8f0">
                  {band.nm}
                </text>
              </g>
            )}
          </g>
        );
      })}

      {/* SPECIM IQ (lens pointing down) */}
      <g transform="translate(163, 22)">
        <rect x="0" y="0" width="54" height="22" rx="5" fill="url(#hsi-body)" stroke="#94a3b8" strokeOpacity="0.5" strokeWidth="0.8" />
        <rect x="4" y="2.2" width="46" height="3" rx="1.5" fill="#fff" fillOpacity="0.14" />
        <rect x="7" y="-3" width="11" height="3.6" rx="1.6" fill="#fb923c" />
        <circle cx="45" cy="9" r="2.2" fill="#22d3ee" />
        <circle cx="45" cy="9" r="2.2" fill="#22d3ee" fillOpacity={r2(0.4 + beamOn * 0.6)} filter="url(#hsi-glow)" />
        <rect x="17" y="22" width="20" height="10" rx="2.5" fill="#111827" stroke="#475569" strokeWidth="0.8" />
        <line x1="17.6" y1="26" x2="36.4" y2="26" stroke="#64748b" strokeWidth="0.7" />
        <line x1="17.6" y1="29" x2="36.4" y2="29" stroke="#64748b" strokeWidth="0.7" />
        <ellipse cx="27" cy="33" rx="9.5" ry="2.8" fill="url(#hsi-lens)" stroke="#38bdf8" strokeWidth="0.9" />
        <ellipse cx="27" cy="33" rx="9.5" ry="2.8" fill="#22d3ee" fillOpacity={r2(beamOn * 0.55)} filter="url(#hsi-glow)" />
      </g>

      <text x="190" y="204" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily={MONO} fill="#e2e8f0">
        SPECIM IQ · 3D hyperspectral cube
      </text>
    </svg>
  );
}

/* ============================================================================
 * 02  SPECTROSCOPIC PERCEPTION
 * Lamp -> white light -> glass prism -> dispersion -> spectral signature
 * ============================================================================ */
const PRISM_RAYS = [
  { color: "#ef4444", yEnd: 74 },
  { color: "#f97316", yEnd: 86 },
  { color: "#eab308", yEnd: 98 },
  { color: "#22c55e", yEnd: 110 },
  { color: "#06b6d4", yEnd: 122 },
  { color: "#3b82f6", yEnd: 134 },
  { color: "#8b5cf6", yEnd: 146 },
];

const SIGNATURE_CURVE =
  "M 16 76 C 22 74, 26 66, 34 64 C 42 62, 46 76, 56 78 C 62 79, 66 44, 74 34 C 84 28, 96 30, 104 33";

export function SpectroscopyPrismVisual() {
  const svgRef = React.useRef<SVGSVGElement>(null);
  const t = useSceneClock(svgRef, 0.144, 0.75);

  const beamProgress = smoothstep(0.02, 0.25, t);
  const inside = smoothstep(0.15, 0.25, t);
  const disperse = smoothstep(0.22, 0.52, t);
  const graphReveal = smoothstep(0.48, 0.78, t);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 380 215"
      className="h-full w-full bg-[#060d1a]"
      role="img"
      aria-label="A glass prism splitting white light into its wavelengths and a detector showing the spectral signature"
    >
      <defs>
        <linearGradient id="prism-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#bae6fd" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id="prism-lamp" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#64748b" />
          <stop offset="100%" stopColor="#111827" />
        </linearGradient>
        <linearGradient id="prism-spectrum" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#8b5cf6" />
          <stop offset="12%" stopColor="#3b82f6" />
          <stop offset="20%" stopColor="#06b6d4" />
          <stop offset="30%" stopColor="#22c55e" />
          <stop offset="40%" stopColor="#eab308" />
          <stop offset="46%" stopColor="#f97316" />
          <stop offset="52%" stopColor="#ef4444" />
          <stop offset="57%" stopColor="#7f1d1d" />
          <stop offset="62%" stopColor="#334155" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
        <linearGradient id="prism-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
        </linearGradient>
        <filter id="prism-blur" x="-20%" y="-60%" width="140%" height="220%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <filter id="prism-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.8" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Lamp */}
      <g transform="translate(8, 90)">
        <rect x="0" y="0" width="26" height="28" rx="5" fill="url(#prism-lamp)" stroke="#64748b" strokeWidth="0.9" />
        <rect x="3" y="3" width="14" height="2.5" rx="1.2" fill="#fff" fillOpacity="0.16" />
        <rect x="22" y="5" width="6" height="18" rx="3" fill="#f8fafc" filter="url(#prism-glow)" />
      </g>

      {/* Incoming white light */}
      <g>
        <line x1="36" y1="104" x2={r1(36 + 90 * beamProgress)} y2="104" stroke="#f8fafc" strokeOpacity="0.35" strokeWidth="8" strokeLinecap="round" filter="url(#prism-blur)" />
        <line x1="36" y1="104" x2={r1(36 + 90 * beamProgress)} y2="104" stroke="#f8fafc" strokeWidth="3" strokeLinecap="round" />
      </g>
      <text x="76" y="90" textAnchor="middle" fontSize="10" fontWeight="700" fontFamily={MONO} fill="#cbd5e1">
        White light
      </text>

      {/* 3D glass prism: back face, side faces, front face */}
      <g>
        <polygon points="158,44 122,134 194,134" fill="#0ea5e9" fillOpacity="0.07" stroke="#38bdf8" strokeOpacity="0.35" />
        <polygon points="148,50 184,140 194,134 158,44" fill="#38bdf8" fillOpacity="0.14" stroke="#38bdf8" strokeOpacity="0.4" />
        <polygon points="148,50 112,140 122,134 158,44" fill="#7dd3fc" fillOpacity="0.1" stroke="#38bdf8" strokeOpacity="0.35" />
        <polygon points="112,140 184,140 194,134 122,134" fill="#0ea5e9" fillOpacity="0.16" stroke="#38bdf8" strokeOpacity="0.4" />
        <polygon points="148,50 112,140 184,140" fill="url(#prism-glass)" stroke="#bae6fd" strokeWidth="1.4" strokeLinejoin="round" />
        <line x1="147" y1="58" x2="119" y2="132" stroke="#fff" strokeOpacity="0.35" strokeWidth="1" strokeLinecap="round" />
      </g>

      {/* Beam inside glass */}
      {inside > 0.02 && (
        <line x1="126.4" y1="104" x2="172" y2="112" stroke="#f8fafc" strokeOpacity={r2(0.9 * inside)} strokeWidth="2.4" strokeLinecap="round" />
      )}

      {/* Dispersed rays: soft glow underlay + crisp core */}
      {disperse > 0.02 && (
        <g>
          <g filter="url(#prism-blur)" opacity="0.55">
            {PRISM_RAYS.map((ray) => (
              <line
                key={`g-${ray.color}`}
                x1="172"
                y1="112"
                x2={r1(172 + 82 * disperse)}
                y2={r1(112 + (ray.yEnd - 112) * disperse)}
                stroke={ray.color}
                strokeWidth="6"
              />
            ))}
          </g>
          {PRISM_RAYS.map((ray) => (
            <line
              key={ray.color}
              x1="172"
              y1="112"
              x2={r1(172 + 82 * disperse)}
              y2={r1(112 + (ray.yEnd - 112) * disperse)}
              stroke={ray.color}
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          ))}
        </g>
      )}
      <text x="148" y="160" textAnchor="middle" fontSize="10" fontWeight="700" fontFamily={MONO} fill="#cbd5e1">
        Prism
      </text>

      {/* Detector: reflectance vs wavelength */}
      <g transform="translate(254, 46)" opacity={r2(0.4 + graphReveal * 0.6)}>
        <rect x="0" y="0" width="114" height="126" rx="7" fill="#0a1426" stroke="#1e293b" strokeWidth="1.2" />
        <text x="10" y="17" fontSize="9.5" fontWeight="700" fontFamily={MONO} fill="#7dd3fc">
          Reflectance
        </text>
        <line x1="16" y1="42" x2="104" y2="42" stroke="#1e293b" />
        <line x1="16" y1="62" x2="104" y2="62" stroke="#1e293b" />
        <line x1="16" y1="82" x2="104" y2="82" stroke="#475569" strokeWidth="1.1" />
        <line x1="16" y1="26" x2="16" y2="82" stroke="#475569" strokeWidth="1.1" />
        <path d={`${SIGNATURE_CURVE} L 104 82 L 16 82 Z`} fill="url(#prism-area)" opacity={r2(graphReveal)} />
        <path
          d={SIGNATURE_CURVE}
          pathLength="100"
          fill="none"
          stroke="#22d3ee"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeDasharray="100"
          strokeDashoffset={r1(100 * (1 - graphReveal))}
          filter="url(#prism-glow)"
        />
        <rect x="16" y="88" width="88" height="6" rx="3" fill="url(#prism-spectrum)" />
        <text x="16" y="108" fontSize="9" fontFamily={MONO} fill="#94a3b8">
          400
        </text>
        <text x="62" y="108" textAnchor="middle" fontSize="9" fontFamily={MONO} fill="#94a3b8">
          700
        </text>
        <text x="104" y="108" textAnchor="end" fontSize="9" fontFamily={MONO} fill="#94a3b8">
          1000
        </text>
        <text x="60" y="120" textAnchor="middle" fontSize="9" fontFamily={MONO} fill="#64748b">
          wavelength (nm)
        </text>
      </g>

      <text x="190" y="204" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily={MONO} fill="#e2e8f0">
        Optical dispersion · spectral signature
      </text>
    </svg>
  );
}

/* ============================================================================
 * 03  COMPUTER VISION
 * Image -> scan -> keypoints & contour -> detection box, with a pipeline checklist
 * ============================================================================ */
const CV_LABEL = "Mango 0.97"; // change if the photo shows something else
const CV_CX = 118;
const CV_CY = 110;
const CV_PLANE = "40,52 196,40 196,166 40,178";

const CV_OUTER = Array.from({ length: 8 }, (_, i) => {
  const a = (i * Math.PI) / 4 - 0.3;
  return { x: r1(CV_CX + 42 * Math.cos(a)), y: r1(CV_CY + 36 * Math.sin(a)) };
});
const CV_INNER = [
  { x: 106, y: 96 },
  { x: 132, y: 102 },
  { x: 120, y: 126 },
];

const CV_STEPS = [
  { label: "Image scan", y: 90 },
  { label: "Keypoints", y: 114 },
  { label: "Detection", y: 138 },
];

export function ComputerVisionLeafVisual() {
  const svgRef = React.useRef<SVGSVGElement>(null);
  const t = useSceneClock(svgRef, 0.156, 0.85);

  const loopFade = t > 0.94 ? 1 - smoothstep(0.94, 1.0, t) : 1;
  const p = smoothstep(0.05, 0.45, t);
  const showScan = t >= 0.04 && t <= 0.48;
  const featReveal = smoothstep(0.35, 0.72, t) * loopFade;
  const boxReveal = smoothstep(0.6, 0.85, t) * loopFade;
  const progress = [smoothstep(0.38, 0.48, t) * loopFade, featReveal, boxReveal];

  const yL = r1(52 + p * 126);
  const yR = r1(40 + p * 126);
  const box = { x: 62, y: 68, w: 112, h: 84 };
  const c = 11; // corner length

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 380 215"
      className="h-full w-full bg-[#060d1a]"
      role="img"
      aria-label="Computer vision pipeline: scanning an image, extracting keypoints and detecting an object"
    >
      <defs>
        <clipPath id="cv-plane-clip">
          <polygon points={CV_PLANE} />
        </clipPath>
        <linearGradient id="cv-scanned" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.02" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.2" />
        </linearGradient>
        <filter id="cv-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="1.8" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Image plane */}
      <g clipPath="url(#cv-plane-clip)">
        <image href="/images/mango.jpg" x="34" y="34" width="168" height="150" preserveAspectRatio="xMidYMid slice" />
        {showScan && (
          <polygon points={`40,52 196,40 196,${yR} 40,${yL}`} fill="url(#cv-scanned)" />
        )}
      </g>
      <polygon points={CV_PLANE} fill="none" stroke="#38bdf8" strokeOpacity="0.7" strokeWidth="1.4" />
      {showScan && (
        <line x1="38" y1={yL} x2="198" y2={yR} stroke="#67e8f9" strokeWidth="2" strokeLinecap="round" filter="url(#cv-glow)" />
      )}

      {/* Contour, mesh & keypoints */}
      {featReveal > 0.04 && (
        <g opacity={r2(featReveal)}>
          <ellipse
            cx={CV_CX}
            cy={CV_CY}
            rx="42"
            ry="36"
            transform={`rotate(-8 ${CV_CX} ${CV_CY})`}
            fill="#22d3ee"
            fillOpacity="0.08"
            stroke="#22d3ee"
            strokeWidth="1.2"
            strokeDasharray="4 3"
          />
          <g stroke="#38bdf8" strokeOpacity="0.4" strokeWidth="0.8">
            {CV_OUTER.map((pt, i) => {
              const nx = CV_OUTER[(i + 1) % CV_OUTER.length];
              return <line key={`m${i}`} x1={pt.x} y1={pt.y} x2={nx.x} y2={nx.y} />;
            })}
            {CV_OUTER.map((pt, i) => (
              <line key={`s${i}`} x1={pt.x} y1={pt.y} x2={CV_CX} y2={CV_CY} strokeOpacity="0.22" />
            ))}
          </g>
          {[...CV_OUTER, ...CV_INNER].map((pt, i) => (
            <g key={`k${i}`}>
              <circle cx={pt.x} cy={pt.y} r="5.5" fill="#22d3ee" fillOpacity="0.18" />
              <circle cx={pt.x} cy={pt.y} r="2.7" fill="#22d3ee" stroke="#0f172a" strokeWidth="1" />
            </g>
          ))}
        </g>
      )}

      {/* Detection box with corner brackets */}
      {boxReveal > 0.04 && (
        <g opacity={r2(boxReveal)} stroke="#4ade80" strokeWidth="2" strokeLinecap="round" fill="none">
          <path d={`M ${box.x} ${box.y + c} V ${box.y} H ${box.x + c}`} />
          <path d={`M ${box.x + box.w - c} ${box.y} H ${box.x + box.w} V ${box.y + c}`} />
          <path d={`M ${box.x + box.w} ${box.y + box.h - c} V ${box.y + box.h} H ${box.x + box.w - c}`} />
          <path d={`M ${box.x + c} ${box.y + box.h} H ${box.x} V ${box.y + box.h - c}`} />
          <rect x={box.x} y={box.y - 17} width="82" height="15" rx="3" fill="#16a34a" stroke="none" />
          <text x={box.x + 41} y={box.y - 6.2} textAnchor="middle" fontSize="10" fontWeight="700" fontFamily={MONO} fill="#fff" stroke="none">
            {CV_LABEL}
          </text>
        </g>
      )}

      {/* Pipeline checklist */}
      <rect x="214" y="44" width="154" height="130" rx="8" fill="#08111f" stroke="#13233b" />
      <text x="226" y="66" fontSize="10.5" fontWeight="700" fontFamily={MONO} fill="#7dd3fc">
        Pipeline
      </text>
      {CV_STEPS.map((step, i) => {
        const done = progress[i] > 0.92;
        return (
          <g key={step.label}>
            <circle
              cx="234"
              cy={step.y}
              r="6.5"
              fill={done ? "#22c55e" : "#0b1626"}
              stroke={done ? "#22c55e" : "#38bdf8"}
              strokeWidth="1.3"
              strokeOpacity={r2(0.35 + 0.65 * progress[i])}
            />
            {done ? (
              <path d={`M 230.6 ${step.y} L 233 ${step.y + 2.6} L 237.6 ${step.y - 2.6}`} fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            ) : (
              <circle cx="234" cy={step.y} r={r2(1 + 3 * progress[i])} fill="#38bdf8" fillOpacity="0.8" />
            )}
            <text x="248" y={step.y + 4} fontSize="10.5" fontFamily={MONO} fill={done ? "#e2e8f0" : "#94a3b8"}>
              {step.label}
            </text>
          </g>
        );
      })}

      <text x="190" y="204" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily={MONO} fill="#e2e8f0">
        Feature extraction · object recognition
      </text>
    </svg>
  );
}

/* ============================================================================
 * 04  AI & MACHINE LEARNING
 * Spectra in -> deep network -> class probabilities
 * ============================================================================ */
const AIML_LAYERS = [
  { x: 104, color: "#38bdf8", nodes: [72, 100, 128] },
  { x: 148, color: "#22d3ee", nodes: [58, 86, 114, 142] },
  { x: 192, color: "#22d3ee", nodes: [58, 86, 114, 142] },
  { x: 236, color: "#c084fc", nodes: [72, 100, 128] },
];

const AIML_EDGES = AIML_LAYERS.slice(0, -1).flatMap((layer, li) => {
  const next = AIML_LAYERS[li + 1];
  return layer.nodes.flatMap((y1) =>
    next.nodes.map((y2) => ({ x1: layer.x, y1, x2: next.x, y2, mid: (layer.x + next.x) / 2 }))
  );
});

const AIML_CLASSES = [
  { name: "A", p: 0.92, color: "#34d399" },
  { name: "B", p: 0.05, color: "#64748b" },
  { name: "C", p: 0.03, color: "#64748b" },
];

export function AiMlNetworkVisual() {
  const svgRef = React.useRef<SVGSVGElement>(null);
  const t = useSceneClock(svgRef, 0.156, 0.78);

  const loopFade = t > 0.94 ? 1 - smoothstep(0.94, 1.0, t) : 1;
  const signalX = 84 + smoothstep(0.08, 0.72, t) * (252 - 84);
  const sigOn = smoothstep(0.06, 0.12, t) * (1 - smoothstep(0.72, 0.8, t));
  const predReveal = smoothstep(0.65, 0.9, t) * loopFade;

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 380 215"
      className="h-full w-full bg-[#060d1a]"
      role="img"
      aria-label="Spectral input passing through a deep neural network to class probabilities"
    >
      <defs>
        <radialGradient id="aiml-bg" cx="50%" cy="46%" r="60%">
          <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#060d1a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="380" height="215" fill="url(#aiml-bg)" />

      {/* Input card: a spectrum */}
      <g transform="translate(10, 68)">
        <rect x="0" y="0" width="58" height="64" rx="7" fill="#0a1426" stroke="#38bdf8" strokeOpacity="0.55" />
        <polyline
          points="8,46 15,42 22,48 29,32 36,16 43,14 50,20"
          fill="none"
          stroke="#22d3ee"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line x1="8" y1="50" x2="50" y2="50" stroke="#475569" />
        <text x="29" y="62" textAnchor="middle" fontSize="9.5" fontFamily={MONO} fill="#94a3b8">
          Spectra
        </text>
      </g>
      <path d="M 77 94 L 83 100 L 77 106" fill="none" stroke="#38bdf8" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />

      {/* Layer captions */}
      <g fontSize="9.5" fontFamily={MONO} fill="#94a3b8" textAnchor="middle">
        <text x="104" y="44">Input</text>
        <text x="170" y="44">Hidden</text>
        <text x="236" y="44">Output</text>
      </g>

      {/* Connections */}
      {AIML_EDGES.map((e, i) => {
        const prox = clamp01(1 - Math.abs(signalX - e.mid) / 26) * sigOn;
        return (
          <line
            key={i}
            x1={e.x1}
            y1={e.y1}
            x2={e.x2}
            y2={e.y2}
            stroke="#38bdf8"
            strokeWidth={r2(0.7 + prox * 0.6)}
            strokeOpacity={r2(0.2 + prox * 0.6)}
          />
        );
      })}

      {/* Nodes */}
      {AIML_LAYERS.map((layer, li) =>
        layer.nodes.map((ny) => {
          const g = clamp01(1 - Math.abs(signalX - layer.x) / 22) * sigOn;
          return (
            <g key={`${li}-${ny}`}>
              {g > 0.03 && <circle cx={layer.x} cy={ny} r={r2(5 + g * 7)} fill={layer.color} fillOpacity={r2(g * 0.28)} />}
              <circle cx={layer.x} cy={ny} r="4.6" fill="#0b1626" stroke={layer.color} strokeWidth="1.4" strokeOpacity={r2(0.6 + g * 0.4)} />
              <circle cx={layer.x} cy={ny} r="2.1" fill={layer.color} fillOpacity={r2(0.55 + g * 0.45)} />
            </g>
          );
        })
      )}

      <path d="M 252 94 L 258 100 L 252 106" fill="none" stroke="#a855f7" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" opacity={r2(0.3 + predReveal * 0.7)} />

      {/* Prediction card */}
      <g transform="translate(268, 58)" opacity={r2(0.3 + predReveal * 0.7)}>
        <rect x="0" y="0" width="104" height="84" rx="7" fill="#0a1426" stroke="#a855f7" strokeOpacity="0.8" strokeWidth="1.2" />
        <text x="12" y="18" fontSize="10.5" fontWeight="700" fontFamily={MONO} fill="#d8b4fe">
          Prediction
        </text>
        {AIML_CLASSES.map((cls, i) => {
          const y = 30 + i * 17;
          return (
            <g key={cls.name}>
              <text x="12" y={y + 8} fontSize="10" fontWeight="700" fontFamily={MONO} fill={i === 0 ? "#6ee7b7" : "#94a3b8"}>
                {cls.name}
              </text>
              <rect x="26" y={y} width="48" height="9" rx="4.5" fill="#12203a" />
              <rect x="26" y={y} width={r1(Math.max(3, cls.p * 48 * predReveal))} height="9" rx="4.5" fill={cls.color} />
              <text x="80" y={y + 8} fontSize="9.5" fontFamily={MONO} fill="#e2e8f0">
                {`${Math.round(cls.p * 100)}%`}
              </text>
            </g>
          );
        })}
      </g>

      <text x="190" y="204" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily={MONO} fill="#e2e8f0">
        Deep neural network · prediction
      </text>
    </svg>
  );
}

/* ============================================================================
 * 06  REMOTE SENSING
 * Orbiting satellite -> sensing beam -> ground footprint along the surface
 * ============================================================================ */
const EARTH = { cx: 190, cy: 245, rx: 216, ry: 100 };
const ORBIT = { rx: 250, ry: 170 };

const STARS: Array<[number, number, number]> = [
  [20, 18, 1], [48, 40, 0.8], [72, 12, 1.2], [104, 30, 0.7], [132, 16, 1],
  [160, 46, 0.8], [214, 14, 1.1], [246, 36, 0.7], [278, 20, 1], [312, 42, 0.9],
  [340, 14, 1.2], [362, 34, 0.8], [30, 70, 0.7], [350, 70, 0.8], [90, 58, 0.6],
  [300, 64, 0.7], [190, 26, 0.6], [262, 56, 0.6], [58, 92, 0.6], [326, 92, 0.6],
];

export function RemoteSensingSatelliteVisual() {
  const svgRef = React.useRef<SVGSVGElement>(null);
  const t = useSceneClock(svgRef, 0.132, 0.4);

  const th = -0.8 + 1.6 * t; // position on the orbit (radians)
  const sinT = Math.sin(th);
  const cosT = Math.cos(th);
  const satX = r1(EARTH.cx + ORBIT.rx * sinT);
  const satY = r1(EARTH.cy - ORBIT.ry * cosT);
  const tilt = r1((th * 180) / Math.PI);
  const vis = smoothstep(0, 0.07, t) * (1 - smoothstep(0.93, 1, t));

  // sensor lens in world space + footprint on the surface directly "below" the satellite
  const lensX = r1(satX - 15 * sinT);
  const lensY = r1(satY + 15 * cosT);
  const fx = r1(EARTH.cx + EARTH.rx * sinT);
  const fy = r1(EARTH.cy - EARTH.ry * cosT + 2);

  // ground track already scanned
  const track = Array.from({ length: 25 }, (_, k) => {
    const a = -0.8 + 1.6 * t * (k / 24);
    return `${r1(EARTH.cx + EARTH.rx * Math.sin(a))},${r1(EARTH.cy - EARTH.ry * Math.cos(a) + 2)}`;
  }).join(" ");

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 380 215"
      className="h-full w-full bg-[#040914]"
      role="img"
      aria-label="Earth observation satellite orbiting and scanning the Earth's surface"
    >
      <defs>
        <clipPath id="rs-earth-clip">
          <ellipse cx={EARTH.cx} cy={EARTH.cy} rx={EARTH.rx} ry={EARTH.ry} />
        </clipPath>
        <radialGradient id="rs-ocean" cx="50%" cy="10%" r="90%">
          <stop offset="0%" stopColor="#0ea5e9" />
          <stop offset="55%" stopColor="#0369a1" />
          <stop offset="100%" stopColor="#082f49" />
        </radialGradient>
        <linearGradient id="rs-land" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4ade80" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#65a30d" stopOpacity="0.85" />
        </linearGradient>
        <radialGradient id="rs-shade" cx="50%" cy="8%" r="85%">
          <stop offset="55%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.55" />
        </radialGradient>
        <linearGradient id="rs-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.08" />
        </linearGradient>
        <linearGradient id="rs-panel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </linearGradient>
        <linearGradient id="rs-foil" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="55%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#78350f" />
        </linearGradient>
        <filter id="rs-blur" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.4" />
        </filter>
        <filter id="rs-glow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="1.8" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Stars */}
      {STARS.map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#e2e8f0" fillOpacity={r2(0.45 + 0.4 * Math.sin(t * Math.PI * 6 + i))} />
      ))}

      {/* Orbit path */}
      <ellipse cx={EARTH.cx} cy={EARTH.cy} rx={ORBIT.rx} ry={ORBIT.ry} fill="none" stroke="#e2e8f0" strokeOpacity="0.2" strokeDasharray="2 5" />

      {/* Atmosphere glow */}
      <ellipse cx={EARTH.cx} cy={EARTH.cy} rx={EARTH.rx + 3} ry={EARTH.ry + 3} fill="none" stroke="#38bdf8" strokeOpacity="0.5" strokeWidth="7" filter="url(#rs-blur)" />

      {/* Earth */}
      <g clipPath="url(#rs-earth-clip)">
        <ellipse cx={EARTH.cx} cy={EARTH.cy} rx={EARTH.rx} ry={EARTH.ry} fill="url(#rs-ocean)" />
        <path d="M 24 196 C 40 176, 78 170, 104 182 C 124 192, 118 206, 92 212 C 62 218, 30 214, 24 196 Z" fill="url(#rs-land)" />
        <path d="M 150 166 C 170 156, 206 158, 226 168 C 240 176, 226 188, 204 190 C 176 192, 144 182, 150 166 Z" fill="url(#rs-land)" />
        <path d="M 270 184 C 290 172, 326 176, 344 190 C 354 202, 332 212, 304 210 C 280 208, 258 196, 270 184 Z" fill="url(#rs-land)" />
        <g fill="#fff" fillOpacity="0.24" filter="url(#rs-blur)">
          <ellipse cx="110" cy="166" rx="30" ry="5" />
          <ellipse cx="252" cy="176" rx="36" ry="5" />
          <ellipse cx="190" cy="152" rx="26" ry="3.5" />
        </g>
        <g fill="none" stroke="#bae6fd" strokeOpacity="0.14">
          <ellipse cx={EARTH.cx} cy={EARTH.cy} rx="120" ry={EARTH.ry} />
          <ellipse cx={EARTH.cx} cy={EARTH.cy} rx="50" ry={EARTH.ry} />
          <ellipse cx={EARTH.cx} cy="245" rx={EARTH.rx} ry="60" />
        </g>
        <ellipse cx={EARTH.cx} cy={EARTH.cy} rx={EARTH.rx} ry={EARTH.ry} fill="url(#rs-shade)" />
        <polyline points={track} fill="none" stroke="#22d3ee" strokeOpacity={r2(0.22 * vis)} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        <polyline points={track} fill="none" stroke="#7dd3fc" strokeOpacity={r2(0.6 * vis)} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <ellipse cx={EARTH.cx} cy={EARTH.cy} rx={EARTH.rx} ry={EARTH.ry} fill="none" stroke="#7dd3fc" strokeOpacity="0.7" strokeWidth="1.2" />

      {/* Sensing beam + footprint */}
      <g opacity={r2(vis)}>
        <polygon points={`${lensX},${lensY} ${r1(fx - 34)},${fy} ${r1(fx + 34)},${fy}`} fill="url(#rs-beam)" />
        <ellipse
          cx={fx}
          cy={fy}
          rx="34"
          ry="8"
          transform={`rotate(${r1(tilt * 0.35)} ${fx} ${fy})`}
          fill="#22d3ee"
          fillOpacity="0.25"
          stroke="#7dd3fc"
          strokeWidth="1.3"
          strokeDasharray="4 3"
        />
      </g>

      {/* Satellite */}
      <g transform={`translate(${satX}, ${satY}) rotate(${tilt})`} opacity={r2(vis)}>
        {/* solar arrays with cell grid */}
        {[-1, 1].map((s) => (
          <g key={s}>
            <line x1={s * 9} y1="0" x2={s * 13} y2="0" stroke="#94a3b8" strokeWidth="1.4" />
            <rect x={s === -1 ? -35 : 13} y="-6.5" width="22" height="13" rx="1" fill="url(#rs-panel)" stroke="#93c5fd" strokeWidth="0.9" />
            <g stroke="#bfdbfe" strokeOpacity="0.55" strokeWidth="0.5">
              {[1, 2, 3, 4, 5, 6].map((k) => (
                <line key={k} x1={(s === -1 ? -35 : 13) + k * 3.14} y1="-6.5" x2={(s === -1 ? -35 : 13) + k * 3.14} y2="6.5" />
              ))}
              <line x1={s === -1 ? -35 : 13} y1="0" x2={s === -1 ? -13 : 35} y2="0" />
            </g>
          </g>
        ))}
        {/* body */}
        <rect x="-9" y="-8" width="18" height="16" rx="2.6" fill="url(#rs-foil)" stroke="#fde68a" strokeOpacity="0.6" strokeWidth="0.8" />
        <rect x="-9" y="-1.5" width="18" height="3" fill="#0f172a" fillOpacity="0.55" />
        {/* antenna dish */}
        <line x1="0" y1="-8" x2="0" y2="-12" stroke="#cbd5e1" strokeWidth="1" />
        <path d="M -5 -14 Q 0 -9 5 -14 Z" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="0.6" />
        {/* sensor */}
        <rect x="-3.6" y="8" width="7.2" height="5" rx="1.5" fill="#0f172a" stroke="#64748b" strokeWidth="0.7" />
        <circle cx="0" cy="14.5" r="3" fill="#0b1220" stroke="#38bdf8" strokeWidth="0.9" />
        <circle cx="0" cy="14.5" r="1.5" fill="#7dd3fc" filter="url(#rs-glow)" />
      </g>

      <text x="190" y="204" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily={MONO} fill="#f1f5f9" stroke="#040914" strokeWidth="3" paintOrder="stroke">
        Satellite orbit · Earth observation
      </text>
    </svg>
  );
}
