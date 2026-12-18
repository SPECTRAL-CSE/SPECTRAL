"use client";

import { motion } from "framer-motion";

const FEED_ITEMS = [
  { tag: "PUBLICATION", color: "#38BDF8", y: 38, delay: 0 },
  { tag: "CONFERENCE", color: "#10B981", y: 78, delay: 0.45 },
  { tag: "ACHIEVEMENT", color: "#F59E0B", y: 118, delay: 0.9 },
];

export function NewsHeroVisual() {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#060d1a] p-4 select-none">
      {/* Subtle radial glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          background:
            "radial-gradient(circle at 30% 50%, rgba(56, 189, 248, 0.16), transparent 65%)",
        }}
      />

      <svg
        viewBox="0 0 340 175"
        className="relative z-10 h-full w-full max-w-[330px]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Left Broadcast Beacon with Expanding Signal Rings */}
        {[18, 30, 42].map((r, i) => (
          <motion.circle
            key={r}
            cx="74"
            cy="88"
            r={r}
            stroke="#38BDF8"
            strokeWidth="1.2"
            initial={{ scale: 0.85, opacity: 0.5 }}
            animate={{ scale: [0.85, 1.25, 0.85], opacity: [0.5, 0.08, 0.5] }}
            transition={{
              duration: 2.8,
              repeat: Infinity,
              delay: i * 0.45,
              ease: "easeInOut",
            }}
            style={{ originX: "74px", originY: "88px" }}
          />
        ))}
        <circle
          cx="74"
          cy="88"
          r="11"
          fill="#0B162B"
          stroke="#38BDF8"
          strokeWidth="1.8"
        />
        <circle cx="74" cy="88" r="4" fill="#38BDF8" />

        {/* Right Live News / Announcement Cards */}
        {FEED_ITEMS.map((item) => (
          <motion.g
            key={item.tag}
            animate={{ x: [0, 4, 0], opacity: [0.8, 1, 0.8] }}
            transition={{
              duration: 3.6,
              repeat: Infinity,
              delay: item.delay,
              ease: "easeInOut",
            }}
          >
            <rect
              x="136"
              y={item.y}
              width="176"
              height="28"
              rx="6"
              fill="#0B162B"
              stroke={item.color}
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />
            <circle cx="150" cy={item.y + 14} r="3.5" fill={item.color} />
            <text
              x="162"
              y={item.y + 17}
              fill="#E2E8F0"
              fontSize="8.5"
              fontFamily="monospace"
              fontWeight="600"
              letterSpacing="0.06em"
            >
              {item.tag}
            </text>
            <line
              x1="242"
              y1={item.y + 14}
              x2="296"
              y2={item.y + 14}
              stroke="#475569"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </motion.g>
        ))}
      </svg>

      <div className="pointer-events-none absolute bottom-2.5 left-0 right-0 text-center font-mono text-[10px] tracking-widest text-sky-400/80">
        SPECTRAL · LAB DISPATCH
      </div>
    </div>
  );
}
