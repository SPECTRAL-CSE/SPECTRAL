import type { Metadata } from "next";

export const revalidate = 10;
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
      <section className="bg-white py-12 dark:border-slate-800 dark:bg-slate-950 lg:py-16">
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
    </div>
  );
}
