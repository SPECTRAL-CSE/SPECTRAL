import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getDataProvider } from "@/lib/data";
import { Badge } from "@/components/ui/badge";
import { NEWS_CATEGORY_LABELS } from "@/types";
import { formatDate } from "@/lib/utils/cn";

export async function generateStaticParams() {
  const items = await getDataProvider().news.getAll();
  return items.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = await getDataProvider().news.getBySlug(slug);
  if (!item || !item.published) return { title: "News Not Found" };
  return { title: item.title, description: item.excerpt };
}

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = await getDataProvider().news.getBySlug(slug);
  if (!item || !item.published) notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/news"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 hover:underline dark:text-sky-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to News
      </Link>

      <header className="mt-6 border-b border-slate-200 pb-6 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <Badge variant="teal">{NEWS_CATEGORY_LABELS[item.category]}</Badge>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {formatDate(item.publicationDate)} · By {item.author}
          </span>
        </div>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          {item.title}
        </h1>
      </header>

      <div className="mt-8 whitespace-pre-line text-base leading-relaxed text-slate-700 dark:text-slate-300">
        {item.content}
      </div>
    </article>
  );
}
