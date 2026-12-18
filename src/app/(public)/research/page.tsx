import type { Metadata } from "next";
import Link from "next/link";
import { getDataProvider } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Research Areas",
  description:
    "Explore the interdisciplinary research areas of SPECTRAL in spectroscopy, hyperspectral imaging, computer vision, and explainable AI.",
};

export default async function ResearchPage() {
  const areas = (await getDataProvider().research.getAll()).sort(
    (a, b) => a.displayOrder - b.displayOrder
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-8 dark:border-slate-800">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Research Areas
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-600 dark:text-slate-400">
          SPECTRAL conducts foundational and applied research across spectroscopic perception, computer vision, explainable artificial intelligence, and scientific computing.
        </p>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {areas.map((area) => (
          <Link key={area.id} href={`/research/${area.slug}`} className="group">
            <Card className="h-full transition-colors group-hover:border-sky-500/60">
              <CardHeader>
                <CardTitle className="text-lg group-hover:text-sky-700 dark:group-hover:text-sky-400">
                  {area.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {area.shortDescription}
                </p>
                {area.objectives.length > 0 && (
                  <p className="mt-4 text-xs font-medium text-sky-700 dark:text-sky-400">
                    {area.objectives.length} research objective
                    {area.objectives.length > 1 ? "s" : ""} →
                  </p>
                )}
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
