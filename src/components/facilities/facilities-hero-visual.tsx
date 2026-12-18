"use client";

import { motion } from "framer-motion";

const INSTRUMENTS = [
  { x: 64, y: 52, label: "SPECIM IQ", color: "#38BDF8", delay: 0 },
  { x: 288, y: 52, label: "DRONE", color: "#10B981", delay: 0.35 },
  { x: 64, y: 128, label: "SPECTRO", color: "#818CF8", delay: 0.7 },
  { x: 288, y: 128, label: "GPU NODE", color: "#F59E0B", delay: 1.05 },
];

export function FacilitiesHeroVisual() {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#060d1a] p-4 select-none">
      {/* Subtle radial glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(56, 189, 248, 0.14), transparent 70%)",
        }}
      />

      <svg
        viewBox="0 0 352 180"
        className="relative z-10 h-full w-full max-w-[340px]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Connecting lines from instruments to central Lab Core */}
        {INSTRUMENTS.map((inst) => (
          <g key={`line-${inst.label}`}>
            <line
              x1={inst.x}
              y1={inst.y}
              x2="176"
              y2="90"
              stroke="#1E3A5F"
              strokeWidth="1.5"
            />
            <motion.line
              x1={inst.x}
              y1={inst.y}
              x2="176"
              y2="90"
              stroke={inst.color}
              strokeWidth="1.8"
              strokeDasharray="16 90"
              animate={{ strokeDashoffset: [106, 0] }}
              transition={{
                duration: 2.6,
                repeat: Infinity,
                delay: inst.delay,
                ease: "linear",
              }}
            />
          </g>
        ))}

        {/* Central Lab Infrastructure Hub */}
        <motion.circle
          cx="176"
          cy="90"
          r="28"
          stroke="#38BDF8"
          strokeWidth="1"
          strokeDasharray="4 4"
          animate={{ rotate: 360 }}
          transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
          style={{ originX: "176px", originY: "90px" }}
        />
        <circle
          cx="176"
          cy="90"
          r="20"
          fill="#0B162B"
          stroke="#38BDF8"
          strokeWidth="1.8"
        />
        <text
          x="176"
          y="88"
          textAnchor="middle"
          fill="#F8FAFC"
          fontSize="7.5"
          fontFamily="monospace"
          fontWeight="700"
          letterSpacing="0.08em"
        >
          LAB
        </text>
        <text
          x="176"
          y="98"
          textAnchor="middle"
          fill="#38BDF8"
          fontSize="7"
          fontFamily="monospace"
          fontWeight="600"
          letterSpacing="0.08em"
        >
          CORE
        </text>

        {/* Instrument Nodes */}
        {INSTRUMENTS.map((inst) => (
          <g key={inst.label}>
            <motion.rect
              x={inst.x - 36}
              y={inst.y - 14}
              width="72"
              height="28"
              rx="6"
              fill="#0B162B"
              stroke={inst.color}
              strokeWidth="1.4"
              animate={{ strokeOpacity: [0.45, 0.95, 0.45] }}
              transition={{
                duration: 2.6,
                repeat: Infinity,
                delay: inst.delay,
                ease: "easeInOut",
              }}
            />
            <text
              x={inst.x}
              y={inst.y + 3}
              textAnchor="middle"
              fill="#E2E8F0"
              fontSize="8.5"
              fontFamily="monospace"
              fontWeight="600"
              letterSpacing="0.06em"
            >
              {inst.label}
            </text>
          </g>
        ))}
      </svg>

      <div className="pointer-events-none absolute bottom-3 left-0 right-0 text-center font-mono text-[10px] tracking-widest text-sky-400/80">
        SPECTRAL · INSTRUMENTATION &amp; COMPUTE
      </div>
    </div>
  );
}
