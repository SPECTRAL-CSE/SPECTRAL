"use client";

import { motion } from "framer-motion";

const STEPS = [
  { x: 54, y: 126, num: "01", label: "APPLY", color: "#38BDF8", delay: 0 },
  { x: 128, y: 102, num: "02", label: "MENTOR", color: "#818CF8", delay: 0.4 },
  { x: 204, y: 78, num: "03", label: "RESEARCH", color: "#10B981", delay: 0.8 },
  { x: 280, y: 54, num: "04", label: "PUBLISH", color: "#F59E0B", delay: 1.2 },
];

export function JoinHeroVisual() {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#060d1a] p-4 select-none">
      {/* Subtle radial glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          background:
            "radial-gradient(circle at 72% 35%, rgba(16, 185, 129, 0.16), transparent 65%)",
        }}
      />

      <svg
        viewBox="0 0 336 175"
        className="relative z-10 h-full w-full max-w-[330px]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Ascending Path Line */}
        <path
          d="M54 126 L128 102 L204 78 L280 54"
          stroke="#1E3A5F"
          strokeWidth="2"
          strokeDasharray="4 4"
        />

        {/* Animated Ascending Beam */}
        <motion.path
          d="M54 126 L128 102 L204 78 L280 54"
          stroke="#10B981"
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0.4 }}
          animate={{ pathLength: [0, 1, 1], opacity: [0.4, 1, 0.4] }}
          transition={{
            duration: 3.4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        {/* Milestone Steps */}
        {STEPS.map((step) => (
          <g key={step.num}>
            {/* Vertical bar / pedestal */}
            <line
              x1={step.x}
              y1={step.y + 12}
              x2={step.x}
              y2="148"
              stroke="#1E293B"
              strokeWidth="1.5"
            />
            {/* Node */}
            <motion.circle
              cx={step.x}
              cy={step.y}
              r="11"
              fill="#0B162B"
              stroke={step.color}
              strokeWidth="1.8"
              animate={{ scale: [1, 1.12, 1] }}
              transition={{
                duration: 2.8,
                repeat: Infinity,
                delay: step.delay,
                ease: "easeInOut",
              }}
              style={{ originX: `${step.x}px`, originY: `${step.y}px` }}
            />
            <text
              x={step.x}
              y={step.y + 3}
              textAnchor="middle"
              fill={step.color}
              fontSize="7.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              {step.num}
            </text>
            <text
              x={step.x}
              y={step.y - 18}
              textAnchor="middle"
              fill="#CBD5E1"
              fontSize="7.5"
              fontFamily="monospace"
              fontWeight="600"
              letterSpacing="0.06em"
            >
              {step.label}
            </text>
          </g>
        ))}
      </svg>

      <div className="pointer-events-none absolute bottom-2.5 left-0 right-0 text-center font-mono text-[10px] tracking-widest text-emerald-400/80">
        SPECTRAL · RESEARCH JOURNEY
      </div>
    </div>
  );
}
