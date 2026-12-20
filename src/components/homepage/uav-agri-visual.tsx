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

function r1(n: number): number {
  return Math.round(n * 10) / 10;
}

function lerp(a: number, b: number, k: number): number {
  return a + (b - a) * k;
}

const ZONES = [
  { id: "ok", cx: 92, cy: 172, color: "#22c55e", text: "NDVI 0.82" },
  { id: "mid", cx: 188, cy: 168, color: "#eab308", text: "NDVI 0.55" },
  { id: "bad", cx: 286, cy: 173, color: "#ef4444", text: "NDVI 0.31" },
];

function Rotor({ cx, cy, rx, ry, spin }: { cx: number; cy: number; rx: number; ry: number; spin: number }) {
  const c = Math.cos(spin);
  const s = Math.sin(spin);
  return (
    <g>
      <ellipse cx={cx} cy={r1(cy + 1.6)} rx="3.4" ry="2" fill="#1f2937" />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="url(#uav-rotor)" stroke="#e0f2fe" strokeOpacity="0.4" strokeWidth="0.7" />
      <line
        x1={r1(cx - rx * c)}
        y1={r1(cy - ry * s)}
        x2={r1(cx + rx * c)}
        y2={r1(cy + ry * s)}
        stroke="#f8fafc"
        strokeOpacity="0.5"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
      <ellipse cx={cx} cy={cy} rx="2.4" ry="1.3" fill="#0b1220" />
    </g>
  );
}

