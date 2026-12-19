"use client";

import { motion } from "framer-motion";

const WEIGHTS = [
  { label: "710 nm", pct: 92, color: "#10B981", y: 64, delay: 0 },
  { label: "680 nm", pct: 76, color: "#38BDF8", y: 98, delay: 0.3 },
  { label: "550 nm", pct: 54, color: "#F59E0B", y: 132, delay: 0.6 },
];

export function XaiDomainVisual() {
  return (
    <svg
      viewBox="0 0 380 215"
      className="h-full w-full bg-[#060d1a]"
      role="img"
      aria-label="Interpretable feature weights and transparent decision path"
    >
      <text
        x="24"
        y="36"
        className="fill-sky-400 font-mono text-[8.5px] font-bold"
      >
        FEATURE WEIGHTS
      </text>

      {WEIGHTS.map((w) => (
        <g key={w.label}>
          <text x="24" y={w.y + 4} className="fill-slate-300 font-mono text-[8px]">
            {w.label}
          </text>
          <rect
            x="74"
            y={w.y - 6}
            width="108"
            height="10"
            rx="3"
            fill="#0F1F3A"
          />
          <motion.rect
            x="74"
            y={w.y - 6}
            height="10"
            rx="3"
            fill={w.color}
            fillOpacity="0.88"
            initial={{ width: 12 }}
            animate={{ width: [12, w.pct, w.pct * 0.85, w.pct] }}
            transition={{
              duration: 3.4,
              repeat: Infinity,
              delay: w.delay,
              ease: "easeInOut",
            }}
          />
          <motion.line
            x1="184"
            y1={w.y - 1}
            x2="246"
            y2="98"
            stroke={w.color}
            strokeOpacity="0.65"
            strokeWidth="1.2"
            strokeDasharray="4 4"
            animate={{ strokeDashoffset: [16, 0] }}
            transition={{
              duration: 1.8,
              repeat: Infinity,
              delay: w.delay,
              ease: "linear",
            }}
          />
        </g>
      ))}

      {/* Right: Transparent Decision Node */}
      <rect
        x="246"
        y="64"
        width="110"
        height="68"
        rx="8"
        fill="#0B162B"
        stroke="#10B981"
        strokeWidth="1.4"
      />
      <text
        x="301"
        y="88"
        textAnchor="middle"
        className="fill-emerald-400 font-mono text-[8px] font-bold"
      >
        RULE ENGINE
      </text>
      <text
        x="301"
        y="104"
        textAnchor="middle"
        className="fill-slate-200 font-mono text-[8px]"
      >
        Confidence: 96.4%
      </text>
      <text
        x="301"
        y="120"
        textAnchor="middle"
        className="fill-sky-300 font-mono text-[7px]"
      >
        Explainable Output
      </text>

      <text
        x="190"
        y="200"
        textAnchor="middle"
        className="fill-sky-300 font-mono text-[8px] font-bold"
      >
        Interpretable Decision · Attribution
      </text>
    </svg>
  );
}
