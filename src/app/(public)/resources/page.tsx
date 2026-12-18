import type { Metadata } from "next";
import { getDataProvider } from "@/lib/data";
import { ResourcesHeroVisual } from "@/components/resources/resources-hero-visual";
import { ResourcesFilterClient } from "@/components/resources/resources-filter-client";
import { RESOURCE_CATEGORY_LABELS, type ResourceCategory } from "@/types";

export const metadata: Metadata = {
  title: "Resources",
  description:
    "Datasets, source code, pretrained models, research tools, and educational materials from SPECTRAL.",
};

export default async function ResourcesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const resources = await getDataProvider().resources.getAll();

  const categories: Array<{ value: string; label: string }> = [
    { value: "all", label: "All Resources" },
    ...(
      Object.entries(RESOURCE_CATEGORY_LABELS) as [ResourceCategory, string][]
    ).map(([value, label]) => ({ value, label })),
  ];

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="border-b border-slate-200 bg-gradient-to-b from-slate-50/80 to-white py-12 dark:border-slate-800 dark:from-slate-900/40 dark:to-slate-950 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-sky-700 dark:text-sky-400">
                SPECTRAL · Open Science
              </p>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl dark:text-slate-100">
                Research Resources &amp; Materials
              </h1>
              <p className="mt-4 max-w-2xl text-base font-medium leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                Open-source tools, datasets, pretrained models, documentation, and benchmark resources supporting reproducible research.
              </p>
            </div>
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-lg border border-slate-800 bg-[#060d1a] shadow-lg">
                <div className="aspect-[16/10] w-full">
                  <ResourcesHeroVisual />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Search, Category Filters & Resource Cards */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <ResourcesFilterClient
          resources={resources}
          categories={categories}
          initialCategory={category || "all"}
        />
      </section>
    </div>
  );
}
