"use client";

import * as React from "react";

function r1(n: number): number {
  return Math.round(n * 10) / 10;
}

export function UavAgriVisual() {
  const [t, setT] = React.useState(0.25);

  React.useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    let rafId = 0;
    const tick = () => {
      setT((prev) => (prev + 0.0025) % 1);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Autonomous surveying figure-8 / back-and-forth lawnmower flight path
  const angle = t * Math.PI * 2;
  const droneX = r1(190 + 108 * Math.sin(angle));
  const droneY = r1(58 + 14 * Math.sin(angle * 2) + 4 * Math.cos(angle * 3));
  const bankDeg = r1(6 * Math.cos(angle));
  const rotorSpin = t * 48 * Math.PI;
  const rotorRx = r1(12 * Math.abs(Math.cos(rotorSpin)) + 4);

  // Synchronized scanning footprint on the crop field below
  const footX = r1(droneX + (droneX - 190) * 0.12);
  const footY = r1(168 + 10 * Math.sin(angle * 2));
  const footW = 46;
  const footH = 22;

  return (
    <svg
      viewBox="0 0 380 215"
      preserveAspectRatio="none"
      className="h-full w-full bg-slate-950"
      role="img"
      aria-label="3D UAV-Based Precision Agriculture and Multispectral Crop Monitoring"
    >
      <defs>
        <linearGradient id="uav-scan-beam" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.08" />
        </linearGradient>
      </defs>

      {/* STAGE 1: Realistic Agricultural Field */}
      <image
        href="/images/agri-field.jpg"
        x="0"
        y="0"
        width="380"
        height="215"
        preserveAspectRatio="xMidYMid slice"
      />
      <rect x="0" y="0" width="380" height="215" fill="#09111e" fillOpacity="0.14" />

      {/* STAGE 5: Subtle Crop Monitoring Zones (Green / Yellow / Red) */}
      <g opacity="0.72">
        <polygon
          points="54,158 112,154 122,182 46,186"
          fill="#22c55e"
          fillOpacity="0.22"
          stroke="#4ade80"
          strokeWidth="1"
        />
        <polygon
          points="154,152 214,150 222,178 148,180"
          fill="#eab308"
          fillOpacity="0.24"
          stroke="#facc15"
          strokeWidth="1"
        />
        <polygon
          points="258,156 318,154 328,184 252,186"
          fill="#ef4444"
          fillOpacity="0.24"
          stroke="#f87171"
          strokeWidth="1"
        />
      </g>

      {/* STAGE 4: Synchronized Scanning Beam & Rectangular Footprint */}
      <polygon
        points={`${droneX},${droneY + 8} ${footX - footW},${footY} ${footX + footW},${footY}`}
        fill="url(#uav-scan-beam)"
      />
      <polygon
        points={`${footX - footW + 8},${footY - footH * 0.45} ${footX + footW - 8},${footY - footH * 0.45} ${footX + footW},${footY + footH * 0.45} ${footX - footW},${footY + footH * 0.45}`}
        fill="#22d3ee"
        fillOpacity="0.18"
        stroke="#38bdf8"
        strokeWidth="1.4"
        strokeDasharray="4 3"
      />

      {/* STAGE 2 & 3: Realistic Agricultural Quadcopter Drone */}
      <g transform={`translate(${droneX}, ${droneY}) rotate(${bankDeg})`}>
        {/* Landing skids */}
        <path
          d="M -14 5 L -18 14 M 14 5 L 18 14 M -22 14 L -12 14 M 12 14 L 22 14"
          stroke="#0f172a"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Quadcopter arms */}
        <line x1="-28" y1="-4" x2="28" y2="-4" stroke="#1e293b" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="-22" y1="2" x2="22" y2="2" stroke="#334155" strokeWidth="2.4" strokeLinecap="round" />

        {/* Spinning propellers */}
        {[-28, 28, -22, 22].map((rx, idx) => {
          const ry = idx < 2 ? -7 : -1;
          return (
            <g key={`${rx}-${idx}`}>
              <ellipse
                cx={rx}
                cy={ry}
                rx={rotorRx}
                ry="2.6"
                fill="#e0f2fe"
                fillOpacity="0.55"
                stroke="#38bdf8"
                strokeWidth="0.9"
              />
              <circle cx={rx} cy={ry} r="2.2" fill="#0f172a" />
            </g>
          );
        })}

        {/* Central UAV fuselage & downward multispectral sensor */}
        <rect x="-13" y="-7" width="26" height="11" rx="4" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.2" />
        <circle cx="0" cy="7" r="4.2" fill="#0284c7" stroke="#38bdf8" strokeWidth="1.1" />
        <circle cx="0" cy="7" r="1.8" fill="#e0f2fe" />
      </g>

      {/* Minimal Scientific Labels */}
      <g>
        <rect x="12" y="12" width="128" height="18" rx="4" fill="#09111e" fillOpacity="0.72" />
        <circle cx="22" cy="21" r="2.5" fill="#22d3ee" />
        <text x="30" y="24" className="fill-slate-100 font-mono text-[8px] font-bold">
          UAV Remote Sensing
        </text>
      </g>
      <g>
        <rect x="252" y="12" width="116" height="18" rx="4" fill="#09111e" fillOpacity="0.72" />
        <text x="310" y="24" textAnchor="middle" className="fill-sky-300 font-mono text-[8px] font-bold">
          Crop Monitoring
        </text>
      </g>
    </svg>
  );
}
