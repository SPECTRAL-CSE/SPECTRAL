import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { getDataProvider } from "@/lib/data";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PROJECT_STATUS_LABELS } from "@/types";
import { formatDate } from "@/lib/utils/cn";

export async function generateStaticParams() {
  const items = await getDataProvider().projects.getAll();
  return items.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getDataProvider().projects.getBySlug(slug);
  if (!project) return { title: "Project Not Found" };
  return { title: project.title, description: project.description };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = getDataProvider();
  const project = await db.projects.getBySlug(slug);
  if (!project) notFound();

  const [people, publications] = await Promise.all([
    db.people.getAll(),
    db.publications.getAll(),
  ]);

  const team = people.filter(
    (p) => p.visible && project.teamMemberIds.includes(p.id)
  );
  const relatedPubs = publications.filter((pub) =>
    project.publicationIds.includes(pub.id)
  );

  if (slug === "icsetep-pustcse-b9") {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 hover:underline dark:text-sky-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Projects
        </Link>

        {/* Header */}
        <div className="mt-6 border-b border-slate-200 pb-8 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="sky">Ongoing · 2025–2027</Badge>
            <Badge variant="outline">ICSETEP Flagship Project</Badge>
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-100">
            ICSETEP-PUSTCSE-B9
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
            Smart, Affordable, and Sustainable Agro-Tech Transformation in Bangladesh is a flagship research initiative under the Improving Computer and Software Engineering Tertiary Education Project (ICSETEP) at Pabna University of Science and Technology (PUST).
          </p>

          <div className="mt-6 grid grid-cols-3 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-center dark:border-slate-800 dark:bg-slate-900/60">
            <div>
              <p className="text-lg font-bold text-slate-900 dark:text-slate-100">PUST</p>
              <p className="text-xs text-slate-500">Host Institution</p>
            </div>
            <div>
              <p className="text-lg font-bold text-slate-900 dark:text-slate-100">5 Phases</p>
              <p className="text-xs text-slate-500">Project Milestones</p>
            </div>
            <div>
              <p className="text-lg font-bold text-slate-900 dark:text-slate-100">2025–2027</p>
              <p className="text-xs text-slate-500">Timeline</p>
            </div>
          </div>
        </div>

        {/* Introduction, Mission, Vision & Objectives */}
        <section className="mt-10 space-y-6">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Introduction, Mission, Vision & Objectives
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Our Vision</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-slate-600 dark:text-slate-300">
                To transform agricultural quality assessment and crop monitoring in Bangladesh through affordable, explainable, and AI-driven hyperspectral imaging.
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Our Mission</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-slate-600 dark:text-slate-300">
                Develop RGB-to-hyperspectral reconstruction pipelines, non-destructive quality prediction models, and open-source agro-tech tools for researchers and farmers.
              </CardContent>
            </Card>
          </div>
        </section>

        {/* PI & Team */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            PI & Research Team
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {team.map((member) => (
              <Link key={member.id} href={`/people/${member.slug}`} className="group">
                <Card className="h-full transition-colors group-hover:border-sky-500/60">
                  <CardHeader>
                    <CardTitle className="text-base group-hover:text-sky-700 dark:group-hover:text-sky-400">
                      {member.fullName}
                    </CardTitle>
                    <p className="text-xs text-sky-700 dark:text-sky-400">
                      {member.designation}
                    </p>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        </section>

        {/* Technologies */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Image Reconstruction & Quality Assessment Technologies
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: "Hyperspectral Imaging",
                desc: "Spatial-SPECTRAL data acquisition across visible and near-infrared bands.",
              },
              {
                title: "Deep Learning Reconstruction",
                desc: "Reconstructing high-dimensional SPECTRAL cubes from low-cost RGB cameras.",
              },
              {
                title: "Explainable AI (XAI)",
                desc: "Interpretable wavelength attribution and saliency visualization.",
              },
              {
                title: "Non-Destructive Quality",
                desc: "Rapid, chemical-free agricultural and food quality assessment.",
              },
            ].map((tech) => (
              <Card key={tech.title}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">{tech.title}</CardTitle>
                </CardHeader>
                <CardContent className="text-xs text-slate-600 dark:text-slate-400">
                  {tech.desc}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* 5-Phase Milestones */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            5-Phase Project Milestones (2025–2027)
          </h2>
          <div className="mt-5 space-y-3">
            {[
              "Phase 1: Project Initiation & Equipment Procurement",
              "Phase 2: Hyperspectral & RGB Dataset Collection",
              "Phase 3: Deep Learning Reconstruction & XAI Model Development",
              "Phase 4: Field Validation & Agro-Tech Software Integration",
              "Phase 5: Dissemination, Publications & Technology Transfer",
            ].map((phase) => (
              <div
                key={phase}
                className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200"
              >
                {phase}
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/projects"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 hover:underline dark:text-sky-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Projects
      </Link>

      <div className="mt-6 border-b border-slate-200 pb-8 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="teal">{PROJECT_STATUS_LABELS[project.status]}</Badge>
          {project.researchAreaTitle && (
            <Badge variant="outline">{project.researchAreaTitle}</Badge>
          )}
        </div>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          {project.title}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
          {project.description}
        </p>

        <div className="mt-4 flex flex-wrap gap-6 text-xs text-slate-500 dark:text-slate-400">
          {project.startDate && (
            <span>Start: {formatDate(project.startDate)}</span>
          )}
          {project.endDate && <span>End: {formatDate(project.endDate)}</span>}
          {project.principalInvestigator && (
            <span>PI: {project.principalInvestigator}</span>
          )}
          {project.fundingOrganization && (
            <span>Funding: {project.fundingOrganization}</span>
          )}
        </div>

        {project.projectWebsite && (
          <a
            href={project.projectWebsite}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 hover:underline dark:text-sky-400"
          >
            Project Website <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>

      <div className="mt-8 grid gap-6">
        {project.objectives.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Objectives</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-disc space-y-2 pl-5 text-sm text-slate-600 dark:text-slate-300">
                {project.objectives.map((obj, idx) => (
                  <li key={idx}>{obj}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {team.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Research Team</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-3">
              {team.map((member) => (
                <Link
                  key={member.id}
                  href={`/people/${member.slug}`}
                  className="rounded-md border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-sky-500 hover:text-sky-700 dark:border-slate-700 dark:text-slate-300"
                >
                  {member.fullName}
                </Link>
              ))}
            </CardContent>
          </Card>
        )}

        {relatedPubs.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Related Publications</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {relatedPubs.map((pub) => (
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
      </div>
    </div>
  );
}
