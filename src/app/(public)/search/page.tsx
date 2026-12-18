import type { Metadata } from "next";
import Link from "next/link";
import { getDataProvider } from "@/lib/data";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Search",
  description:
    "Search across people, publications, research areas, projects, resources, and news at SPECTRAL.",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = (q || "").trim().toLowerCase();

  const db = getDataProvider();
  const [people, publications, projects, research, resources, news] =
    query
      ? await Promise.all([
          db.people.getAll(),
          db.publications.getAll(),
          db.projects.getAll(),
          db.research.getAll(),
          db.resources.getAll(),
          db.news.getAll(),
        ])
      : [[], [], [], [], [], []];

  const matchedPeople = people.filter(
    (p) =>
      p.visible &&
      (p.fullName.toLowerCase().includes(query) ||
        p.designation.toLowerCase().includes(query) ||
        p.researchInterests.some((r) => r.toLowerCase().includes(query)))
  );
  const matchedPubs = publications.filter(
    (p) =>
      p.title.toLowerCase().includes(query) ||
      p.venue.toLowerCase().includes(query) ||
      p.authors.some((a) => a.name.toLowerCase().includes(query))
  );
  const matchedProjects = projects.filter(
    (p) =>
      p.title.toLowerCase().includes(query) ||
      p.description.toLowerCase().includes(query)
  );
  const matchedResearch = research.filter(
    (r) =>
      r.title.toLowerCase().includes(query) ||
      r.shortDescription.toLowerCase().includes(query)
  );
  const matchedResources = resources.filter(
    (r) =>
      r.title.toLowerCase().includes(query) ||
      r.description.toLowerCase().includes(query)
  );
  const matchedNews = news.filter(
    (n) =>
      n.published &&
      (n.title.toLowerCase().includes(query) ||
        n.excerpt.toLowerCase().includes(query))
  );

  const totalResults =
    matchedPeople.length +
    matchedPubs.length +
    matchedProjects.length +
    matchedResearch.length +
    matchedResources.length +
    matchedNews.length;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
        Search
      </h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        Search across people, publications, research areas, projects, resources, and news.
      </p>

      <form action="/search" method="GET" className="mt-6 flex gap-2">
        <Input
          name="q"
          defaultValue={q || ""}
          placeholder="Enter keywords (e.g., hyperspectral, explainable AI)..."
          aria-label="Search query"
        />
        <Button type="submit">Search</Button>
      </form>

      {query && (
        <div className="mt-8 space-y-8">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Found {totalResults} result{totalResults === 1 ? "" : "s"} for &ldquo;{q}&rdquo;.
          </p>

          {totalResults === 0 && (
            <div className="rounded-lg border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">
              No matching records found. Try a different keyword.
            </div>
          )}

          {matchedResearch.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Research Areas ({matchedResearch.length})
              </h2>
              <ul className="mt-3 space-y-2">
                {matchedResearch.map((r) => (
                  <li key={r.id}>
                    <Link
                      href={`/research/${r.slug}`}
                      className="text-sm font-medium text-sky-700 hover:underline dark:text-sky-400"
                    >
                      {r.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {matchedPeople.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                People ({matchedPeople.length})
              </h2>
              <ul className="mt-3 space-y-2">
                {matchedPeople.map((p) => (
                  <li key={p.id}>
                    <Link
                      href={`/people/${p.slug}`}
                      className="text-sm font-medium text-sky-700 hover:underline dark:text-sky-400"
                    >
                      {p.fullName} — {p.designation}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {matchedPubs.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Publications ({matchedPubs.length})
              </h2>
              <ul className="mt-3 space-y-2">
                {matchedPubs.map((p) => (
                  <li key={p.id}>
                    <Link
                      href={`/publications/${p.slug}`}
                      className="text-sm font-medium text-sky-700 hover:underline dark:text-sky-400"
                    >
                      {p.title} ({p.year})
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {matchedProjects.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Projects ({matchedProjects.length})
              </h2>
              <ul className="mt-3 space-y-2">
                {matchedProjects.map((p) => (
                  <li key={p.id}>
                    <Link
                      href={`/projects/${p.slug}`}
                      className="text-sm font-medium text-sky-700 hover:underline dark:text-sky-400"
                    >
                      {p.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {matchedResources.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Resources ({matchedResources.length})
              </h2>
              <ul className="mt-3 space-y-2">
                {matchedResources.map((r) => (
                  <li key={r.id}>
                    <Link
                      href="/resources"
                      className="text-sm font-medium text-sky-700 hover:underline dark:text-sky-400"
                    >
                      {r.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {matchedNews.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                News ({matchedNews.length})
              </h2>
              <ul className="mt-3 space-y-2">
                {matchedNews.map((n) => (
                  <li key={n.id}>
                    <Link
                      href={`/news/${n.slug}`}
                      className="text-sm font-medium text-sky-700 hover:underline dark:text-sky-400"
                    >
                      {n.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
