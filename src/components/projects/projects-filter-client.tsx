"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { AnimatedCounter } from "@/components/ui/motion";
import { FilterTabs, type FilterTabItem } from "@/components/ui/filter-tabs";
import { PROJECT_STATUS_LABELS, type Project } from "@/types";

interface ProjectsFilterClientProps {
  projects: Project[];
  statuses: FilterTabItem[];
  initialStatus: string;
}

const STATUS_BADGE_STYLES: Record<string, string> = {
  ongoing:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
  completed:
    "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300",
  proposed:
    "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-800 dark:bg-violet-950/60 dark:text-violet-300",
  collaborative:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
};

export function ProjectsFilterClient({
  projects,
  statuses,
  initialStatus,
}: ProjectsFilterClientProps) {
  const [activeStatus, setActiveStatus] = React.useState(initialStatus);
  const [query, setQuery] = React.useState("");
  const shouldReduce = useReducedMotion();

  const stats = React.useMemo(() => {
    const ongoing = projects.filter((p) => p.status === "ongoing").length;
    const completed = projects.filter((p) => p.status === "completed").length;
    const domains = new Set(
      projects.map((p) => p.researchAreaTitle).filter(Boolean)
    ).size;
    return { total: projects.length, ongoing, completed, domains };
  }, [projects]);

  const handleSelect = (val: string) => {
    setActiveStatus(val);
    const nextUrl = val === "all" ? "/projects" : `/projects?status=${val}`;
    window.history.replaceState(null, "", nextUrl);
  };

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (activeStatus && activeStatus !== "all" && p.status !== activeStatus) {
        return false;
      }
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.researchAreaTitle?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [projects, activeStatus, query]);

  return (
    <>
      {/* Animated Project Statistics Bar */}
      <div className="mb-8 grid grid-cols-1 divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900/70">
        {[
          { label: "Total Projects", value: stats.total, accent: "text-slate-900 dark:text-slate-100" },
          { label: "Ongoing Projects", value: stats.ongoing, accent: "text-emerald-700 dark:text-emerald-400" },
          { label: "Completed Projects", value: stats.completed, accent: "text-blue-700 dark:text-blue-400" },
          { label: "Current Fund", value: "2.35 Crore", accent: "text-sky-700 dark:text-sky-400" },
        ].map((stat) => (
          <div key={stat.label} className="px-4 py-5 text-center">
            <p className={`text-3xl font-bold ${stat.accent}`}>
              {typeof stat.value === "number" ? (
                <AnimatedCounter value={stat.value} />
              ) : (
                stat.value
              )}
            </p>
            <p className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
        <FilterTabs
          layoutId="projects-status-tabs"
          activeValue={activeStatus}
          onChange={handleSelect}
          items={statuses}
        />
        <div className="w-full sm:w-72">
          <Input
            placeholder="Search projects or domains..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search projects"
          />
        </div>
      </div>

      <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
        Showing {filtered.length} of {projects.length} project
        {projects.length === 1 ? "" : "s"}
      </p>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={`${activeStatus}-${query}`}
          initial={shouldReduce ? { opacity: 1 } : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={shouldReduce ? { opacity: 0 } : { opacity: 0, y: -4 }}
          transition={{ duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
        >
          {filtered.length === 0 ? (
            <div className="mt-8 rounded-lg border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-slate-700">
              No projects found for this filter.
            </div>
          ) : filtered.length === 1 ? (
            (() => {
              const project = filtered[0];
              const imgSrc = project.imageUrl || "/images/inception.jpg";
              return (
                <Link
                  href="https://icsetep-pustcse-b9.github.io/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group mt-6 grid overflow-hidden rounded-xl border border-slate-200/90 bg-white transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-sky-500/50 hover:shadow-md md:grid-cols-12 dark:border-slate-800 dark:bg-slate-900/70"
                >
                  <div className="relative min-h-[260px] w-full overflow-hidden bg-slate-100 sm:min-h-[320px] md:col-span-5 dark:bg-slate-900">
                    <Image
                      src={imgSrc}
                      alt={project.title}
                      fill
                      unoptimized
                      className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-7">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                            STATUS_BADGE_STYLES[project.status] ||
                            "border-slate-200 bg-slate-50 text-slate-700"
                          }`}
                        >
                          {PROJECT_STATUS_LABELS[project.status]}
                        </span>
                        {project.researchAreaTitle && (
                          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            {project.researchAreaTitle}
                          </span>
                        )}
                      </div>
                      <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 transition-colors duration-200 group-hover:text-sky-700 dark:text-slate-100 dark:group-hover:text-sky-400">
                        {project.title}
                      </h2>
                      <p className="mt-3 text-justify text-base leading-relaxed text-slate-600 dark:text-slate-300">
                        {project.description}
                      </p>
                    </div>
                    <div className="mt-6 border-t border-slate-100 pt-4 dark:border-slate-800/80">
                      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 dark:text-sky-400">
                        View Details
                        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })()
          ) : (
            <div className="mt-6 flex flex-col gap-6">
              {filtered.map((project) => (
                <Link
                  key={project.id}
                  href="https://icsetep-pustcse-b9.github.io/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col justify-between overflow-hidden rounded-lg border border-slate-200/90 bg-white transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-sky-500/50 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/70"
                >
                  <div>
                    {project.imageUrl && (
                      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-slate-200/80 bg-slate-100 dark:border-slate-800 dark:bg-slate-900">
                        <Image
                          src={project.imageUrl}
                          alt={project.title}
                          fill
                          unoptimized
                          className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                        />
                      </div>
                    )}
                    <div className="p-6">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                            STATUS_BADGE_STYLES[project.status] ||
                            "border-slate-200 bg-slate-50 text-slate-700"
                          }`}
                        >
                          {PROJECT_STATUS_LABELS[project.status]}
                        </span>
                        {project.researchAreaTitle && (
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            {project.researchAreaTitle}
                          </span>
                        )}
                      </div>
                      <h2 className="mt-4 text-lg font-semibold tracking-tight text-slate-900 transition-colors duration-200 group-hover:text-sky-700 dark:text-slate-100 dark:group-hover:text-sky-400">
                        {project.title}
                      </h2>
                      <p className="mt-2 text-justify text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                        {project.description}
                      </p>
                    </div>
                  </div>
                  <div className="border-t border-slate-100 px-6 py-3.5 dark:border-slate-800/80">
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 dark:text-sky-400">
                      View Details
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </>
  );
}
