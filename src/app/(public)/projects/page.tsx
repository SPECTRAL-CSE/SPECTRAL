import type { Metadata } from "next";
import { getDataProvider } from "@/lib/data";
import { ProjectsFilterClient } from "@/components/projects/projects-filter-client";
import { ProjectHeroVisual } from "@/components/projects/project-hero-visual";
import { PROJECT_STATUS_LABELS, type ProjectStatus } from "@/types";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Ongoing, completed, proposed, and collaborative research projects at SPECTRAL.",
};

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const projects = await getDataProvider().projects.getAll();

  const statuses: Array<{ value: string; label: string }> = [
    { value: "all", label: "All Projects" },
    ...(Object.entries(PROJECT_STATUS_LABELS) as [ProjectStatus, string][]).map(
      ([value, label]) => ({ value, label })
    ),
  ];

  return (
    <div>
      {/* 1. Immersive Hero Section */}
      <section className="border-b border-slate-200 bg-gradient-to-b from-slate-50/80 to-white py-12 dark:border-slate-800 dark:from-slate-900/40 dark:to-slate-950 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-sky-700 dark:text-sky-400">
                SPECTRAL · Research Portfolio
              </p>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl dark:text-slate-100">
                Research Projects
              </h1>
              <p className="mt-4 max-w-2xl text-base font-medium leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                Transforming Scientific Challenges into Intelligent Research Solutions.
              </p>
            </div>
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-lg border border-slate-800 bg-[#060d1a] shadow-lg">
                <div className="aspect-[16/10] w-full">
                  <ProjectHeroVisual />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Statistics, Filters & Project Cards */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <ProjectsFilterClient
          projects={projects}
          statuses={statuses}
          initialStatus={status || "all"}
        />
      </section>
    </div>
  );
}
