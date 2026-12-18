"use client";

import { motion } from "framer-motion";

const LAYERS = [
  {
    title: "Hyperspectral Benchmark Dataset",
    ext: ".H5 / .MAT",
    color: "#38BDF8",
    y: 26,
    delay: 0,
  },
  {
    title: "Pretrained Foundation Weights",
    ext: ".PT / .ONNX",
    color: "#A78BFA",
    y: 72,
    delay: 0.4,
  },
  {
    title: "Open-Source XAI & Docs",
    ext: ".PY / .MD",
    color: "#10B981",
    y: 118,
    delay: 0.8,
  },
];

export function ResourcesHeroVisual() {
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
        viewBox="0 0 340 175"
        className="relative z-10 h-full w-full max-w-[330px]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {LAYERS.map((layer) => (
          <motion.g
            key={layer.title}
            initial={{ opacity: 0.85, x: 0 }}
            animate={{ x: [0, 4, 0] }}
            transition={{
              duration: 4,
              repeat: Infinity,
              delay: layer.delay,
              ease: "easeInOut",
            }}
          >
            {/* Card Container */}
            <rect
              x="28"
              y={layer.y}
              width="284"
              height="36"
              rx="6"
              fill="#0B162B"
              stroke={layer.color}
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />

            {/* Left Accent Dot */}
            <circle cx="44" cy={layer.y + 18} r="4" fill={layer.color} />

            {/* Title */}
            <text
              x="58"
              y={layer.y + 16}
              fill="#E2E8F0"
              fontSize="9.5"
              fontFamily="sans-serif"
              fontWeight="600"
            >
              {layer.title}
            </text>

            {/* Animated Progress / Sync Bar */}
            <rect
              x="58"
              y={layer.y + 23}
              width="160"
              height="3"
              rx="1.5"
              fill="#1E293B"
            />
            <motion.rect
              x="58"
              y={layer.y + 23}
              height="3"
              rx="1.5"
              fill={layer.color}
              initial={{ width: 24 }}
              animate={{ width: [24, 150, 24] }}
              transition={{
                duration: 3.6,
                repeat: Infinity,
                delay: layer.delay,
                ease: "easeInOut",
              }}
            />

            {/* File Extension Pill */}
            <rect
              x="236"
              y={layer.y + 9}
              width="64"
              height="18"
              rx="4"
              fill="#0F1F3A"
              stroke={layer.color}
              strokeOpacity="0.35"
              strokeWidth="1"
            />
            <text
              x="268"
              y={layer.y + 21}
              textAnchor="middle"
              fill={layer.color}
              fontSize="7.5"
              fontFamily="monospace"
              fontWeight="600"
            >
              {layer.ext}
            </text>
          </motion.g>
        ))}
      </svg>

      <div className="pointer-events-none absolute bottom-2.5 left-0 right-0 text-center font-mono text-[10px] tracking-widest text-sky-400/80">
        SPECTRAL · OPEN SCIENCE ARCHIVE
      </div>
    </div>
  );
}
