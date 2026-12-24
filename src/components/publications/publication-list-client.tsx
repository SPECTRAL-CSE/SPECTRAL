"use client";

import * as React from "react";
import Link from "next/link";
import { Check, Copy, ExternalLink, FileText, ChevronDown, ChevronUp, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { AnimatedCounter } from "@/components/ui/motion";
import { FilterTabs } from "@/components/ui/filter-tabs";
import {
  PUBLICATION_TYPE_LABELS,
  type Publication,
  type ResearchArea,
} from "@/types";

function buildBibtex(pub: Publication): string {
  if (pub.bibtex && pub.bibtex.trim()) return pub.bibtex;
  const entryType =
    pub.type === "journal"
      ? "article"
      : pub.type === "conference"
        ? "inproceedings"
        : pub.type === "book_chapter"
          ? "incollection"
          : "misc";
  const key = `${pub.slug.replace(/-/g, "_")}_${pub.year}`;
  const authors = pub.authors.map((a) => a.name).join(" and ");
  const lines = [
    `@${entryType}{${key},`,
    `  title = {${pub.title}},`,
    `  author = {${authors}},`,
    `  year = {${pub.year}},`,
    pub.type === "journal"
      ? `  journal = {${pub.venue}},`
      : `  booktitle = {${pub.venue}},`,
  ];
  if (pub.volume) lines.push(`  volume = {${pub.volume}},`);
  if (pub.issue) lines.push(`  number = {${pub.issue}},`);
  if (pub.pages) lines.push(`  pages = {${pub.pages}},`);
  if (pub.doi) lines.push(`  doi = {${pub.doi}},`);
  lines.push("}");
  return lines.join("\n");
}

export function PublicationListClient({
  publications,
  researchAreas,
}: {
  publications: Publication[];
  researchAreas: ResearchArea[];
}) {
  const [query, setQuery] = React.useState("");
  const [quartileTab, setQuartileTab] = React.useState("all");
  const [yearFilter, setYearFilter] = React.useState("all");
  const [typeFilter, setTypeFilter] = React.useState("all");
  const [areaFilter, setAreaFilter] = React.useState("all");
  const [sortOrder, setSortOrder] = React.useState<"newest" | "oldest">("newest");
  const [page, setPage] = React.useState(1);
  const [expandedIds, setExpandedIds] = React.useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const pageSize = 8;

  const stats = React.useMemo(() => {
    const q1 = publications.filter((p) => p.quartile === "Q1").length;
    const q2 = publications.filter((p) => p.quartile === "Q2").length;
    const q3 = publications.filter((p) => p.quartile === "Q3").length;
    const q4 = publications.filter((p) => p.quartile === "Q4").length;
    const conf = publications.filter((p) => p.type === "conference").length;
    return { total: publications.length, q1, q2, q3, q4, conf };
  }, [publications]);

  const years = React.useMemo(() => {
    const set = new Set(publications.map((p) => p.year));
    return Array.from(set).sort((a, b) => b - a);
  }, [publications]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
      return publications
      .filter((pub) => {
        if (quartileTab === "journal" && pub.type !== "journal") return false;
        if (quartileTab === "conference" && pub.type !== "conference") return false;
        if (["Q1", "Q2", "Q3", "Q4"].includes(quartileTab) && pub.quartile !== quartileTab) return false;
        if (yearFilter !== "all" && pub.year !== Number(yearFilter)) return false;
        if (typeFilter !== "all" && pub.type !== typeFilter) return false;
        if (areaFilter !== "all" && pub.researchAreaId !== areaFilter) return false;
        if (!q) return true;
        const inTitle = pub.title.toLowerCase().includes(q);
        const inAuthors = pub.authors.some((a) =>
          a.name.toLowerCase().includes(q)
        );
        const inVenue = pub.venue.toLowerCase().includes(q);
        return inTitle || inAuthors || inVenue;
      })
      .sort((a, b) => {
        const da = a.publicationDate ?? `${a.year}-01-01`;
        const db = b.publicationDate ?? `${b.year}-01-01`;
        return sortOrder === "newest"
          ? db.localeCompare(da)
          : da.localeCompare(db);
      });
  }, [publications, query, quartileTab, yearFilter, typeFilter, areaFilter, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  React.useEffect(() => {
    setPage(1);
  }, [query, quartileTab, yearFilter, typeFilter, areaFilter, sortOrder]);

  const handleCopyBibtex = async (pub: Publication) => {
    const bib = buildBibtex(pub);
    await navigator.clipboard.writeText(bib);
    setCopiedId(pub.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const quartileStyles: Record<string, string> = {
    Q1: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
    Q2: "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300",
    Q3: "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
    Q4: "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-800 dark:bg-violet-950/60 dark:text-violet-300",
  };

  return (
    <div>
      {/* Animated Publication Statistics Bar (matching Homepage) */}
      <div className="mb-8 grid grid-cols-2 divide-x divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white sm:grid-cols-3 lg:grid-cols-6 lg:divide-y-0 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900/70">
        {[
          { label: "Total Publications", value: stats.total, accent: "text-slate-900 dark:text-slate-100" },
          { label: "Q1 Publications", value: stats.q1, accent: "text-emerald-700 dark:text-emerald-400" },
          { label: "Q2 Publications", value: stats.q2, accent: "text-blue-700 dark:text-blue-400" },
          { label: "Q3 Publications", value: stats.q3, accent: "text-amber-700 dark:text-amber-400" },
          { label: "Q4 Publications", value: stats.q4, accent: "text-violet-700 dark:text-violet-400" },
          { label: "Conference Papers", value: stats.conf, accent: "text-sky-700 dark:text-sky-400" },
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

      {/* Quartile & Category Tabs */}
      <FilterTabs
        className="mb-4"
        layoutId="publications-quartile-tabs"
        activeValue={quartileTab}
        onChange={setQuartileTab}
        items={[
          { value: "all", label: "All Publications" },
          { value: "Q1", label: "Q1" },
          { value: "Q2", label: "Q2" },
          { value: "Q3", label: "Q3" },
          { value: "Q4", label: "Q4" },
          { value: "journal", label: "Journal Articles" },
          { value: "conference", label: "Conference Papers" },
        ]}
      />

      {/* Dynamic Quartile Distribution Bar */}
      {stats.q1 + stats.q2 + stats.q3 + stats.q4 > 0 && (
        <div className="mb-6 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/60">
          <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
            <span>Verified Quartile Distribution</span>
            <span className="font-mono">
              Q1: {stats.q1} · Q2: {stats.q2} · Q3: {stats.q3} · Q4: {stats.q4}
            </span>
          </div>
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            {[
              { count: stats.q1, cls: "bg-emerald-500" },
              { count: stats.q2, cls: "bg-blue-500" },
              { count: stats.q3, cls: "bg-amber-500" },
              { count: stats.q4, cls: "bg-violet-500" },
            ].map((seg, idx) =>
              seg.count > 0 ? (
                <div
                  key={idx}
                  style={{
                    width: `${(seg.count / (stats.q1 + stats.q2 + stats.q3 + stats.q4)) * 100}%`,
                  }}
                  className={seg.cls}
                />
              ) : null
            )}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="grid gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2 lg:grid-cols-5 dark:border-slate-800 dark:bg-slate-900/50">
        <Input
          placeholder="Search title, author, or venue..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search publications"
          className="lg:col-span-2"
        />

        <Select
          value={yearFilter}
          onChange={(e) => setYearFilter(e.target.value)}
          aria-label="Filter by year"
        >
          <option value="all">All Years</option>
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </Select>

        <Select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          aria-label="Filter by publication type"
        >
          <option value="all">All Types</option>
          {Object.entries(PUBLICATION_TYPE_LABELS).map(([k, label]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </Select>

        <div className="flex gap-2">
          <Select
            value={areaFilter}
            onChange={(e) => setAreaFilter(e.target.value)}
            aria-label="Filter by research area"
          >
            <option value="all">All Areas</option>
            {researchAreas.map((ra) => (
              <option key={ra.id} value={ra.id}>
                {ra.title}
              </option>
            ))}
          </Select>

          <Select
            value={sortOrder}
            onChange={(e) =>
              setSortOrder(e.target.value as "newest" | "oldest")
            }
            aria-label="Sort order"
            className="w-32 shrink-0"
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
          </Select>
        </div>
      </div>

      {/* Results */}
      {paginated.length === 0 ? (
        <div className="mt-10 rounded-lg border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
          No publications match your current filters.
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          {Array.from(
            paginated.reduce((map, pub) => {
              const list = map.get(pub.year) ?? [];
              list.push(pub);
              map.set(pub.year, list);
              return map;
            }, new Map<number, Publication[]>())
          )
            .sort(([a], [b]) => b - a)
            .map(([year, pubs]) => (
              <div key={year} className="space-y-4">
                <h2 className="border-b border-slate-200 pb-2 text-2xl font-bold tracking-tight text-slate-900 dark:border-slate-800 dark:text-slate-100">
                  {year}
                </h2>
                {pubs.map((pub) => {
                  const isExpanded = Boolean(expandedIds[pub.id]);
                  return (
              <article
                key={pub.id}
                className="rounded-lg border border-slate-200 bg-white p-5 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-sky-500/50 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/60"
              >
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                  {pub.graphicalAbstract && (
                    <div className="w-full shrink-0 overflow-hidden rounded-md border border-slate-200 bg-white p-1.5 sm:w-56 md:w-64 dark:border-slate-800 dark:bg-slate-950">
                      <img
                        src={pub.graphicalAbstract}
                        alt={`Graphical abstract for ${pub.title}`}
                        className="aspect-[4/3] w-full object-contain"
                        loading="lazy"
                      />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                  <Badge variant="outline">
                    {PUBLICATION_TYPE_LABELS[pub.type]}
                  </Badge>
                  {pub.quartile ? (
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${quartileStyles[pub.quartile]}`}
                    >
                      {pub.quartile}
                      {pub.impactFactor ? ` · IF: ${pub.impactFactor}` : ""}
                    </span>
                  ) : pub.type === "journal" ? (
                    <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                      Quartile Not Available
                    </span>
                  ) : null}
                  {pub.researchAreaTitle && (
                    <Badge variant="slate">{pub.researchAreaTitle}</Badge>
                  )}
                </div>

                <h2 className="mt-2.5 text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {pub.doi || pub.url ? (
                    <a
                      href={pub.url || `https://doi.org/${pub.doi}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-sky-700 dark:hover:text-sky-400"
                    >
                      {pub.title}
                    </a>
                  ) : (
                    <Link
                      href={`/publications/${pub.slug}`}
                      className="hover:text-sky-700 dark:hover:text-sky-400"
                    >
                      {pub.title}
                    </Link>
                  )}
                </h2>

                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  {pub.authors.map((author, idx) => (
                    <React.Fragment key={`${author.name}-${idx}`}>
                      {idx > 0 && ", "}
                      {author.personSlug ? (
                        <Link
                          href={`/people/${author.personSlug}`}
                          className="font-medium text-sky-700 hover:text-sky-800 dark:text-sky-400"
                        >
                          {author.name}
                        </Link>
                      ) : (
                        <span>{author.name}</span>
                      )}
                    </React.Fragment>
                  ))}
                </p>

                <p className="mt-1 text-xs italic text-slate-500 dark:text-slate-400">
                  {pub.venue}
                  {pub.volume ? `, Vol. ${pub.volume}` : ""}
                  {pub.issue ? `(${pub.issue})` : ""}
                  {pub.pages ? `, pp. ${pub.pages}` : ""}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCopyBibtex(pub)}
                  >
                    {copiedId === pub.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-sky-600" />
                        Copied BibTeX
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy BibTeX
                      </>
                    )}
                  </Button>

                  {pub.doi && (
                    <a
                      href={`https://doi.org/${pub.doi}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-300 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      DOI <ExternalLink className="h-3 w-3" />
                    </a>
                  )}

                  {pub.pdfUrl && (
                    <a
                      href={pub.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-300 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      PDF
                    </a>
                  )}

                  <Link
                    href={`/publications/${pub.slug}`}
                    className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-sky-700 hover:underline dark:text-sky-400"
                  >
                    Read More <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>

                {isExpanded && (
                  <div className="mt-4 rounded-md bg-slate-50 p-4 text-sm leading-relaxed text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
                    {pub.abstract}
                  </div>
                )}
                  </div>
                </div>
              </article>
                  );
                })}
              </div>
            ))}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
}
