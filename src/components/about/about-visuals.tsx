"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  Cpu,
  Database,
  Eye,
  Layers,
  Microscope,
} from "lucide-react";

const METHODOLOGY_STAGES = [
  {
    step: "01",
    title: "SPECTRAL Data Acquisition",
    desc: "Capturing calibrated reflectance across visible and NIR wavelengths.",
    Icon: Microscope,
  },
  {
    step: "02",
    title: "Preprocessing & Modeling",
    desc: "Noise reduction, normalization, and radiometric calibration.",
    Icon: Activity,
  },
  {
    step: "03",
    title: "Feature Selection",
    desc: "Identifying informative SPECTRAL bands and spatial descriptors.",
    Icon: Layers,
  },
  {
    step: "04",
    title: "Deep Learning",
    desc: "Representation learning with CNNs, ViTs, and SPECTRAL architectures.",
    Icon: Cpu,
  },
  {
    step: "05",
    title: "Explainable AI",
    desc: "Grad-CAM and attribution mapping to physical wavelengths.",
    Icon: Eye,
  },
  {
    step: "06",
    title: "Scientific Validation",
    desc: "Reproducible benchmarking and transdisciplinary interpretation.",
    Icon: Database,
  },
];

export function MethodologyWorkflow() {
  const shouldReduce = useReducedMotion();

  return (
    <div className="relative mt-8">
      {/* Desktop animated connecting line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 right-0 top-9 hidden h-px bg-slate-200 lg:block dark:bg-slate-800"
      >
        {!shouldReduce && (
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: ["-100%", "200%"] }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            className="h-full w-1/3 bg-gradient-to-r from-transparent via-sky-500 to-transparent"
          />
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {METHODOLOGY_STAGES.map(({ step, title, desc, Icon }) => (
          <div
            key={step}
            className="group relative flex flex-col rounded-lg border border-slate-200/90 bg-white p-4 transition-colors duration-200 hover:border-sky-500/60 dark:border-slate-800 dark:bg-slate-900/70"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-sky-700 transition-colors duration-200 group-hover:border-sky-500/40 group-hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-800 dark:text-sky-400">
                <Icon className="h-4 w-4" />
              </span>
              <span className="font-mono text-xs font-bold text-slate-400 dark:text-slate-500">
                {step}
              </span>
            </div>
            <h3 className="mt-3 text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              {title}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

const DISCIPLINES = [
  { label: "Agricultural Sciences", x: 92, y: 46 },
  { label: "Environmental Monitoring", x: 328, y: 46 },
  { label: "Remote Sensing", x: 64, y: 120 },
  { label: "Spectroscopy", x: 356, y: 120 },
  { label: "Materials Characterization", x: 98, y: 194 },
  { label: "Scientific Computing", x: 322, y: 194 },
];

export function InterdisciplinaryNetwork() {
  const [activeIdx, setActiveIdx] = React.useState<number | null>(null);
  const shouldReduce = useReducedMotion();

  return (
    <div className="overflow-hidden rounded-lg bg-[#060d1a] p-4">
      <svg
        viewBox="0 0 420 240"
        className="h-auto w-full"
        role="img"
        aria-label="SPECTRAL interdisciplinary research network"
      >
        {/* Connecting edges from central SPECTRAL node (210, 120) */}
        {DISCIPLINES.map((d, idx) => {
          const isActive = activeIdx === idx;
          return (
            <g key={d.label}>
              <line
                x1="210"
                y1="120"
                x2={d.x}
                y2={d.y}
                stroke={isActive ? "#38bdf8" : "#1e293b"}
                strokeWidth={isActive ? "1.8" : "1.1"}
              />
              {!shouldReduce && (
                <circle r="2.2" fill="#38bdf8" opacity="0.85">
                  <animateMotion
                    dur={`${2.6 + idx * 0.3}s`}
                    repeatCount="indefinite"
                    path={`M 210 120 L ${d.x} ${d.y}`}
                  />
                </circle>
              )}
            </g>
          );
        })}

        {/* Central SPECTRAL Node */}
        <g>
          <circle cx="210" cy="120" r="34" fill="#0ea5e9" fillOpacity="0.16" stroke="#38bdf8" strokeWidth="1.5" />
          <circle cx="210" cy="120" r="24" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.2" />
          <text x="210" y="118" textAnchor="middle" className="fill-white font-mono text-[8px] font-bold">
            SPECTRAL
          </text>
          <text x="210" y="129" textAnchor="middle" className="fill-sky-300 font-mono text-[7px] font-bold">
            CSE · PUST
          </text>
        </g>

        {/* Discipline Nodes */}
        {DISCIPLINES.map((d, idx) => {
          const isActive = activeIdx === idx;
          return (
            <g
              key={d.label}
              onMouseEnter={() => setActiveIdx(idx)}
              onMouseLeave={() => setActiveIdx(null)}
              className="cursor-pointer"
            >
              <rect
                x={d.x - 58}
                y={d.y - 13}
                width="116"
                height="26"
                rx="5"
                fill={isActive ? "#0f172a" : "#0b1526"}
                stroke={isActive ? "#38bdf8" : "#1e293b"}
                strokeWidth="1.2"
              />
              <text
                x={d.x}
                y={d.y + 3}
                textAnchor="middle"
                className="fill-slate-200 font-mono text-[7.5px] font-bold"
              >
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
