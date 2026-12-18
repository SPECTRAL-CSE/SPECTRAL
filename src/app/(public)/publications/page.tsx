import type { Metadata } from "next";
import Link from "next/link";
import { getDataProvider } from "@/lib/data";
import { FadeIn } from "@/components/ui/motion";
import { PublicationListClient } from "@/components/publications/publication-list-client";
import { PublicationHeroVisual } from "@/components/publications/publication-hero-visual";

export const metadata: Metadata = {
  title: "Publications",
  description:
    "Peer-reviewed journal articles, conference papers, preprints, and book chapters from SPECTRAL.",
};

export default async function PublicationsPage() {
  const db = getDataProvider();
  const [publications, researchAreas] = await Promise.all([
    db.publications.getAll(),
    db.research.getAll(),
  ]);

  // Group publications by year for the chronological timeline
  const years = Array.from(new Set(publications.map((p) => p.year))).sort(
    (a, b) => b - a
  );

  return (
    <div>
      {/* 1. Immersive Hero Section */}
      <section className="border-b border-slate-200 bg-gradient-to-b from-slate-50/80 to-white py-12 dark:border-slate-800 dark:from-slate-900/40 dark:to-slate-950 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-sky-700 dark:text-sky-400">
                SPECTRAL · Research Repository
              </p>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl dark:text-slate-100">
                Research Publications
              </h1>
              <p className="mt-4 max-w-2xl text-base font-medium leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                Advancing Scientific Knowledge through Intelligent Imaging, Spectroscopy, and Explainable Artificial Intelligence.
              </p>
            </div>
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-lg border border-slate-800 bg-[#060d1a] shadow-lg">
                <div className="aspect-[16/10] w-full">
                  <PublicationHeroVisual />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Statistics, Filtering & Publication Cards */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <PublicationListClient
          publications={publications}
          researchAreas={researchAreas}
        />
      </section>

      {/* 3. Chronological Publication Timeline */}
      {years.length > 0 && (
        <section className="border-t border-slate-200 bg-slate-50/70 py-14 dark:border-slate-800 dark:bg-slate-900/30">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <FadeIn>
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                Chronology
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                Publication Timeline
              </h2>
              <div className="mt-8 space-y-6 border-l-2 border-sky-600/40 pl-6">
                {years.map((yr) => {
                  const items = publications.filter((p) => p.year === yr);
                  return (
                    <div key={yr} className="relative">
                      <span className="absolute -left-[31px] top-1 h-3 w-3 rounded-full border-2 border-white bg-sky-600 dark:border-slate-950 dark:bg-sky-400" />
                      <h3 className="font-mono text-sm font-bold text-sky-700 dark:text-sky-400">
                        {yr} ({items.length})
                      </h3>
                      <ul className="mt-2 space-y-1.5">
                        {items.map((p) => (
                          <li key={p.id} className="text-sm text-slate-700 dark:text-slate-300">
                            <Link
                              href={`/publications/${p.slug}`}
                              className="font-medium hover:text-sky-700 hover:underline dark:hover:text-sky-400"
                            >
                              {p.title}
                            </Link>{" "}
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              — {p.venue}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </FadeIn>
          </div>
        </section>
      )}
    </div>
  );
}
