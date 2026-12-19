import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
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
  const [about, settings] = await Promise.all([
    db.settings.getAboutContent(),
    db.settings.getSiteSettings(),
  ]);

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
      title: "Hyperspectral Imaging (HSI)",
      caption: "3D hyperspectral data cube acquisition with visible SPECTRAL bands.",
      Visual: HyperspectralCubeDomainVisual,
    },
    {
      title: "Spectroscopic Perception",
      caption: "Optical dispersion and wavelength-versus-intensity signature analysis.",
      Visual: SpectroscopyPrismVisual,
    },
    {
      title: "Explainable Artificial Intelligence (XAI)",
      caption: "Grad-CAM attribution highlighting informative spatial leaf regions.",
      Visual: XaiDomainVisual,
    },
    {
      title: "Deep Learning & Computer Vision",
      caption: "Automated visual feature extraction, keypoints, and object recognition.",
      Visual: ComputerVisionLeafVisual,
    },
    {
      title: "SPECTRAL Feature Selection",
      caption: "Deep neural architectures learning compact SPECTRAL representations.",
      Visual: AiMlNetworkVisual,
    },
    {
      title: "UAV Remote Sensing & Monitoring",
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
      <section className="border-b border-slate-200 bg-gradient-to-b from-slate-50/80 to-white py-12 dark:border-slate-800 dark:from-slate-900/40 dark:to-slate-950 lg:py-16">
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
                {settings.labFullName} — an academic research laboratory within the {settings.department}, {settings.university}, Pabna, Bangladesh.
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

      {/* 2. Laboratory Overview */}
      <section className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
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
      <section className="border-b border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/30">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <FadeIn>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-lg border border-slate-200/90 bg-white p-7 transition-colors duration-200 hover:border-sky-500/50 dark:border-slate-800 dark:bg-slate-950">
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

              <div className="rounded-lg border border-slate-200/90 bg-white p-7 transition-colors duration-200 hover:border-sky-500/50 dark:border-slate-800 dark:bg-slate-950">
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
      <section className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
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
                  className="rounded-lg border border-slate-200/90 bg-slate-50/60 p-6 transition-colors duration-200 hover:border-sky-500/50 dark:border-slate-800 dark:bg-slate-900/50"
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
      <section className="border-b border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/30">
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
      <section className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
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
      <section className="border-b border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/30">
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
                  className="overflow-hidden rounded-lg border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-950"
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
      <section className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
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
      <section className="border-b border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/30">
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
                    className="rounded-lg border border-slate-200/90 bg-white p-4 dark:border-slate-800 dark:bg-slate-950"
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
