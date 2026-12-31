"use client";

import { motion } from "framer-motion";

const PUBLISHERS = [
  { name: "Wiley", x: -108, y: -64, start: 0.18, color: "#38BDF8" },
  { name: "MDPI", x: 102, y: -66, start: 0.22, color: "#10B981" },
  { name: "IEEE", x: -116, y: -20, start: 0.26, color: "#60A5FA" },
  { name: "Elsevier", x: 112, y: -22, start: 0.30, color: "#F59E0B" },
  { name: "Taylor & Francis", x: -8, y: -92, start: 0.34, color: "#A78BFA" },
  { name: "Nature", x: 0, y: -58, start: 0.38, color: "#F472B6" },
  { name: "ACM", x: -56, y: -44, start: 0.42, color: "#22D3EE" },
  { name: "Oxford", x: 56, y: -44, start: 0.46, color: "#FB923C" },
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
              opacity: [0, 0, 1, 1, 0, 0],
              scale: [0.3, 0.3, 1.05, 1, 0.85, 0.3],
              x: [0, 0, pub.x, pub.x, pub.x, 0],
              y: [12, 12, pub.y, pub.y - 4, pub.y - 10, 12],
            }}
            transition={{
              duration: 5.2,
              repeat: Infinity,
              repeatDelay: 1.2,
              times: [0, pub.start, pub.start + 0.08, 0.78, 0.86, 1],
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

        {/* Closed -> Opening Book SVG (larger, high-contrast spectral & Q1/Q2 pages) */}
        <svg
          viewBox="0 -28 260 216"
          className="relative z-10 h-44 w-72 overflow-visible"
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
          {[0, 1, 2].map((row) => (
            <line
              key={`r-${row}`}
              x1="142"
              y1={68 + row * 12}
              x2={row === 2 ? "182" : "196"}
              y2={62 + row * 12}
              stroke="#94A3B8"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeOpacity="0.55"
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
            <rect x="62" y="44" width="58" height="32" rx="4" fill="#060d1a" stroke="#1e3a5f" strokeWidth="1" />
            <polyline
              points="67,70 76,65 86,52 96,57 106,48 115,50"
              stroke="#22d3ee"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {[0, 1].map((row) => (
              <line
                key={`l-${row}`}
                x1="62"
                y1={86 + row * 11}
                x2={row === 1 ? "102" : "118"}
                y2={90 + row * 11}
                stroke="#38BDF8"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeOpacity="0.55"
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
            style={{ transformOrigin: "0% 50%" }}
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

          {/* X-Shaped Elliptical Orbit 1 (+30deg) for Q1 */}
          <g transform="rotate(30 130 80)">
            <ellipse
              cx="130"
              cy="80"
              rx="116"
              ry="40"
              fill="none"
              stroke="#f87171"
              strokeWidth="0.9"
              strokeDasharray="3 4"
              strokeOpacity="0.35"
            />
            <g>
              <animateMotion
                dur="6.5s"
                repeatCount="indefinite"
                path="M 246,80 A 116,40 0 1,1 14,80 A 116,40 0 1,1 246,80"
              />
              <g transform="rotate(-30)">
                <rect x="-15" y="-8" width="30" height="16" rx="8" fill="#060d1a" stroke="#f87171" strokeWidth="1.2" />
                <text x="0" y="3.5" textAnchor="middle" fontSize="9.5" fontWeight="700" fontFamily="ui-monospace, monospace" fill="#f87171">
                  Q1
                </text>
              </g>
            </g>
          </g>

          {/* X-Shaped Elliptical Orbit 2 (-30deg) for Q2 */}
          <g transform="rotate(-30 130 80)">
            <ellipse
              cx="130"
              cy="80"
              rx="116"
              ry="40"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="0.9"
              strokeDasharray="3 4"
              strokeOpacity="0.35"
            />
            <g>
              <animateMotion
                dur="6.5s"
                begin="-3.25s"
                repeatCount="indefinite"
                path="M 246,80 A 116,40 0 1,1 14,80 A 116,40 0 1,1 246,80"
              />
              <g transform="rotate(30)">
                <rect x="-15" y="-8" width="30" height="16" rx="8" fill="#060d1a" stroke="#38bdf8" strokeWidth="1.2" />
                <text x="0" y="3.5" textAnchor="middle" fontSize="9.5" fontWeight="700" fontFamily="ui-monospace, monospace" fill="#38bdf8">
                  Q2
                </text>
              </g>
            </g>
          </g>
        </svg>
      </div>

      <div className="pointer-events-none absolute bottom-3 left-0 right-0 text-center font-mono text-[10px] tracking-widest text-sky-400/80">
        SPECTRAL · PEER-REVIEWED ARCHIVE
      </div>
    </div>
  );
}
