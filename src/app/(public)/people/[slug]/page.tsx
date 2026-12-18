import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, Mail } from "lucide-react";
import { getDataProvider } from "@/lib/data";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PERSON_CATEGORY_LABELS } from "@/types";

export async function generateStaticParams() {
  const items = await getDataProvider().people.getAll();
  return items.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const person = await getDataProvider().people.getBySlug(slug);
  if (!person || !person.visible) return { title: "Person Not Found" };
  return {
    title: person.fullName,
    description: `${person.designation} — ${person.academicPosition}`,
  };
}

export default async function PersonProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = getDataProvider();
  const person = await db.people.getBySlug(slug);
  if (!person || !person.visible) notFound();

  const [allPublications, allProjects] = await Promise.all([
    db.publications.getAll(),
    db.projects.getAll(),
  ]);

  const personPublications = allPublications.filter(
    (pub) =>
      person.publicationIds.includes(pub.id) ||
      pub.authors.some((a) => a.personSlug === person.slug)
  );
  const personProjects = allProjects.filter(
    (proj) =>
      person.projectIds.includes(proj.id) ||
      proj.teamMemberIds.includes(person.id)
  );

  const links = [
    { label: "Google Scholar", url: person.googleScholarUrl },
    { label: "ORCID", url: person.orcidUrl },
    { label: "GitHub", url: person.githubUrl },
    { label: "LinkedIn", url: person.linkedinUrl },
    { label: "Personal Website", url: person.personalWebsite },
  ].filter((l) => Boolean(l.url));

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/people"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 hover:underline dark:text-sky-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to People
      </Link>

      <div className="mt-6 border-b border-slate-200 pb-8 dark:border-slate-800">
        <Badge variant="teal">{PERSON_CATEGORY_LABELS[person.category]}</Badge>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          {person.fullName}
        </h1>
        <p className="mt-1 text-base font-medium text-sky-700 dark:text-sky-400">
          {person.designation}
        </p>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {person.academicPosition}
        </p>

        {(person.currentInstitution || person.currentPosition) && (
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Current: {[person.currentPosition, person.currentInstitution].filter(Boolean).join(", ")}
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-3">
          {person.isEmailPublic && person.email && (
            <a
              href={`mailto:${person.email}`}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Mail className="h-3.5 w-3.5" />
              {person.email}
            </a>
          )}
          {links.map((link) => (
            <a
              key={link.label}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {link.label}
              <ExternalLink className="h-3 w-3" />
            </a>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Biography</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {person.biography}
            </p>
          </CardContent>
        </Card>

        <div className="grid gap-6 md:grid-cols-2">
          {person.education.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Education</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-600 dark:text-slate-300">
                  {person.education.map((edu, i) => (
                    <li key={i}>{edu}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {person.researchInterests.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Research Interests</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {person.researchInterests.map((interest) => (
                    <Badge key={interest} variant="outline">
                      {interest}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {personProjects.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Projects</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {personProjects.map((proj) => (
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

        {personPublications.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Publications</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {personPublications.map((pub) => (
                <div key={pub.id} className="border-b border-slate-100 pb-3 last:border-0 last:pb-0 dark:border-slate-800">
                  <Link
                    href={`/publications/${pub.slug}`}
                    className="text-sm font-semibold text-slate-900 hover:text-sky-700 dark:text-slate-100 dark:hover:text-sky-400"
                  >
                    {pub.title}
                  </Link>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {pub.venue} ({pub.year})
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
