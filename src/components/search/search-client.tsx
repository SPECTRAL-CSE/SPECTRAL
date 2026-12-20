"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type {
  Person,
  Publication,
  Project,
  ResearchArea,
  ResourceItem,
  NewsItem,
} from "@/types";

interface SearchClientProps {
  people: Person[];
  publications: Publication[];
  projects: Project[];
  research: ResearchArea[];
  resources: ResourceItem[];
  news: NewsItem[];
}

export function SearchClient({
  people,
  publications,
  projects,
  research,
  resources,
  news,
}: SearchClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const qParam = searchParams.get("q") || "";
  const [inputValue, setInputValue] = React.useState(qParam);

  React.useEffect(() => {
    setInputValue(qParam);
  }, [qParam]);

  const query = qParam.trim().toLowerCase();

  const matchedPeople = query
    ? people.filter(
        (p) =>
          p.visible &&
          (p.fullName.toLowerCase().includes(query) ||
            p.designation.toLowerCase().includes(query) ||
            p.researchInterests.some((r) => r.toLowerCase().includes(query)))
      )
    : [];

  const matchedPubs = query
    ? publications.filter(
        (p) =>
          p.title.toLowerCase().includes(query) ||
          p.venue.toLowerCase().includes(query) ||
          p.authors.some((a) => a.name.toLowerCase().includes(query))
      )
    : [];

  const matchedProjects = query
    ? projects.filter(
        (p) =>
          p.title.toLowerCase().includes(query) ||
          (p.summary ?? "").toLowerCase().includes(query)
      )
    : [];

  const matchedResearch = query
    ? research.filter(
        (r) =>
          r.title.toLowerCase().includes(query) ||
          (r.shortDescription ?? "").toLowerCase().includes(query)
      )
    : [];

  const matchedResources = query
    ? resources.filter(
        (r) =>
          r.title.toLowerCase().includes(query) ||
          (r.description ?? "").toLowerCase().includes(query)
      )
    : [];

  const matchedNews = query
    ? news.filter(
        (n) =>
          n.published &&
          (n.title.toLowerCase().includes(query) ||
            (n.summary ?? "").toLowerCase().includes(query))
      )
    : [];

  const total =
    matchedPeople.length +
    matchedPubs.length +
    matchedProjects.length +
    matchedResearch.length +
    matchedResources.length +
    matchedNews.length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
        Search SPECTRAL
      </h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        Search across people, publications, research areas, projects, resources,
        and news.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 flex gap-3">
        <Input
          type="search"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Search keywords, authors, methods, datasets..."
          className="h-11"
        />
        <Button type="submit" size="lg">
          Search
        </Button>
      </form>

      {query && (
        <p className="mt-6 text-sm text-slate-600 dark:text-slate-400">
          Found <strong className="text-slate-900 dark:text-white">{total}</strong>{" "}
          {total === 1 ? "result" : "results"} for &ldquo;{qParam}&rdquo;.
        </p>
      )}

      {query && total === 0 && (
        <div className="mt-8 rounded-lg border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
          No matching records found. Try another keyword.
        </div>
      )}

      <div className="mt-8 space-y-8">
        {matchedPubs.length > 0 && (
          <section>
            <h2 className="text-sm font-semibold tracking-wider text-sky-700 uppercase dark:text-sky-400">
              Publications ({matchedPubs.length})
            </h2>
            <ul className="mt-3 space-y-2">
              {matchedPubs.map((pub) => (
                <li
                  key={pub.id}
                  className="rounded-md border border-slate-200 p-3 dark:border-slate-800"
                >
                  <Link
                    href={`/publications/${pub.slug}`}
                    className="font-medium text-slate-900 hover:text-sky-700 dark:text-slate-100 dark:hover:text-sky-400"
                  >
                    {pub.title}
                  </Link>
                  <p className="text-xs text-slate-500">
                    {pub.venue} ({pub.year})
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {matchedPeople.length > 0 && (
          <section>
            <h2 className="text-sm font-semibold tracking-wider text-sky-700 uppercase dark:text-sky-400">
              People ({matchedPeople.length})
            </h2>
            <ul className="mt-3 space-y-2">
              {matchedPeople.map((person) => (
                <li
                  key={person.id}
                  className="rounded-md border border-slate-200 p-3 dark:border-slate-800"
                >
                  <Link
                    href={`/people/${person.slug}`}
                    className="font-medium text-slate-900 hover:text-sky-700 dark:text-slate-100 dark:hover:text-sky-400"
                  >
                    {person.fullName}
                  </Link>
                  <p className="text-xs text-slate-500">{person.designation}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {matchedProjects.length > 0 && (
          <section>
            <h2 className="text-sm font-semibold tracking-wider text-sky-700 uppercase dark:text-sky-400">
              Projects ({matchedProjects.length})
            </h2>
            <ul className="mt-3 space-y-2">
              {matchedProjects.map((proj) => (
                <li
                  key={proj.id}
                  className="rounded-md border border-slate-200 p-3 dark:border-slate-800"
                >
                  <Link
                    href={`/projects/${proj.slug}`}
                    className="font-medium text-slate-900 hover:text-sky-700 dark:text-slate-100 dark:hover:text-sky-400"
                  >
                    {proj.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {matchedResearch.length > 0 && (
          <section>
            <h2 className="text-sm font-semibold tracking-wider text-sky-700 uppercase dark:text-sky-400">
              Research Areas ({matchedResearch.length})
            </h2>
            <ul className="mt-3 space-y-2">
              {matchedResearch.map((area) => (
                <li
                  key={area.id}
                  className="rounded-md border border-slate-200 p-3 dark:border-slate-800"
                >
                  <Link
                    href="/research"
                    className="font-medium text-slate-900 hover:text-sky-700 dark:text-slate-100 dark:hover:text-sky-400"
                  >
                    {area.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {matchedResources.length > 0 && (
          <section>
            <h2 className="text-sm font-semibold tracking-wider text-sky-700 uppercase dark:text-sky-400">
              Resources ({matchedResources.length})
            </h2>
            <ul className="mt-3 space-y-2">
              {matchedResources.map((res) => (
                <li
                  key={res.id}
                  className="rounded-md border border-slate-200 p-3 dark:border-slate-800"
                >
                  <Link
                    href="/resources"
                    className="font-medium text-slate-900 hover:text-sky-700 dark:text-slate-100 dark:hover:text-sky-400"
                  >
                    {res.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {matchedNews.length > 0 && (
          <section>
            <h2 className="text-sm font-semibold tracking-wider text-sky-700 uppercase dark:text-sky-400">
              News ({matchedNews.length})
            </h2>
            <ul className="mt-3 space-y-2">
              {matchedNews.map((item) => (
                <li
                  key={item.id}
                  className="rounded-md border border-slate-200 p-3 dark:border-slate-800"
                >
                  <Link
                    href={`/news/${item.slug}`}
                    className="font-medium text-slate-900 hover:text-sky-700 dark:text-slate-100 dark:hover:text-sky-400"
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
