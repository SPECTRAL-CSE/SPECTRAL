import type { Metadata } from "next";
import { getDataProvider } from "@/lib/data";
import { NewsFilterClient } from "@/components/news/news-filter-client";
import { NewsHeroVisual } from "@/components/news/news-hero-visual";
import { NEWS_CATEGORY_LABELS, type NewsCategory } from "@/types";

export const metadata: Metadata = {
  title: "News & Announcements",
  description:
    "Latest news, publications, workshops, conferences, and announcements from SPECTRAL.",
};

export default async function NewsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const allNews = (await getDataProvider().news.getAll()).filter(
    (n) => n.published && !n.isPlaceholder
  );

  const categories: Array<{ value: string; label: string }> = [
    { value: "all", label: "All News" },
    ...(Object.entries(NEWS_CATEGORY_LABELS) as [NewsCategory, string][]).map(
      ([value, label]) => ({ value, label })
    ),
  ];

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="border-b border-slate-200 bg-gradient-to-b from-slate-50/80 to-white py-12 dark:border-slate-800 dark:from-slate-900/40 dark:to-slate-950 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-sky-700 dark:text-sky-400">
                SPECTRAL · Updates
              </p>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl dark:text-slate-100">
                News &amp; Announcements
              </h1>
              <p className="mt-4 max-w-2xl text-base font-medium leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                Discover the Latest Research, Achievements, Events, and Developments at SPECTRAL.
              </p>
            </div>
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-lg border border-slate-800 bg-[#060d1a] shadow-lg">
                <div className="aspect-[16/10] w-full">
                  <NewsHeroVisual />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured News, Search, Filters & List */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <NewsFilterClient
          items={allNews}
          categories={categories}
          initialCategory={category || "all"}
        />
      </section>
    </div>
  );
}
