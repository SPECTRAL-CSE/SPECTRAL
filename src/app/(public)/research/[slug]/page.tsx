import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getDataProvider } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export async function generateStaticParams() {
  const items = await getDataProvider().research.getAll();
  return items.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const area = await getDataProvider().research.getBySlug(slug);
  if (!area) return { title: "Research Area Not Found" };
  return {
    title: area.title,
    description: area.shortDescription,
  };
}

export default async function ResearchAreaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = getDataProvider();
  const area = await db.research.getBySlug(slug);
  if (!area) notFound();

  const [projects, publications, people] = await Promise.all([
    db.projects.getAll(),
    db.publications.getAll(),
    db.people.getAll(),
  ]);

  const relatedProjects = projects.filter(
    (p) => area.relatedProjectIds?.includes(p.id) || p.researchAreaId === area.id
  );
  const relatedPublications = publications.filter(
    (p) =>
      area.relatedPublicationIds.includes(p.id) || p.researchAreaId === area.id
  );
  const relatedPeople = people.filter(
    (p) => p.visible && area.relatedPersonIds.includes(p.id)
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/research"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 hover:underline dark:text-sky-400"
      >
        <ArrowLeft className="h-4 w-4" />
        All Research Areas
      </Link>

      <div className="mt-6 border-b border-slate-200 pb-8 dark:border-slate-800">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          {area.title}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
          {area.description}
        </p>
      </div>

      <div className="mt-8 grid gap-6">
        {area.objectives.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Research Objectives</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-disc space-y-2 pl-5 text-sm text-slate-600 dark:text-slate-300">
                {area.objectives.map((obj, idx) => (
                  <li key={idx}>{obj}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {relatedProjects.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Related Projects</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {relatedProjects.map((proj) => (
                <div key={proj.id}>
                  <Link
                    href={`/projects/${proj.slug}`}
                    className="text-sm font-semibold text-sky-700 hover:underline dark:text-sky-400"
                  >
                    {proj.title}
                  </Link>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {proj.description}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {relatedPublications.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Related Publications</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {relatedPublications.map((pub) => (
                <div key={pub.id}>
                  <Link
                    href={`/publications/${pub.slug}`}
                    className="text-sm font-semibold text-slate-900 hover:text-sky-700 dark:text-slate-100 dark:hover:text-sky-400"
                  >
                    {pub.title}
                  </Link>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {pub.venue} ({pub.year})
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {relatedPeople.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Researchers</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-3">
              {relatedPeople.map((person) => (
                <Link
                  key={person.id}
                  href={`/people/${person.slug}`}
                  className="rounded-md border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-sky-500 hover:text-sky-700 dark:border-slate-700 dark:text-slate-300"
                >
                  {person.fullName}
                </Link>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
