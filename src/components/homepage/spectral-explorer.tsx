"use client";

import * as React from "react";
import { SlidersHorizontal } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { FilterTabs } from "@/components/ui/filter-tabs";

interface SpectralBand {
  id: string;
  name: string;
  range: string;
  xStart: number;
  xEnd: number;
  color: string;
  description: string;
}

const BANDS: SpectralBand[] = [
  {
    id: "visible",
    name: "Visible (RGB)",
    range: "400 – 700 nm",
    xStart: 40,
    xEnd: 180,
    color: "#0284c7",
    description:
      "Captures surface color and chlorophyll absorption in the blue (450 nm) and red (670 nm) regions.",
  },
  {
    id: "red-edge",
    name: "Red Edge",
    range: "700 – 750 nm",
    xStart: 180,
    xEnd: 230,
    color: "#06b6d4",
    description:
      "Sharp reflectance transition highly sensitive to plant chlorophyll concentration and early crop stress.",
  },
  {
    id: "nir",
    name: "Near-Infrared (NIR)",
    range: "750 – 1300 nm",
    xStart: 230,
    xEnd: 380,
    color: "#8b5cf6",
    description:
      "Driven by internal leaf cellular structure; reveals physiological health invisible to standard RGB cameras.",
  },
  {
    id: "swir",
    name: "Short-Wave IR (SWIR)",
    range: "1300 – 2500 nm",
    xStart: 380,
    xEnd: 560,
    color: "#d946ef",
    description:
      "Sensitive to water content, biochemical composition, and moisture absorption bands.",
  },
];

export function SpectralExplorer() {
  const [activeBandId, setActiveBandId] = React.useState<string>("red-edge");
  const [sliderPos, setSliderPos] = React.useState<number>(52);
  const shouldReduce = useReducedMotion();

  const activeBand =
    BANDS.find((b) => b.id === activeBandId) || BANDS[0];

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Left: Interactive SPECTRAL Signature Graph */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <Badge variant="sky">Illustrative Simulation</Badge>
            <h3 className="mt-2 text-lg font-semibold text-slate-900 dark:text-slate-100">
              Interactive SPECTRAL Signature
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
            400 nm – 2500 nm
          </span>
        </div>

        {/* Band selector tabs */}
        <FilterTabs
          className="mt-4"
          layoutId="spectral-band-tabs"
          activeValue={activeBandId}
          onChange={setActiveBandId}
          items={BANDS.map((b) => ({ value: b.id, label: b.name }))}
        />

        {/* SVG SPECTRAL Curve */}
        <div className="mt-5 overflow-hidden rounded-lg border border-slate-100 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-950/60">
          <svg
            viewBox="0 0 600 220"
            className="h-52 w-full"
            role="img"
            aria-label="Simulated vegetation SPECTRAL reflectance curve"
          >
            {/* Grid lines */}
            {[40, 85, 130, 175].map((y) => (
              <line
                key={y}
                x1="40"
                y1={y}
                x2="560"
                y2={y}
                stroke="currentColor"
                className="text-slate-200 dark:text-slate-800"
                strokeDasharray="3 3"
              />
            ))}

            {/* Highlighted active wavelength band */}
            <rect
              x={activeBand.xStart}
              y="20"
              width={activeBand.xEnd - activeBand.xStart}
              height="165"
              fill={activeBand.color}
              opacity="0.14"
              rx="4"
              className="transition-all duration-200 ease-out"
            />

            {/* Axes */}
            <line
              x1="40"
              y1="185"
              x2="565"
              y2="185"
              stroke="currentColor"
              className="text-slate-400 dark:text-slate-600"
            />
            <line
              x1="40"
              y1="20"
              x2="40"
              y2="185"
              stroke="currentColor"
              className="text-slate-400 dark:text-slate-600"
            />

            {/* Healthy Vegetation Reflectance Curve (illustrative) */}
            <path
              d="M 40 168 C 75 166, 100 140, 125 142 C 150 144, 165 168, 180 165 C 200 145, 215 65, 240 52 C 280 42, 330 48, 375 58 C 405 95, 420 135, 445 105 C 470 78, 505 125, 560 140"
              fill="none"
              stroke={activeBand.color}
              strokeWidth="3"
              strokeLinecap="round"
              className="transition-colors duration-200"
            />

            {/* Axis Labels */}
            <text
              x="300"
              y="208"
              textAnchor="middle"
              className="fill-slate-500 text-[11px]"
            >
              Wavelength (nm)
            </text>
            <text
              x="16"
              y="105"
              textAnchor="middle"
              transform="rotate(-90 16 105)"
              className="fill-slate-500 text-[11px]"
            >
              Reflectance (%)
            </text>
          </svg>
        </div>

        <div className="mt-4 min-h-[76px] rounded-md border border-slate-100 bg-slate-50 p-3.5 text-sm dark:border-slate-800 dark:bg-slate-800/50">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeBand.id}
              initial={shouldReduce ? { opacity: 1 } : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduce ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                {activeBand.name} ({activeBand.range})
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {activeBand.description}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Right: RGB vs Hyperspectral Comparison Slider */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            RGB vs. Hyperspectral
          </h3>
          <SlidersHorizontal className="h-4 w-4 text-sky-600" />
        </div>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Drag the slider to compare standard RGB imaging against simulated SPECTRAL false-color analysis.
        </p>

        <div className="relative mt-5 h-60 w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-900 dark:border-slate-700">
          {/* Base Layer: Simulated Hyperspectral False-Color Map */}
          <div className="absolute inset-0 bg-[#1e1b4b] p-4">
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-35"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(148,163,184,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.2) 1px, transparent 1px)",
                backgroundSize: "24px 24px",
              }}
            />
            <span className="relative rounded bg-slate-950/80 px-2 py-0.5 text-[10px] font-medium text-amber-200">
              Hyperspectral (NIR / SWIR)
            </span>
          </div>

          {/* Clipped Layer: Standard RGB */}
          <div
            style={{ width: `${sliderPos}%` }}
            className="absolute inset-y-0 left-0 overflow-hidden border-r-2 border-white bg-[#14532d] p-4"
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-25"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(255,255,255,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.18) 1px, transparent 1px)",
                backgroundSize: "24px 24px",
              }}
            />
            <span className="relative whitespace-nowrap rounded bg-slate-950/80 px-2 py-0.5 text-[10px] font-medium text-white">
              Standard RGB
            </span>
          </div>
        </div>

        <div className="mt-4">
          <input
            type="range"
            min={5}
            max={95}
            value={sliderPos}
            onChange={(e) => setSliderPos(Number(e.target.value))}
            aria-label="RGB vs Hyperspectral comparison slider"
            className="w-full accent-sky-600"
          />
        </div>
      </div>
    </div>
  );
}