export function UavAgriVisual() {
  const t = useLoopClock(0.25, 0.15);

  // Survey flight path
  const angle = t * Math.PI * 2;
  const droneX = r1(190 + 102 * Math.sin(angle));
  const droneY = r1(52 + 9 * Math.sin(angle * 2));
  const bank = r1(5 * Math.cos(angle));
  const spin = t * 60 * Math.PI;
  const blink = 0.55 + 0.45 * Math.sin(t * Math.PI * 24);
  const glow = 0.6 + 0.4 * Math.sin(t * Math.PI * 12);

  // Ground footprint (a trapezoid: narrower far edge = perspective)
  const footX = r1(droneX + (droneX - 190) * 0.1);
  const footY = r1(166 + 7 * Math.sin(angle * 2));
  const farY = footY - 11;
  const nearY = footY + 11;
  const farHW = 33;
  const nearHW = 47;
  const fl = { x: footX - farHW, y: farY };
  const fr = { x: footX + farHW, y: farY };
  const nr = { x: footX + nearHW, y: nearY };
  const nl = { x: footX - nearHW, y: nearY };
  const lens = { x: droneX, y: r1(droneY + 15) };

  // Sweep line inside the footprint (the sensor "line scan")
  const s = (t * 9) % 1;
  const sweep = {
    y: r1(lerp(farY, nearY, s)),
    xl: r1(lerp(fl.x, nl.x, s)),
    xr: r1(lerp(fr.x, nr.x, s)),
  };

  return (
    <svg
      viewBox="0 0 380 215"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full bg-slate-950"
      role="img"
      aria-label="UAV with a multispectral camera scanning a crop field and mapping vegetation health"
    >
      <defs>
        <linearGradient id="uav-scan-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.07" />
        </linearGradient>
        <linearGradient id="uav-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#64748b" />
          <stop offset="45%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <radialGradient id="uav-rotor">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#e0f2fe" stopOpacity="0.28" />
        </radialGradient>
        <linearGradient id="ndvi-scale" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="50%" stopColor="#eab308" />
          <stop offset="100%" stopColor="#22c55e" />
        </linearGradient>
        {ZONES.map((z) => (
          <radialGradient key={z.id} id={`ndvi-${z.id}`}>
            <stop offset="0%" stopColor={z.color} stopOpacity="0.62" />
            <stop offset="60%" stopColor={z.color} stopOpacity="0.3" />
            <stop offset="100%" stopColor={z.color} stopOpacity="0" />
          </radialGradient>
        ))}
        <filter id="uav-soft" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.4" />
        </filter>
        <filter id="uav-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Field photo */}
      <image href="/images/agri-field.jpg" x="0" y="0" width="380" height="215" preserveAspectRatio="xMidYMid slice" />
      <rect x="0" y="0" width="380" height="215" fill="#09111e" fillOpacity="0.1" />

      {/* NDVI heat zones (soft, like a real vegetation-index map) */}
      <g filter="url(#uav-soft)">
        {ZONES.map((z) => (
          <ellipse key={z.id} cx={z.cx} cy={z.cy} rx="40" ry="14" fill={`url(#ndvi-${z.id})`} />
        ))}
      </g>
      {ZONES.map((z) => (
        <ellipse
          key={`o-${z.id}`}
          cx={z.cx}
          cy={z.cy}
          rx="34"
          ry="11"
          fill="none"
          stroke={z.color}
          strokeOpacity="0.7"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
      ))}

      {/* Drone ground shadow */}
      <ellipse cx={footX} cy={r1(footY + 16)} rx="22" ry="4.5" fill="#000" fillOpacity="0.3" filter="url(#uav-soft)" />

      {/* Scan beam */}
      <polygon points={`${lens.x},${lens.y} ${nl.x},${nl.y} ${nr.x},${nr.y}`} fill="url(#uav-scan-beam)" />

      {/* Footprint with pixel grid and line-scan sweep */}
      <polygon
        points={`${fl.x},${fl.y} ${fr.x},${fr.y} ${nr.x},${nr.y} ${nl.x},${nl.y}`}
        fill="#22d3ee"
        fillOpacity="0.16"
        stroke="#7dd3fc"
        strokeWidth="1.3"
      />
      <g stroke="#bae6fd" strokeOpacity="0.38" strokeWidth="0.6">
        {[0.2, 0.4, 0.6, 0.8].map((k) => (
          <line key={`v${k}`} x1={r1(lerp(fl.x, fr.x, k))} y1={farY} x2={r1(lerp(nl.x, nr.x, k))} y2={nearY} />
        ))}
        {[0.33, 0.66].map((k) => (
          <line
            key={`h${k}`}
            x1={r1(lerp(fl.x, nl.x, k))}
            y1={r1(lerp(farY, nearY, k))}
            x2={r1(lerp(fr.x, nr.x, k))}
            y2={r1(lerp(farY, nearY, k))}
          />
        ))}
      </g>
      <line x1={sweep.xl} y1={sweep.y} x2={sweep.xr} y2={sweep.y} stroke="#e0f2fe" strokeWidth="1.8" strokeLinecap="round" filter="url(#uav-glow)" />

      {/* Zone value chips */}
      {ZONES.map((z) => (
        <g key={`c-${z.id}`}>
          <rect x={z.cx - 31} y={z.cy - 34} width="62" height="15" rx="7.5" fill="#09111e" fillOpacity="0.82" stroke={z.color} strokeOpacity="0.9" strokeWidth="1" />
          <circle cx={z.cx - 22} cy={z.cy - 26.5} r="2.6" fill={z.color} />
          <text x={z.cx - 16} y={z.cy - 22.6} fontSize="9.5" fontWeight="700" fontFamily={MONO} fill="#e2e8f0">
            {z.text.replace("NDVI ", "")}
          </text>
        </g>
      ))}

      {/* ---------- Quadcopter ---------- */}
      <g transform={`translate(${droneX}, ${droneY}) rotate(${bank})`}>
        {/* far arms + rotors */}
        <line x1="-4" y1="-2" x2="-23" y2="-9" stroke="#1e293b" strokeWidth="2.6" strokeLinecap="round" />
        <line x1="4" y1="-2" x2="23" y2="-9" stroke="#1e293b" strokeWidth="2.6" strokeLinecap="round" />
        <Rotor cx={-23} cy={-10} rx={11} ry={2.8} spin={spin} />
        <Rotor cx={23} cy={-10} rx={11} ry={2.8} spin={-spin} />

        {/* skids */}
        <path d="M -9 4 L -12 13 M 9 4 L 12 13 M -18 13 H -6 M 6 13 H 18" stroke="#0b1220" strokeWidth="1.7" strokeLinecap="round" fill="none" />

        {/* body */}
        <rect x="-14" y="-6" width="28" height="11" rx="5" fill="url(#uav-body)" stroke="#94a3b8" strokeOpacity="0.45" strokeWidth="0.7" />
        <ellipse cx="0" cy="-4" rx="9" ry="2.3" fill="#e2e8f0" fillOpacity="0.2" />
        <rect x="-5" y="-1.5" width="10" height="2.4" rx="1.2" fill="#0b1220" />
        <circle cx="0" cy="-0.3" r="0.9" fill="#38bdf8" fillOpacity={r1(blink)} />

        {/* gimbal + multispectral camera */}
        <rect x="-3.6" y="4.5" width="7.2" height="5" rx="2" fill="#111827" stroke="#475569" strokeWidth="0.6" />
        <circle cx="0" cy="11" r="3.2" fill="#0b1220" stroke="#38bdf8" strokeWidth="0.9" />
        <circle cx="0" cy="11" r="1.5" fill="#7dd3fc" fillOpacity={r1(glow)} filter="url(#uav-glow)" />

        {/* near arms + rotors */}
        <line x1="-8" y1="1" x2="-31" y2="5" stroke="#334155" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="8" y1="1" x2="31" y2="5" stroke="#334155" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="-8" y1="0.2" x2="-31" y2="4.2" stroke="#94a3b8" strokeOpacity="0.4" strokeWidth="0.8" strokeLinecap="round" />
        <line x1="8" y1="0.2" x2="31" y2="4.2" stroke="#94a3b8" strokeOpacity="0.4" strokeWidth="0.8" strokeLinecap="round" />
        <Rotor cx={-31} cy={3.5} rx={13} ry={3.4} spin={spin + 1} />
        <Rotor cx={31} cy={3.5} rx={13} ry={3.4} spin={-spin + 1} />

        {/* navigation lights */}
        <circle cx="-31" cy="6.4" r="1.4" fill="#ef4444" fillOpacity={r1(blink)} />
        <circle cx="31" cy="6.4" r="1.4" fill="#22c55e" fillOpacity={r1(blink)} />
      </g>

      {/* Live label */}
      <g>
        <rect x="232" y="12" width="120" height="20" rx="6" fill="#09111e" fillOpacity="0.78" stroke="#1e3a5f" strokeWidth="0.8" />
        <circle cx="244" cy="22" r="3" fill="#38bdf8" fillOpacity={r1(blink)} />
        <text x="254" y="26" fontSize="10" fontWeight="700" fontFamily={MONO} fill="#bae6fd">
          Crop monitoring
        </text>
      </g>

      {/* NDVI legend */}
      <g>
        <rect x="24" y="189" width="116" height="18" rx="6" fill="#09111e" fillOpacity="0.78" />
        <text x="32" y="201.5" fontSize="9.5" fontWeight="700" fontFamily={MONO} fill="#e2e8f0">
          NDVI
        </text>
        <rect x="64" y="195" width="66" height="6" rx="3" fill="url(#ndvi-scale)" />
      </g>
    </svg>
  );
}
