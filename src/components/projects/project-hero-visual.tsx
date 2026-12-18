"use client";

import { motion } from "framer-motion";

const STAGES = [
  { x: 52, y: 105, label: "SENSING", color: "#38BDF8", delay: 0 },
  { x: 135, y: 64, label: "ENCODING", color: "#818CF8", delay: 0.4 },
  { x: 218, y: 105, label: "XAI", color: "#10B981", delay: 0.8 },
  { x: 300, y: 64, label: "INSIGHT", color: "#F59E0B", delay: 1.2 },
];

export function ProjectHeroVisual() {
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
        {/* Subtle background grid */}
        <path
          d="M24 40 H328 M24 85 H328 M24 130 H328 M80 20 V150 M176 20 V150 M272 20 V150"
          stroke="#1E293B"
          strokeWidth="0.75"
          strokeDasharray="3 4"
        />

        {/* Connecting Pipeline Curves */}
        <path
          d="M52 105 C90 105, 97 64, 135 64 C173 64, 180 105, 218 105 C256 105, 262 64, 300 64"
          stroke="#1E3A5F"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Animated Data Pulse along the pipeline */}
        <motion.path
          d="M52 105 C90 105, 97 64, 135 64 C173 64, 180 105, 218 105 C256 105, 262 64, 300 64"
          stroke="url(#pipelineGrad)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="48 260"
          animate={{ strokeDashoffset: [308, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: "linear" }}
        />

        <defs>
          <linearGradient id="pipelineGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0" />
            <stop offset="50%" stopColor="#38BDF8" stopOpacity="1" />
            <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Stage Nodes */}
        {STAGES.map((s) => (
          <g key={s.label}>
            {/* Outer Pulse Ring */}
            <motion.circle
              cx={s.x}
              cy={s.y}
              r="18"
              stroke={s.color}
              strokeWidth="1"
              initial={{ scale: 0.85, opacity: 0.2 }}
              animate={{ scale: [0.85, 1.25, 0.85], opacity: [0.2, 0.55, 0.2] }}
              transition={{
                duration: 2.8,
                repeat: Infinity,
                delay: s.delay,
                ease: "easeInOut",
              }}
              style={{ originX: `${s.x}px`, originY: `${s.y}px` }}
            />
            {/* Core Node */}
            <circle
              cx={s.x}
              cy={s.y}
              r="12"
              fill="#0B162B"
              stroke={s.color}
              strokeWidth="1.8"
            />
            <circle cx={s.x} cy={s.y} r="4" fill={s.color} />
            {/* Label */}
            <text
              x={s.x}
              y={s.y + 28}
              textAnchor="middle"
              fill="#CBD5E1"
              fontSize="8.5"
              fontFamily="monospace"
              fontWeight="600"
              letterSpacing="0.08em"
            >
              {s.label}
            </text>
          </g>
        ))}
      </svg>

      <div className="pointer-events-none absolute bottom-3 left-0 right-0 text-center font-mono text-[10px] tracking-widest text-sky-400/80">
        SPECTRAL · RESEARCH PIPELINE
      </div>
    </div>
  );
}
