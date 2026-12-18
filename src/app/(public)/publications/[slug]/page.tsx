import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, FileText } from "lucide-react";
import { getDataProvider } from "@/lib/data";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PUBLICATION_TYPE_LABELS } from "@/types";

export async function generateStaticParams() {
  const items = await getDataProvider().publications.getAll();
  return items.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pub = await getDataProvider().publications.getBySlug(slug);
  if (!pub) return { title: "Publication Not Found" };
  return {
    title: pub.title,
    description: pub.abstract?.slice(0, 160) ?? pub.venue,
  };
}

export default async function PublicationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pub = await getDataProvider().publications.getBySlug(slug);
  if (!pub) notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/publications"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 hover:underline dark:text-sky-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Publications
      </Link>

      <div className="mt-6 border-b border-slate-200 pb-8 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="teal">{pub.year}</Badge>
          <Badge variant="outline">{PUBLICATION_TYPE_LABELS[pub.type]}</Badge>
          {pub.researchAreaTitle && (
            <Badge variant="slate">{pub.researchAreaTitle}</Badge>
          )}
        </div>

        <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
          {pub.title}
        </h1>

        <p className="mt-3 text-base text-slate-700 dark:text-slate-300">
          {pub.authors.map((a, idx) => (
            <span key={`${a.name}-${idx}`}>
              {idx > 0 && ", "}
              {a.personSlug ? (
                <Link
                  href={`/people/${a.personSlug}`}
                  className="font-medium text-sky-700 underline decoration-sky-500/40 underline-offset-2 dark:text-sky-400"
                >
                  {a.name}
                </Link>
              ) : (
                a.name
              )}
            </span>
          ))}
        </p>

        <p className="mt-2 text-sm italic text-slate-500 dark:text-slate-400">
          {pub.venue}
          {pub.volume ? `, Vol. ${pub.volume}` : ""}
          {pub.issue ? `(${pub.issue})` : ""}
          {pub.pages ? `, pp. ${pub.pages}` : ""}
          {pub.publisher ? ` · ${pub.publisher}` : ""}
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          {pub.doi && (
            <a
              href={`https://doi.org/${pub.doi}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md bg-sky-700 px-4 py-2 text-xs font-medium text-white hover:bg-sky-800"
            >
              DOI: {pub.doi} <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
          {pub.publicationUrl && (
            <a
              href={pub.publicationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
            >
              Publisher Link <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
          {pub.pdfUrl && (
            <a
              href={pub.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
            >
              <FileText className="h-3.5 w-3.5" />
              Download PDF
            </a>
          )}
        </div>
      </div>

      <div className="mt-8 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Abstract</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {pub.abstract}
            </p>
          </CardContent>
        </Card>

        {pub.keywords.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Keywords</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {pub.keywords.map((kw) => (
                <Badge key={kw} variant="outline">
                  {kw}
                </Badge>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
