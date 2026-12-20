"use client";

import { motion, useReducedMotion } from "framer-motion";

const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

// Sorted by |SHAP| so the chart reads top-down
const SHAP_FEATURES = [
  { band: "710 nm", value: 0.44 },
  { band: "680 nm", value: 0.36 },
  { band: "850 nm", value: 0.3 },
  { band: "550 nm", value: -0.26 },
  { band: "490 nm", value: -0.2 },
];

const ZERO_X = 118; // zero baseline
const PX_PER_UNIT = 78;
const POS = "#34d399";
const NEG = "#fb7185";

export function XaiLeafVisual() {
  const reduce = useReducedMotion();

  return (
    <div className="relative h-full w-full overflow-hidden rounded-lg bg-[#060d1a] p-2 select-none">
      <svg
        viewBox="0 0 360 210"
        className="h-full w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          {/* Grad-CAM "jet" style heat: red core -> yellow -> green -> fades out */}
          <radialGradient id="cam-heat">
            <stop offset="0%" stopColor="#dc2626" stopOpacity="0.95" />
            <stop offset="28%" stopColor="#f97316" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#facc15" stopOpacity="0.62" />
            <stop offset="80%" stopColor="#4ade80" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="cam-scale" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="35%" stopColor="#4ade80" />
            <stop offset="65%" stopColor="#facc15" />
            <stop offset="100%" stopColor="#ef4444" />
          </linearGradient>
          <filter id="heat-blur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.6" />
          </filter>
          {/* turns the leaf PNG into a white silhouette (uses its alpha) -> heatmap only lands on the leaf */}
          <filter id="to-white" colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0" />
          </filter>
          <mask id="leaf-only" maskUnits="userSpaceOnUse" x="220" y="42" width="112" height="128">
            <image
              href="/images/leaf.png"
              x="220"
              y="42"
              width="112"
              height="128"
              preserveAspectRatio="xMidYMid meet"
              filter="url(#to-white)"
            />
          </mask>
        </defs>

        {/* Panels */}
        <rect x="4" y="4" width="186" height="202" rx="8" fill="#08111f" stroke="#13233b" />
        <rect x="196" y="4" width="160" height="202" rx="8" fill="#08111f" stroke="#13233b" />

        {/* ---------- Left: SHAP attribution ---------- */}
        <text x="14" y="24" fill="#38bdf8" fontSize="11.5" fontWeight="700" fontFamily={MONO}>
          SHAP attribution
        </text>
        <text x="14" y="37" fill="#64748b" fontSize="9" fontFamily={MONO}>
          impact per wavelength
        </text>

        <line x1={ZERO_X} y1="44" x2={ZERO_X} y2="176" stroke="#475569" strokeWidth="1" strokeDasharray="3 3" />

        {SHAP_FEATURES.map((feat, i) => {
          const y = 50 + i * 25;
          const w = Math.abs(feat.value) * PX_PER_UNIT;
          const positive = feat.value > 0;
          const barX = positive ? ZERO_X : ZERO_X - w;
          const color = positive ? POS : NEG;
          const label = `${positive ? "+" : "-"}${Math.abs(feat.value).toFixed(2)}`;
          const times = [0, 0.18, 0.85, 1];
          const transition = {
            duration: 5,
            times,
            repeat: Infinity,
            delay: i * 0.15,
            ease: "easeInOut" as const,
          };

          return (
            <g key={feat.band}>
              <text x="14" y={y + 10.5} fill="#cbd5e1" fontSize="10.5" fontFamily={MONO}>
                {feat.band}
              </text>
              <rect x="60" y={y} width="116" height="14" rx="3" fill="#0d1a30" />
              <motion.rect
                x={barX}
                y={y}
                width={w}
                height="14"
                rx="3"
                fill={color}
                fillOpacity="0.92"
                style={{ originX: positive ? 0 : 1, originY: 0.5 }}
                initial={{ scaleX: reduce ? 1 : 0 }}
                animate={reduce ? { scaleX: 1 } : { scaleX: [0, 1, 1, 0] }}
                transition={transition}
              />
              <motion.text
                x={positive ? ZERO_X + w + 4 : ZERO_X - w - 4}
                y={y + 10.5}
                textAnchor={positive ? "start" : "end"}
                fill="#e2e8f0"
                fontSize="9.5"
                fontFamily={MONO}
                initial={{ opacity: reduce ? 1 : 0 }}
                animate={reduce ? { opacity: 1 } : { opacity: [0, 1, 1, 0] }}
                transition={transition}
              >
                {label}
              </motion.text>
            </g>
          );
        })}

        <text x="64" y="194" fill="#fb7185" fontSize="9.5" fontFamily={MONO}>
          lowers
        </text>
        <text x="172" y="194" textAnchor="end" fill="#34d399" fontSize="9.5" fontFamily={MONO}>
          raises
        </text>

        {/* ---------- Right: Grad-CAM saliency ---------- */}
        <text x="276" y="24" textAnchor="middle" fill="#34d399" fontSize="11.5" fontWeight="700" fontFamily={MONO}>
          Grad-CAM saliency
        </text>
        <text x="276" y="37" textAnchor="middle" fill="#64748b" fontSize="9" fontFamily={MONO}>
          where the model looks
        </text>

        <image
          href="/images/leaf.png"
          x="220"
          y="42"
          width="112"
          height="128"
          preserveAspectRatio="xMidYMid meet"
        />

        {/* soft heatmap, clipped to the leaf shape */}
        <g mask="url(#leaf-only)">
          <motion.g
            filter="url(#heat-blur)"
            animate={reduce ? { opacity: 1 } : { opacity: [0.78, 1, 0.78] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
          >
            <ellipse cx="277" cy="100" rx="27" ry="25" fill="url(#cam-heat)" />
            <ellipse cx="263" cy="122" rx="17" ry="15" fill="url(#cam-heat)" />
            <ellipse cx="290" cy="79" rx="16" ry="14" fill="url(#cam-heat)" />
            <ellipse cx="256" cy="82" rx="12" ry="11" fill="url(#cam-heat)" fillOpacity="0.6" />
          </motion.g>
        </g>

        {/* colour scale */}
        <rect x="228" y="181" width="96" height="6" rx="3" fill="url(#cam-scale)" />
        <text x="228" y="198" fill="#94a3b8" fontSize="9.5" fontFamily={MONO}>
          Low
        </text>
        <text x="324" y="198" textAnchor="end" fill="#94a3b8" fontSize="9.5" fontFamily={MONO}>
          High
        </text>
      </svg>
    </div>
  );
}
