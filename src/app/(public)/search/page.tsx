import type { Metadata } from "next";
import { Suspense } from "react";
import { getDataProvider } from "@/lib/data";
import { SearchClient } from "@/components/search/search-client";

export const metadata: Metadata = {
  title: "Search",
  description:
    "Search across people, publications, research areas, projects, resources, and news at SPECTRAL.",
};

export default async function SearchPage() {
  const db = getDataProvider();
  const [people, publications, projects, research, resources, news] =
    await Promise.all([
      db.people.getAll(),
      db.publications.getAll(),
      db.projects.getAll(),
      db.research.getAll(),
      db.resources.getAll(),
      db.news.getAll(),
    ]);

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 text-sm text-slate-500">
          Loading search...
        </div>
      }
    >
      <SearchClient
        people={people}
        publications={publications}
        projects={projects}
        research={research}
        resources={resources}
        news={news}
      />
    </Suspense>
  );
}
