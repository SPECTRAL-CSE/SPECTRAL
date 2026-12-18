"use client";

import { motion } from "framer-motion";

export function AboutHeroVisual() {
  return (
    <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-lg bg-[#060d1a] p-4 select-none">
      <svg
        viewBox="0 0 380 220"
        className="h-full w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Subtle Spectral Grid */}
        <path
          d="M42 42 H346 M42 80 H346 M42 118 H346 M118 36 V156 M194 36 V156 M270 36 V156"
          stroke="#1E293B"
          strokeWidth="0.75"
          strokeDasharray="3 4"
        />

        {/* Y-Axis & X-Axis Bars */}
        <line
          x1="42"
          y1="34"
          x2="42"
          y2="156"
          stroke="#475569"
          strokeWidth="1.6"
        />
        <line
          x1="42"
          y1="156"
          x2="348"
          y2="156"
          stroke="#475569"
          strokeWidth="1.6"
        />

        {/* Y-Axis Label */}
        <text
          x="18"
          y="96"
          textAnchor="middle"
          fill="#64748B"
          fontSize="7.5"
          fontFamily="monospace"
          transform="rotate(-90 18 96)"
        >
          REFLECTANCE (%)
        </text>

        {/* Top Badges */}
        <text
          x="42"
          y="22"
          fill="#38BDF8"
          fontSize="8.5"
          fontFamily="monospace"
          fontWeight="700"
          letterSpacing="0.08em"
        >
          PUST · CSE RESEARCH LAB
        </text>
        <text
          x="346"
          y="22"
          textAnchor="end"
          fill="#10B981"
          fontSize="8.5"
          fontFamily="monospace"
          fontWeight="700"
        >
          EST. SEP 2025
        </text>

        {/* Primary Reflectance Curve (Cyan) */}
        <motion.path
          d="M42 138 C82 134, 108 82, 148 86 C184 90, 206 132, 242 64 C274 44, 310 58, 346 54"
          stroke="#38BDF8"
          strokeWidth="2.4"
          strokeLinecap="round"
          initial={{ pathLength: 0.25, opacity: 0.6 }}
          animate={{ pathLength: [0.25, 1, 0.25], opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Secondary Spectral Curve (Emerald) */}
        <motion.path
          d="M42 146 C90 142, 122 108, 162 114 C198 120, 222 140, 258 88 C288 70, 318 78, 346 74"
          stroke="#10B981"
          strokeWidth="1.8"
          strokeOpacity="0.85"
          strokeLinecap="round"
          initial={{ pathLength: 0.2, opacity: 0.45 }}
          animate={{ pathLength: [0.2, 1, 0.2], opacity: [0.45, 0.9, 0.45] }}
          transition={{
            duration: 4.2,
            repeat: Infinity,
            delay: 0.5,
            ease: "easeInOut",
          }}
        />

        {/* Wavelength Axis Labels */}
        <text x="42" y="174" fill="#94A3B8" fontSize="8" fontFamily="monospace">
          400 nm
        </text>
        <text
          x="194"
          y="174"
          textAnchor="middle"
          fill="#94A3B8"
          fontSize="8"
          fontFamily="monospace"
        >
          700 nm (Red Edge)
        </text>
        <text
          x="346"
          y="174"
          textAnchor="end"
          fill="#94A3B8"
          fontSize="8"
          fontFamily="monospace"
        >
          1000 nm
        </text>
      </svg>

      <div className="pointer-events-none absolute bottom-2.5 left-0 right-0 text-center font-mono text-[10px] tracking-widest text-sky-400/80">
        SPECTRAL · REFLECTANCE &amp; INTELLIGENCE
      </div>
    </div>
  );
}
