"use client";

import * as React from "react";
import Image from "next/image";
import { ArrowRight, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { AnimatedCounter } from "@/components/ui/motion";
import { FilterTabs } from "@/components/ui/filter-tabs";

export interface EquipmentItem {
  id: string;
  name: string;
  category:
    | "Hyperspectral Imaging Systems"
    | "Multispectral Imaging Systems"
    | "Spectroscopic Instruments"
    | "Measurement Instruments"
    | "Computational Infrastructure";
  imageUrl: string;
  description: string;
  applications: string[];
  details: string;
}

export function FacilitiesClient({
  equipment,
}: {
  equipment: EquipmentItem[];
}) {
  const [activeCategory, setActiveCategory] = React.useState("all");
  const [selected, setSelected] = React.useState<EquipmentItem | null>(null);
  const shouldReduce = useReducedMotion();

  const stats = React.useMemo(() => {
    const imaging = equipment.filter(
      (e) =>
        e.category === "Hyperspectral Imaging Systems" ||
        e.category === "Multispectral Imaging Systems"
    ).length;
    const spectroscopic = equipment.filter(
      (e) =>
        e.category === "Spectroscopic Instruments" ||
        e.category === "Measurement Instruments"
    ).length;
    const compute = equipment.filter(
      (e) => e.category === "Computational Infrastructure"
    ).length;
    return {
      total: equipment.length,
      imaging,
      spectroscopic,
      compute,
    };
  }, [equipment]);

  const categories = [
    { value: "all", label: "All Equipment" },
    { value: "Hyperspectral Imaging Systems", label: "Hyperspectral Imaging" },
    { value: "Multispectral Imaging Systems", label: "Multispectral Imaging" },
    { value: "Spectroscopic Instruments", label: "Spectroscopic" },
    { value: "Measurement Instruments", label: "Measurement" },
    { value: "Computational Infrastructure", label: "Computational" },
  ];

  const filtered =
    activeCategory === "all"
      ? equipment
      : equipment.filter((e) => e.category === activeCategory);

  return (
    <>
      {/* Animated Equipment Statistics Bar */}
      <div className="mb-8 grid grid-cols-2 divide-x divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white sm:grid-cols-4 sm:divide-y-0 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900/70">
        {[
          { label: "Total Equipment", value: stats.total, accent: "text-slate-900 dark:text-slate-100" },
          { label: "Imaging Systems", value: stats.imaging, accent: "text-sky-700 dark:text-sky-400" },
          { label: "Spectroscopic & Sensing", value: stats.spectroscopic, accent: "text-emerald-700 dark:text-emerald-400" },
          { label: "Computational Resources", value: stats.compute, accent: "text-violet-700 dark:text-violet-400" },
        ].map((stat) => (
          <div key={stat.label} className="px-4 py-5 text-center">
            <p className={`text-3xl font-bold ${stat.accent}`}>
              <AnimatedCounter value={stat.value} />
            </p>
            <p className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      {/* Category Filters */}
      <div className="border-b border-slate-200 pb-6 dark:border-slate-800">
        <FilterTabs
          layoutId="facilities-category-tabs"
          activeValue={activeCategory}
          onChange={setActiveCategory}
          items={categories}
        />
      </div>

      {/* Equipment Grid */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={activeCategory}
          initial={shouldReduce ? { opacity: 1 } : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={shouldReduce ? { opacity: 0 } : { opacity: 0, y: -4 }}
          transition={{ duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
          className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelected(item)}
              className="group flex flex-col justify-between overflow-hidden rounded-lg border border-slate-200/90 bg-white text-left transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-sky-500/50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 dark:border-slate-800 dark:bg-slate-900/70"
            >
              <div className="w-full">
                <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-slate-200/80 bg-slate-100 dark:border-slate-800 dark:bg-slate-900">
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    unoptimized
                    className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-5">
                  <Badge variant="outline">{item.category}</Badge>
                  <h2 className="mt-3 text-lg font-semibold tracking-tight text-slate-900 transition-colors duration-200 group-hover:text-sky-700 dark:text-slate-100 dark:group-hover:text-sky-400">
                    {item.name}
                  </h2>
                  <p className="mt-2 text-justify text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.description}
                  </p>
                </div>
              </div>
              <div className="w-full border-t border-slate-100 px-5 py-3 dark:border-slate-800/80">
                <span className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 dark:text-sky-400">
                  View Details
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                </span>
              </div>
            </button>
          ))}
        </motion.div>
      </AnimatePresence>

      {/* Equipment Detail Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={shouldReduce ? { opacity: 1 } : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={shouldReduce ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-950"
              role="dialog"
              aria-modal="true"
              aria-label={selected.name}
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close details"
                className="absolute right-4 top-4 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-950/70 text-white hover:bg-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="relative aspect-[16/9] w-full bg-slate-100 dark:bg-slate-900">
                <Image
                  src={selected.imageUrl}
                  alt={selected.name}
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
              <div className="p-6">
                <Badge variant="sky">{selected.category}</Badge>
                <h3 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                  {selected.name}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {selected.details}
                </p>
                <div className="mt-5">
                  <p className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Research Applications
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selected.applications.map((app) => (
                      <Badge key={app} variant="outline">
                        {app}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
