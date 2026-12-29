import Link from "next/link";

export const revalidate = 60;
import Image from "next/image";
import { ArrowRight, FlaskConical, Newspaper } from "lucide-react";
import { getDataProvider } from "@/lib/data";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils/cn";
import { PROJECT_STATUS_LABELS } from "@/types";
import { HeroLogo } from "@/components/homepage/hero-logo";
import { NewsTicker } from "@/components/homepage/news-ticker";
import { RotatingCube } from "@/components/homepage/rotating-cube";
import { ResearchAreasGrid } from "@/components/homepage/research-areas-grid";
import { SpectralWaveDivider } from "@/components/homepage/spectral-wave-divider";
import { VisualResearchCards } from "@/components/homepage/visual-research-cards";
import { ProjectImageSlider } from "@/components/homepage/project-image-slider";
import { AnimatedCounter, FadeIn } from "@/components/ui/motion";

export default async function HomePage() {
  const db = getDataProvider();
  const [settings, researchAreas, projects, publications, people, news] =
    await Promise.all([
      db.settings.getSiteSettings(),
      db.research.getAll(),
      db.projects.getAll(),
      db.publications.getAll(),
      db.people.getAll(),
      db.news.getAll(),
    ]);

  const sortedAreas = [...researchAreas].sort(
    (a, b) => a.displayOrder - b.displayOrder
  );
  const featuredProjects = projects.filter((p) => p.featured).slice(0, 3);
  const latestPublications = [...publications]
    .sort((a, b) => b.year - a.year)
    .slice(0, 4);
  const visiblePeople = people.filter((p) => p.visible);
  const latestNews = news
    .filter((n) => n.published && !n.isPlaceholder)
    .slice(0, 3);

  const currentResearchersCount = visiblePeople.filter(
    (p) => !["previous_ra", "alumni"].includes(p.category)
  ).length;

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-white dark:bg-slate-950">
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pt-6 pb-12 sm:px-6 sm:pt-8 sm:pb-16 lg:grid-cols-12 lg:px-8">
          <div className="flex flex-col items-start text-left lg:col-span-7">
            <HeroLogo />

            <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-sky-700 dark:text-sky-400">
              BEYOND THE VISIBLE.
            </p>

            <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl dark:text-slate-50">
              {settings.labFullName}
            </h1>

            <p className="mt-3 text-sm font-medium text-sky-700 sm:text-base dark:text-sky-400">
              {settings.department} · {settings.university}
            </p>

            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              Advancing Scientific Discovery through Spectroscopy, Computer Vision, Explainable AI, Foundation Models, and Agentic AI.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/publications"
                className="group inline-flex h-11 items-center gap-2 rounded-md bg-sky-600 px-6 text-sm font-medium text-white transition-colors duration-200 hover:bg-sky-500"
              >
                Explore Our Research
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/about#members"
                className="inline-flex h-11 items-center gap-2 rounded-md border border-slate-300 bg-white px-6 text-sm font-medium text-slate-800 transition-colors duration-200 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Meet Our Team
              </Link>
            </div>
          </div>

          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <RotatingCube />
          </div>
        </div>
      </section>

      {/* 2. Animated Statistics */}
      {settings.showStatistics && (
        <section className="bg-white dark:bg-slate-950">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 divide-x divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white sm:grid-cols-4 sm:divide-y-0 dark:divide-slate-800 dark:bg-slate-900/70">
            <Link
              href="/research"
              className="block px-6 py-6 text-center transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60"
            >
              <p className="text-3xl font-bold text-slate-900 dark:text-slate-100">
                <AnimatedCounter value={researchAreas.length} />
              </p>
              <p className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Research Areas
              </p>
            </Link>
            <Link
              href="/projects"
              className="block px-6 py-6 text-center transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60"
            >
              <p className="text-3xl font-bold text-slate-900 dark:text-slate-100">
                <AnimatedCounter value={projects.length} />
              </p>
              <p className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Research Projects
              </p>
            </Link>
            <Link
              href="/publications"
              className="block px-6 py-6 text-center transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60"
            >
              <p className="text-3xl font-bold text-slate-900 dark:text-slate-100">
                <AnimatedCounter value={publications.length} />
              </p>
              <p className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Publications
              </p>
            </Link>
            <Link
              href="/people"
              className="block px-6 py-6 text-center transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60"
            >
              <p className="text-3xl font-bold text-slate-900 dark:text-slate-100">
                <AnimatedCounter value={people.length} />
              </p>
              <p className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Team Members
              </p>
            </Link>
          </div>
          </div>
        </section>
      )}

      {/* Latest News & Announcements (Highlights) */}
      <section className="bg-white dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <FadeIn>
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                  Highlights
                </p>
                <h2 className="mt-1 flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                  <Newspaper className="h-5 w-5 text-sky-600" />
                  Latest News &amp; Announcements
                </h2>
              </div>
              <Link
                href="/news"
                className="text-sm font-medium text-sky-700 hover:text-sky-800 dark:text-sky-400"
              >
                All news →
              </Link>
            </div>

            <NewsTicker items={latestNews} />
          </FadeIn>
        </div>
      </section>

      {/* 3. Visual Research Showcase (Image-First, Minimal Text) */}
      <section className="bg-white dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <FadeIn>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <Badge variant="sky">Visual Research</Badge>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
                  Where SPECTRAL Science Meets AI.
                </h2>
              </div>
              <Link
                href="/about"
                className="text-sm font-medium text-sky-700 hover:underline dark:text-sky-400"
              >
                About the lab →
              </Link>
            </div>

            <VisualResearchCards />
          </FadeIn>
        </div>
      </section>

      <SpectralWaveDivider />

      {/* 4. Research Areas (Editorial Bento Grid) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <FadeIn>
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                Research Areas
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Core interdisciplinary themes investigated at {settings.labShortName}.
              </p>
            </div>
            <Link
              href="/research"
              className="text-sm font-medium text-sky-700 hover:text-sky-800 dark:text-sky-400"
            >
              All areas →
            </Link>
          </div>

          <ResearchAreasGrid areas={sortedAreas} />
        </FadeIn>
      </section>

      {/* 6. Featured Research Projects */}
      {featuredProjects.length > 0 && (
        <section className="bg-white dark:bg-slate-950">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <FadeIn>
              <div className="flex items-end justify-between gap-4">
                <div>
                  <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                    <FlaskConical className="h-5 w-5 text-sky-600" />
                    Featured Research Projects
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    Selected ongoing and collaborative investigations.
                  </p>
                </div>
                <Link
                  href="/projects"
                  className="text-sm font-medium text-sky-700 hover:text-sky-800 dark:text-sky-400"
                >
                  All projects →
                </Link>
              </div>

              <div
                className={`mt-8 grid grid-cols-1 divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white lg:divide-x lg:divide-y-0 dark:divide-slate-800 dark:bg-slate-950 ${
                  featuredProjects.length === 1
                    ? "lg:grid-cols-1"
                    : featuredProjects.length === 2
                      ? "lg:grid-cols-2"
                      : "lg:grid-cols-3"
                }`}
              >
                {featuredProjects.map((project) => (
                  <a
                    key={project.id}
                    href="https://icsetep-pustcse-b9.github.io/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col justify-between p-6 transition-colors duration-200 hover:bg-white dark:hover:bg-slate-900/60"
                  >
                    <div>
                      <ProjectImageSlider
                        images={
                          project.imageUrl &&
                          project.imageUrl !== "/images/inception.jpg"
                            ? [
                                project.imageUrl,
                                "/images/inception.jpg",
                                "/images/inception2.jpeg",
                                "/images/inception3.jpg",
                                "/images/inception4.jpg",
                              ]
                            : [
                                "/images/inception.jpg",
                                "/images/inception2.jpeg",
                                "/images/inception3.jpg",
                                "/images/inception4.jpg",
                              ]
                        }
                        alt={project.title}
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-sky-700 dark:text-sky-400">
                          <span className="h-1.5 w-1.5 rounded-full bg-sky-600 dark:bg-sky-400" />
                          {PROJECT_STATUS_LABELS[project.status]}
                        </span>
                      </div>
                      <h3 className="mt-3 text-base font-semibold tracking-tight text-slate-900 transition-colors duration-200 group-hover:text-sky-700 dark:text-slate-100 dark:group-hover:text-sky-400">
                        {project.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                        {project.description}
                      </p>
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1 text-xs font-medium text-sky-700 dark:text-sky-400">
                      View project
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </span>
                  </a>
                ))}
              </div>
            </FadeIn>
          </div>
        </section>
      )}

    </div>
  );
}
