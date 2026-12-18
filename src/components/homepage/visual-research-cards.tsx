"use client";

import * as React from "react";
import Link from "next/link";
import { RgbToHsiVisual } from "@/components/homepage/rgb-to-hsi-visual";
import { XaiLeafVisual } from "@/components/homepage/xai-leaf-visual";
import { UavAgriVisual } from "@/components/homepage/uav-agri-visual";

const ITEMS = [
  {
    href: "/research/hyperspectral-imaging",
    tag: "01 · SPECTRAL RECONSTRUCTION",
    title: "RGB to HSI Reconstruction",
    desc: "Deep SPECTRAL reconstruction from standard RGB imagery.",
    Visual: RgbToHsiVisual,
  },
  {
    href: "/research/explainable-ai",
    tag: "02 · EXPLAINABLE AI",
    title: "Explainable SPECTRAL AI",
    desc: "Interpretable saliency and wavelength attribution.",
    Visual: XaiLeafVisual,
  },
  {
    href: "/research/agricultural-and-environmental-applications",
    tag: "03 · REMOTE SENSING",
    title: "Precision Agriculture",
    desc: "UAV & SPECTRAL sensing for crop health monitoring.",
    Visual: UavAgriVisual,
  },
];

export function VisualResearchCards() {
  return (
    <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {ITEMS.map(({ href, tag, title, desc, Visual }) => (
        <Link key={href} href={href} className="group block [perspective:900px]">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-slate-200/90 bg-slate-950 transition-all duration-300 ease-out group-hover:border-sky-500/60 group-hover:[transform:rotateX(2deg)_rotateY(-2deg)] dark:border-slate-800">
            <Visual />
          </div>
          <p className="mt-3.5 font-mono text-[11px] font-medium tracking-wider text-sky-700 dark:text-sky-400">
            {tag}
          </p>
          <h3 className="mt-1 text-base font-semibold tracking-tight text-slate-900 transition-colors duration-200 group-hover:text-sky-700 dark:text-slate-100 dark:group-hover:text-sky-400">
            {title}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {desc}
          </p>
        </Link>
      ))}
    </div>
  );
}
