import type { Metadata } from "next";

export const dynamic = "force-dynamic";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ArrowRight,
  BarChart3,
  Compass,
  Cpu,
  FlaskConical,
  Globe2,
  Microscope,
  Network,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { getDataProvider } from "@/lib/data";
import { FadeIn } from "@/components/ui/motion";
import {
  InterdisciplinaryNetwork,
  MethodologyWorkflow,
} from "@/components/about/about-visuals";
import {
  AiMlNetworkVisual,
  ComputerVisionLeafVisual,
  HyperspectralCubeDomainVisual,
  SpectroscopyPrismVisual,
} from "@/components/homepage/domain-visuals";
import { AboutHeroVisual } from "@/components/about/about-hero-visual";
import { XaiDomainVisual } from "@/components/homepage/xai-domain-visual";
import { UavAgriVisual } from "@/components/homepage/uav-agri-visual";

export const metadata: Metadata = {
  title: "About",
  description:
    "Overview, vision, mission, research philosophy, and institutional affiliation of SPECTRAL at PUST.",
};

export default async function AboutPage() {
  const db = getDataProvider();
  const [about, settings, allPeople] = await Promise.all([
    db.settings.getAboutContent(),
    db.settings.getSiteSettings(),
    db.people.getAll(),
  ]);
  const people = allPeople
    .filter((p) => p.visible)
    .sort((a, b) => a.displayOrder - b.displayOrder);
  const founders = people.filter((p) => p.category === "founder_pi");
  const currentRAs = people.filter((p) => p.category === "current_ra");

  const philosophyItems = [
    {
      title: "Reproducibility",
      desc: "Building reliable, repeatable, and scientifically verifiable research workflows.",
      Icon: ShieldCheck,
    },
    {
      title: "Physical Interpretability",
      desc: "Connecting machine learning predictions with meaningful SPECTRAL and physical properties.",
      Icon: Microscope,
    },
    {
      title: "Open Scientific Methodology",
      desc: "Promoting transparent experimentation, responsible AI, and collaborative scientific knowledge.",
      Icon: Globe2,
    },
  ];

  const showcaseItems = [
    {
      title: "Hyperspectral Imaging",
      caption: "3D hyperspectral data cube acquisition with visible SPECTRAL bands.",
      Visual: HyperspectralCubeDomainVisual,
    },
    {
      title: "Spectroscopic Analysis",
      caption: "Optical dispersion and wavelength-versus-intensity signature analysis.",
      Visual: SpectroscopyPrismVisual,
    },
    {
      title: "Computer Vision",
      caption: "Automated visual feature extraction, keypoints, and object recognition.",
      Visual: ComputerVisionLeafVisual,
    },
    {
      title: "Artificial Intelligence and Machine Learning",
      caption: "Deep neural architectures learning compact SPECTRAL representations.",
      Visual: AiMlNetworkVisual,
    },
    {
      title: "Explainable AI",
      caption: "Grad-CAM attribution highlighting informative spatial leaf regions.",
      Visual: XaiDomainVisual,
    },
    {
      title: "Agricultural and Environmental Applications",
      caption: "Autonomous aerial surveying and multispectral crop health mapping.",
      Visual: UavAgriVisual,
    },
  ];

  const infrastructurePanels = [
    {
      title: "High-Performance Computing & AI",
      desc: "GPU-accelerated training environments for deep SPECTRAL models.",
      Icon: Cpu,
    },
    {
      title: "SPECTRAL Imaging & Sensing",
      desc: "Calibrated optical sensing and hyperspectral acquisition workflows.",
      Icon: Microscope,
    },
    {
      title: "Deep Learning & Scientific Computing",
      desc: "Reproducible PyTorch and scientific Python experimentation pipelines.",
      Icon: FlaskConical,
    },
    {
      title: "Data Visualization & Analytics",
      desc: "Interactive SPECTRAL signature inspection and XAI attribution tools.",
      Icon: BarChart3,
    },
  ];

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="bg-white py-12 dark:border-slate-800 dark:bg-slate-950 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-sky-700 dark:text-sky-400">
                {settings.department} · {settings.university}
              </p>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl dark:text-slate-100">
                About SPECTRAL
              </h1>
              <p className="mt-4 text-lg font-medium leading-snug text-sky-800 sm:text-xl dark:text-sky-300">
                Advancing Scientific Discovery through Spectroscopy, Explainable AI, and Intelligent Computer Vision.
              </p>
              <p className="mt-4 max-w-2xl text-justify text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                {settings.labFullName} - an academic research laboratory within the {settings.department}, {settings.university}, Pabna, Bangladesh.
              </p>
            </div>
            <div className="lg:col-span-5">
              <div className="rounded-xl border border-slate-200/80 bg-[#060d1a] p-2 shadow-sm dark:border-slate-800">
                <AboutHeroVisual />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Members Section (above Laboratory Overview) */}
      <section id="members" className="scroll-mt-20 bg-white py-14 dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
            Team
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
            Members
          </h2>

          {founders.length > 0 && (
            <div className="mt-8">
              <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                Leadership
              </h3>
              <div className="mt-6 grid gap-6 sm:grid-cols-2">
                {founders.map((person, idx) => (
                  <Card
                    key={person.id}
                    className={`flex flex-col overflow-hidden transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-sky-500/50 hover:shadow-md ${
                      idx === 0 ? "border-t-4 border-t-sky-600 dark:border-t-sky-400" : ""
                    }`}
                  >
                    {person.photoUrl && (
                      <Link
                        href={`/people/${person.slug}`}
                        className="group relative block aspect-[4/3] w-full bg-slate-100 dark:bg-slate-800"
                      >
                        <Image
                          src={person.photoUrl}
                          alt={person.fullName}
                          fill
                          className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      </Link>
                    )}
                    <CardHeader className="pb-2">
                      <Link href={`/people/${person.slug}`} className="group w-fit">
                        <CardTitle className="text-xl group-hover:text-sky-700 dark:group-hover:text-sky-400">
                          {person.fullName}
                        </CardTitle>
                      </Link>
                      <p className="text-sm font-semibold text-sky-700 dark:text-sky-400">
                        {person.designation}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {person.academicPosition}
                      </p>
                    </CardHeader>
                    <CardContent className="flex flex-1 flex-col justify-between">
                      <p className="text-justify text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {person.biography}
                      </p>
                      {person.researchInterests.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {person.researchInterests.map((interest) => (
                            <Badge key={interest} variant="outline" className="text-[11px]">
                              {interest}
                            </Badge>
                          ))}
                        </div>
                      )}
                      {person.id === "person-pi" && (
                        <div className="mt-5 flex w-full flex-wrap items-center justify-between gap-3">
                          <a
                            href="https://www.linkedin.com/in/md-toukir-ahmed-phd"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="LinkedIn"
                            title="LinkedIn"
                            className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-slate-900 text-white transition-transform hover:scale-110 dark:bg-slate-100 dark:text-slate-900"
                          >
                            <span className="text-lg font-bold leading-none tracking-tight">in</span>
                          </a>
                          <a
                            href="https://scholar.google.com/citations?user=mSZMgVgAAAAJ&hl=en&oi=ao"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Google Scholar"
                            title="Google Scholar"
                            className="inline-flex h-10 w-10 items-center justify-center rounded-md transition-transform hover:scale-110"
                          >
                            <svg viewBox="0 0 48 48" className="h-10 w-10" aria-hidden="true">
                              <path
                                fill="currentColor"
                                className="text-slate-900 dark:text-slate-100"
                                d="M24 6 4 17l20 11 16-8.8V31h4V17L24 6zm-10 17.5V32c0 4.4 4.5 8 10 8s10-3.6 10-8v-8.5L24 29l-10-5.5z"
                              />
                            </svg>
                          </a>
                          <a
                            href="https://www.researchgate.net/profile/Md-Toukir-Ahmed-2"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="ResearchGate"
                            title="ResearchGate"
                            className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-slate-900 text-white transition-transform hover:scale-110 dark:bg-slate-100 dark:text-slate-900"
                          >
                            <span className="font-serif text-base font-bold leading-none">
                              R<sup className="text-[10px]">G</sup>
                            </span>
                          </a>
                          <a
                            href="https://www.scopus.com/authid/detail.uri?authorId=57679639500&origin=resultslist"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Scopus"
                            title="Scopus"
                            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#e9711c] text-white transition-transform hover:scale-110"
                          >
                            <span className="text-sm font-semibold tracking-tight">SC</span>
                          </a>
                          <a
                            href="https://www.webofscience.com/wos/author/record/IAN-7044-2023"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Web of Science"
                            title="Web of Science"
                            className="inline-flex h-10 w-10 items-center justify-center transition-transform hover:scale-110"
                          >
                            <svg viewBox="0 0 48 48" className="h-10 w-10" aria-hidden="true">
                              <path fill="#5E33BF" d="M24 6c7.2 0 13.4 4.2 16.3 10.3L24 24V6z" />
                              <path fill="#111827" d="M8 24c0-5.5 2.8-10.4 7-13.3L20 24l-5 13.3C10.8 34.4 8 29.5 8 24z" />
                              <path fill="#16A34A" d="M24 42c7.2 0 13.4-4.2 16.3-10.3L24 24v18z" />
                            </svg>
                          </a>
                          <a
                            href="https://orcid.org/0000-0003-1968-4564"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="ORCID"
                            title="ORCID"
                            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#a6ce39] text-white transition-transform hover:scale-110"
                          >
                            <span className="text-base font-bold leading-none">iD</span>
                          </a>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {currentRAs.length > 0 && (
            <div className="mt-14">
              <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                Research Assistants
              </h3>
              <div className="mt-6 grid gap-6 sm:grid-cols-2">
                {currentRAs.map((person) => (
                  <Card
                    key={person.id}
                    className="flex flex-col overflow-hidden transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-sky-500/50 hover:shadow-md"
                  >
                    {person.photoUrl && (
                      <Link
                        href={`/people/${person.slug}`}
                        className="group relative block aspect-[4/3] w-full bg-slate-100 dark:bg-slate-800"
                      >
                        <Image
                          src={person.photoUrl}
                          alt={person.fullName}
                          fill
                          className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      </Link>
                    )}
                    <CardHeader className="pb-2">
                      <Link href={`/people/${person.slug}`} className="group w-fit">
                        <CardTitle className="text-lg group-hover:text-sky-700 dark:group-hover:text-sky-400">
                          {person.fullName}
                        </CardTitle>
                      </Link>
                      <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
                        {person.designation}
                      </p>
                    </CardHeader>
                    <CardContent className="flex flex-1 flex-col justify-between">
                      <p className="text-justify text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {person.biography}
                      </p>
                      {person.researchInterests.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {person.researchInterests.map((interest) => (
                            <Badge key={interest} variant="outline" className="text-[11px]">
                              {interest}
                            </Badge>
                          ))}
                        </div>
                      )}
                      {person.id === "person-pi" && (
                        <div className="mt-5 flex w-full flex-wrap items-center justify-between gap-3">
                          <a
                            href="https://www.linkedin.com/in/md-toukir-ahmed-phd"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="LinkedIn"
                            title="LinkedIn"
                            className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-slate-900 text-white transition-transform hover:scale-110 dark:bg-slate-100 dark:text-slate-900"
                          >
                            <span className="text-lg font-bold leading-none tracking-tight">in</span>
                          </a>
                          <a
                            href="https://scholar.google.com/citations?user=mSZMgVgAAAAJ&hl=en&oi=ao"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Google Scholar"
                            title="Google Scholar"
                            className="inline-flex h-10 w-10 items-center justify-center rounded-md transition-transform hover:scale-110"
                          >
                            <svg viewBox="0 0 48 48" className="h-10 w-10" aria-hidden="true">
                              <path
                                fill="currentColor"
                                className="text-slate-900 dark:text-slate-100"
                                d="M24 6 4 17l20 11 16-8.8V31h4V17L24 6zm-10 17.5V32c0 4.4 4.5 8 10 8s10-3.6 10-8v-8.5L24 29l-10-5.5z"
                              />
                            </svg>
                          </a>
                          <a
                            href="https://www.researchgate.net/profile/Md-Toukir-Ahmed-2"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="ResearchGate"
                            title="ResearchGate"
                            className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-slate-900 text-white transition-transform hover:scale-110 dark:bg-slate-100 dark:text-slate-900"
                          >
                            <span className="font-serif text-base font-bold leading-none">
                              R<sup className="text-[10px]">G</sup>
                            </span>
                          </a>
                          <a
                            href="https://www.scopus.com/authid/detail.uri?authorId=57679639500&origin=resultslist"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Scopus"
                            title="Scopus"
                            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#e9711c] text-white transition-transform hover:scale-110"
                          >
                            <span className="text-sm font-semibold tracking-tight">SC</span>
                          </a>
                          <a
                            href="https://www.webofscience.com/wos/author/record/IAN-7044-2023"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Web of Science"
                            title="Web of Science"
                            className="inline-flex h-10 w-10 items-center justify-center transition-transform hover:scale-110"
                          >
                            <svg viewBox="0 0 48 48" className="h-10 w-10" aria-hidden="true">
                              <path fill="#5E33BF" d="M24 6c7.2 0 13.4 4.2 16.3 10.3L24 24V6z" />
                              <path fill="#111827" d="M8 24c0-5.5 2.8-10.4 7-13.3L20 24l-5 13.3C10.8 34.4 8 29.5 8 24z" />
                              <path fill="#16A34A" d="M24 42c7.2 0 13.4-4.2 16.3-10.3L24 24v18z" />
                            </svg>
                          </a>
                          <a
                            href="https://orcid.org/0000-0003-1968-4564"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="ORCID"
                            title="ORCID"
                            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#a6ce39] text-white transition-transform hover:scale-110"
                          >
                            <span className="text-base font-bold leading-none">iD</span>
                          </a>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 2. Laboratory Overview */}
      <section className="bg-white dark:bg-slate-950">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8">
          <FadeIn className="lg:col-span-7">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
              01 · Overview
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
              Laboratory Overview
            </h2>
            <p className="mt-4 whitespace-pre-line text-justify text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              {about.overview.replace(/^\[PLACEHOLDER\]\s*/i, "")}
            </p>
          </FadeIn>
          <FadeIn delay={0.08} className="lg:col-span-5">
            <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
              <div className="aspect-[16/10] w-full">
                <SpectroscopyPrismVisual />
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* 3. Vision and Mission */}
      <section className="bg-white dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <FadeIn>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-lg border border-slate-200/90 bg-white p-7 transition-colors duration-200 hover:border-sky-500/50 dark:bg-slate-950">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900 dark:bg-sky-950/60 dark:text-sky-400">
                  <Compass className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                  Vision
                </h2>
                <p className="mt-3 whitespace-pre-line text-justify text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {about.vision.replace(/^\[PLACEHOLDER\]\s*/i, "")}
                </p>
              </div>

              <div className="rounded-lg border border-slate-200/90 bg-white p-7 transition-colors duration-200 hover:border-sky-500/50 dark:bg-slate-950">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900 dark:bg-sky-950/60 dark:text-sky-400">
                  <Network className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                  Mission
                </h2>
                <p className="mt-3 whitespace-pre-line text-justify text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {about.mission.replace(/^\[PLACEHOLDER\]\s*/i, "")}
                </p>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* 4. Our Research Philosophy */}
      <section className="bg-white dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <FadeIn>
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                Core Principles
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
                Our Research Philosophy
              </h2>
              <p className="mt-3 whitespace-pre-line text-justify text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {about.researchPhilosophy.replace(/^\[PLACEHOLDER\]\s*/i, "")}
              </p>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {philosophyItems.map(({ title, desc, Icon }) => (
                <div
                  key={title}
                  className="rounded-lg border border-slate-200/90 bg-white p-6 transition-colors duration-200 hover:border-sky-500/50 dark:bg-slate-900/50"
                >
                  <Icon className="h-5 w-5 text-sky-700 dark:text-sky-400" />
                  <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-100">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {desc}
                  </p>
                </div>
              ))}
            </div>
          </FadeIn>
        </div>
      </section>

      {/* 5. Research Methodology */}
      <section className="bg-white dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <FadeIn>
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                Scientific Pipeline
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
                Research Methodology
              </h2>
              <p className="mt-3 whitespace-pre-line text-justify text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {about.researchMethodology.replace(/^\[PLACEHOLDER\]\s*/i, "")}
              </p>
            </div>
            <MethodologyWorkflow />
          </FadeIn>
        </div>
      </section>

      {/* 6. Interdisciplinary Research Approach */}
      <section className="bg-white dark:bg-slate-950">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8">
          <FadeIn className="lg:col-span-5">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
              Transdisciplinary Collaboration
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
              Interdisciplinary Research Approach
            </h2>
            <p className="mt-4 whitespace-pre-line text-justify text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {about.interdisciplinaryApproach.replace(/^\[PLACEHOLDER\]\s*/i, "")}
            </p>
          </FadeIn>
          <FadeIn delay={0.08} className="lg:col-span-7">
            <InterdisciplinaryNetwork />
          </FadeIn>
        </div>
      </section>

      {/* 7. Research Areas – Visual Showcase */}
      <section className="bg-white dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <FadeIn>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
              Research Areas – Visual Showcase
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Conceptual 3D visualizations of our core scientific focus areas.
            </p>

            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {showcaseItems.map(({ title, caption, Visual }) => (
                <div
                  key={title}
                  className="overflow-hidden rounded-lg border border-slate-200/90 bg-white dark:bg-slate-950"
                >
                  <div className="aspect-[16/10] w-full bg-[#060d1a]">
                    <Visual />
                  </div>
                  <div className="p-4">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {caption}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </FadeIn>
        </div>
      </section>

      {/* 8. Institutional Affiliation */}
      <section className="bg-white dark:bg-slate-950">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8">
          <FadeIn className="lg:col-span-6">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
              Institutional Affiliation
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {settings.department}
            </h2>
            <p className="mt-1 text-base font-medium text-slate-700 dark:text-slate-300">
              {settings.university}
            </p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {settings.location}
            </p>
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {about.institutionalAffiliation}
            </p>
          </FadeIn>
          <FadeIn delay={0.08} className="lg:col-span-6">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
              <Image
                src="/images/pust-campus.jpeg"
                alt="Pabna University of Science and Technology (PUST)"
                fill
                unoptimized
                className="object-cover"
              />
            </div>
          </FadeIn>
        </div>
      </section>

      {/* 9. Laboratory History & 10. Research Infrastructure */}
      <section className="bg-white dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            {/* Our Journey */}
            <FadeIn className="lg:col-span-5">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                Milestones
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                Our Journey
              </h2>
              <div className="mt-6 border-l-2 border-sky-600/40 pl-5">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                  September 20, 2025
                </p>
                <p className="mt-1.5 whitespace-pre-line text-justify text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  SPECTRAL started its journey on September 20, 2025, within the Department of Computer Science and Engineering at Pabna University of Science and Technology (PUST).
                </p>
              </div>
            </FadeIn>

            {/* Research Infrastructure & Facilities */}
            <FadeIn delay={0.08} className="lg:col-span-7">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                Capabilities
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                Research Infrastructure & Facilities
              </h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {infrastructurePanels.map(({ title, desc, Icon }) => (
                  <div
                    key={title}
                    className="rounded-lg border border-slate-200/90 bg-white p-4 dark:bg-slate-950"
                  >
                    <Icon className="h-4 w-4 text-sky-700 dark:text-sky-400" />
                    <h3 className="mt-2.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {desc}
                    </p>
                  </div>
                ))}
              </div>
            </FadeIn>
          </div>
        </div>
      </section>
    </div>
  );
}
