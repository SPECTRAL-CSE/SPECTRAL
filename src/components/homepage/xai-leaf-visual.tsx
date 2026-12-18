"use client";

import { motion } from "framer-motion";

const SHAP_FEATURES = [
  { band: "710 nm", value: 44, positive: true, color: "#10B981", delay: 0 },
  { band: "680 nm", value: 36, positive: true, color: "#38BDF8", delay: 0.2 },
  { band: "550 nm", value: 26, positive: false, color: "#F59E0B", delay: 0.4 },
  { band: "850 nm", value: 30, positive: true, color: "#10B981", delay: 0.6 },
  { band: "490 nm", value: 20, positive: false, color: "#EF4444", delay: 0.8 },
];

export function XaiLeafVisual() {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-lg bg-[#060d1a] p-3 select-none">
      <svg
        viewBox="0 0 360 210"
        className="h-full w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Left Panel: SHAP Wavelength Attribution */}
        <text
          x="14"
          y="22"
          fill="#38BDF8"
          fontSize="9"
          fontFamily="monospace"
          fontWeight="700"
          letterSpacing="0.06em"
        >
          SHAP ATTRIBUTION
        </text>

        {/* Center Zero Baseline */}
        <line
          x1="112"
          y1="34"
          x2="112"
          y2="176"
          stroke="#334155"
          strokeWidth="1.2"
          strokeDasharray="3 3"
        />

        {SHAP_FEATURES.map((feat, i) => {
          const y = 44 + i * 28;
          const barX = feat.positive ? 112 : 112 - feat.value;
          return (
            <g key={feat.band}>
              <text
                x="14"
                y={y + 11}
                fill="#94A3B8"
                fontSize="8.5"
                fontFamily="monospace"
              >
                {feat.band}
              </text>
              <rect
                x="64"
                y={y + 2}
                width="104"
                height="12"
                rx="3"
                fill="#0B162B"
              />
              <motion.rect
                x={barX}
                y={y + 2}
                height="12"
                rx="2"
                fill={feat.color}
                fillOpacity="0.85"
                initial={{ width: 6 }}
                animate={{ width: [6, feat.value, feat.value * 0.85, feat.value] }}
                transition={{
                  duration: 3.2,
                  repeat: Infinity,
                  delay: feat.delay,
                  ease: "easeInOut",
                }}
              />
            </g>
          );
        })}

        <text
          x="112"
          y="194"
          textAnchor="middle"
          fill="#64748B"
          fontSize="7.5"
          fontFamily="monospace"
        >
          -SHAP | +SHAP
        </text>

        {/* Divider */}
        <line
          x1="192"
          y1="20"
          x2="192"
          y2="190"
          stroke="#1E293B"
          strokeWidth="1"
        />

        {/* Right Panel: Grad-CAM Saliency Map */}
        <text
          x="276"
          y="22"
          textAnchor="middle"
          fill="#10B981"
          fontSize="9"
          fontFamily="monospace"
          fontWeight="700"
          letterSpacing="0.06em"
        >
          GRAD-CAM SALIENCY
        </text>

        {/* Real Leaf Image */}
        <image
          href="/images/leaf.png"
          x="220"
          y="36"
          width="112"
          height="128"
          preserveAspectRatio="xMidYMid meet"
        />

        {/* Fixed Grad-CAM Saliency Hotspots */}
        <circle cx="276" cy="96" r="22" fill="#EF4444" fillOpacity="0.48" />
        <circle cx="266" cy="114" r="14" fill="#F59E0B" fillOpacity="0.42" />
        <circle cx="286" cy="78" r="12" fill="#38BDF8" fillOpacity="0.42" />

        {/* Legend */}
        <circle cx="232" cy="184" r="3" fill="#EF4444" />
        <text x="238" y="187" fill="#94A3B8" fontSize="7.5" fontFamily="monospace">
          High
        </text>
        <circle cx="268" cy="184" r="3" fill="#F59E0B" />
        <text x="274" y="187" fill="#94A3B8" fontSize="7.5" fontFamily="monospace">
          Med
        </text>
        <circle cx="300" cy="184" r="3" fill="#38BDF8" />
        <text x="306" y="187" fill="#94A3B8" fontSize="7.5" fontFamily="monospace">
          Low
        </text>
      </svg>
    </div>
  );
}
