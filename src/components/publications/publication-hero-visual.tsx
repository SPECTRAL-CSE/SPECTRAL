"use client";

import { motion } from "framer-motion";

const PUBLISHERS = [
  { name: "Wiley", x: -108, y: -64, delay: 0.85, color: "#38BDF8" },
  { name: "MDPI", x: 102, y: -66, delay: 1.0, color: "#10B981" },
  { name: "IEEE", x: -116, y: -20, delay: 1.15, color: "#60A5FA" },
  { name: "Elsevier", x: 112, y: -22, delay: 1.3, color: "#F59E0B" },
  { name: "Taylor & Francis", x: -8, y: -92, delay: 1.45, color: "#A78BFA" },
  { name: "Nature", x: 0, y: -58, delay: 1.6, color: "#F472B6" },
  { name: "ACM", x: -56, y: -44, delay: 1.9, color: "#22D3EE" },
  { name: "Oxford", x: 56, y: -44, delay: 2.05, color: "#FB923C" },
];

export function PublicationHeroVisual() {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#060d1a] p-4 select-none">
      {/* Subtle radial glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          background:
            "radial-gradient(circle at 50% 58%, rgba(56, 189, 248, 0.16), transparent 65%)",
        }}
      />

      <div className="relative flex h-full w-full items-center justify-center pt-10">
        {/* Publisher Chat-Bubble Badges popping out of the opened book */}
        {PUBLISHERS.map((pub) => (
          <motion.div
            key={pub.name}
            className="absolute z-20 flex items-center gap-1.5 rounded-full border bg-[#0B162B]/95 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-white shadow-lg backdrop-blur-sm"
            style={{
              borderColor: `${pub.color}66`,
              boxShadow: `0 4px 14px ${pub.color}22`,
            }}
            initial={{ opacity: 0, scale: 0.3, x: 0, y: 12 }}
            animate={{
              opacity: [0, 1, 1, 0],
              scale: [0.3, 1.05, 1, 0.85],
              x: [0, pub.x, pub.x, pub.x],
              y: [12, pub.y, pub.y - 6, pub.y - 12],
            }}
            transition={{
              duration: 5.2,
              repeat: Infinity,
              repeatDelay: 1.2,
              delay: pub.delay,
              times: [0, 0.22, 0.78, 1],
              ease: "easeOut",
            }}
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: pub.color }}
            />
            <span>{pub.name}</span>
          </motion.div>
        ))}

        {/* Closed -> Opening Book SVG */}
        <svg
          viewBox="0 0 260 150"
          className="relative z-10 h-36 w-60"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Back Cover / Right Base (always stationary) */}
          <path
            d="M130 44 L214 34 L214 114 L130 124 Z"
            fill="#0B162B"
            stroke="#1E3A5F"
            strokeWidth="1.5"
          />
          {/* Right Pages */}
          <path
            d="M130 40 L208 31 L208 109 L130 118 Z"
            fill="#0F1F3A"
            stroke="#38BDF8"
            strokeWidth="1.1"
            strokeOpacity="0.5"
          />
          {/* Right Page Lines */}
          {[0, 1, 2, 3].map((row) => (
            <line
              key={`r-${row}`}
              x1="142"
              y1={56 + row * 12}
              x2={row === 3 ? "182" : "196"}
              y2={50 + row * 12}
              stroke="#94A3B8"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeOpacity="0.45"
            />
          ))}

          {/* Left Opened Page (appears as cover opens) */}
          <motion.g
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{
              opacity: [0, 1, 1, 0],
              scaleX: [0, 1, 1, 0],
            }}
            transition={{
              duration: 5.2,
              repeat: Infinity,
              repeatDelay: 1.2,
              times: [0, 0.16, 0.86, 1],
              ease: "easeInOut",
            }}
            style={{ originX: "130px", originY: "80px" }}
          >
            <path
              d="M130 40 L52 31 L52 109 L130 118 Z"
              fill="#0F1F3A"
              stroke="#38BDF8"
              strokeWidth="1.1"
              strokeOpacity="0.5"
            />
            {[0, 1, 2, 3].map((row) => (
              <line
                key={`l-${row}`}
                x1="64"
                y1={50 + row * 12}
                x2={row === 3 ? "102" : "118"}
                y2={56 + row * 12}
                stroke="#38BDF8"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeOpacity="0.45"
              />
            ))}
          </motion.g>

          {/* Front Cover (starts closed over right side, swings open to the left) */}
          <motion.path
            d="M130 44 L214 34 L214 114 L130 124 Z"
            fill="#122647"
            stroke="#38BDF8"
            strokeWidth="1.4"
            strokeOpacity="0.75"
            style={{ originX: "130px", originY: "80px" }}
            animate={{
              scaleX: [1, -1, -1, 1],
            }}
            transition={{
              duration: 5.2,
              repeat: Infinity,
              repeatDelay: 1.2,
              times: [0, 0.16, 0.86, 1],
              ease: "easeInOut",
            }}
          />

          {/* Book Spine */}
          <rect
            x="127"
            y="42"
            width="6"
            height="82"
            rx="2"
            fill="#16325C"
            stroke="#38BDF8"
            strokeWidth="1.1"
            strokeOpacity="0.7"
          />
        </svg>
      </div>

      <div className="pointer-events-none absolute bottom-3 left-0 right-0 text-center font-mono text-[10px] tracking-widest text-sky-400/80">
        SPECTRAL · PEER-REVIEWED ARCHIVE
      </div>
    </div>
  );
}
