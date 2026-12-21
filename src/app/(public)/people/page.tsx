import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getDataProvider } from "@/lib/data";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Founder",
  description:
    "Founder & Principal Investigator of SPECTRAL - Dr. Md. Toukir Ahmed.",
};

export default async function FounderPage() {
  const founders = (await getDataProvider().people.getAll())
    .filter((p) => p.visible && p.category === "founder_pi")
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-8 dark:border-slate-800">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Founder & Principal Investigator
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Leadership of SPECTRAL, Department of CSE, Pabna University of Science and Technology.
        </p>
      </div>

      <div className="mt-10 space-y-8">
        {founders.map((person) => {
          return (
            <Card key={person.id} className="overflow-hidden">
              <div className="grid md:grid-cols-12">
                {person.photoUrl && (
                  <Link
                    href={`/people/${person.slug}`}
                    className="group relative block min-h-[380px] bg-slate-100 md:col-span-5 md:min-h-[500px] dark:bg-slate-800"
                  >
                    <Image
                      src={person.photoUrl}
                      alt={person.fullName}
                      fill
                      className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </Link>
                )}
                <div className="flex flex-col justify-center p-6 sm:p-10 md:col-span-7">
                  <Link href={`/people/${person.slug}`} className="group w-fit">
                    <h2 className="text-3xl font-bold tracking-tight text-slate-900 group-hover:text-sky-700 sm:text-4xl dark:text-slate-100 dark:group-hover:text-sky-400">
                      {person.fullName}
                    </h2>
                  </Link>
                  <p className="mt-2 text-lg font-semibold text-sky-700 sm:text-xl dark:text-sky-400">
                    {person.designation}
                  </p>
                  <p className="mt-1 text-base text-slate-500 dark:text-slate-400">
                    {person.academicPosition}
                  </p>
                  <div className="mt-4 h-0.5 w-28 bg-sky-600 dark:bg-sky-400" />
                  <p className="mt-5 text-justify text-base leading-relaxed text-slate-700 sm:text-lg dark:text-slate-300">
                    {person.biography}
                  </p>
                  {person.researchInterests.length > 0 && (
                    <div className="mt-6 flex flex-wrap gap-2">
                      {person.researchInterests.map((interest) => (
                        <Badge key={interest} variant="outline" className="px-3 py-1 text-xs">
                          {interest}
                        </Badge>
                      ))}
                    </div>
                  )}

                  <div className="mt-7 flex w-full flex-wrap items-center justify-between gap-4">
                    {/* LinkedIn */}
                    <a
                      href="https://www.linkedin.com/in/md-toukir-ahmed-phd"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="LinkedIn"
                      title="LinkedIn"
                      className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-slate-900 text-white transition-transform hover:scale-110 dark:bg-slate-100 dark:text-slate-900"
                    >
                      <span className="text-xl font-bold leading-none tracking-tight">in</span>
                    </a>

                    {/* Google Scholar */}
                    <a
                      href="https://scholar.google.com/citations?user=mSZMgVgAAAAJ&hl=en&oi=ao"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Google Scholar"
                      title="Google Scholar"
                      className="inline-flex h-11 w-11 items-center justify-center rounded-md transition-transform hover:scale-110"
                    >
                      <svg viewBox="0 0 48 48" className="h-11 w-11" aria-hidden="true">
                        <path
                          fill="currentColor"
                          className="text-slate-900 dark:text-slate-100"
                          d="M24 6 4 17l20 11 16-8.8V31h4V17L24 6zm-10 17.5V32c0 4.4 4.5 8 10 8s10-3.6 10-8v-8.5L24 29l-10-5.5z"
                        />
                      </svg>
                    </a>

                    {/* ResearchGate */}
                    <a
                      href="https://www.researchgate.net/profile/Md-Toukir-Ahmed-2"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="ResearchGate"
                      title="ResearchGate"
                      className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-slate-900 text-white transition-transform hover:scale-110 dark:bg-slate-100 dark:text-slate-900"
                    >
                      <span className="font-serif text-lg font-bold leading-none">
                        R<sup className="text-[11px]">G</sup>
                      </span>
                    </a>

                    {/* Scopus */}
                    <a
                      href="https://www.scopus.com/authid/detail.uri?authorId=57679639500&origin=resultslist"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Scopus"
                      title="Scopus"
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#e9711c] text-white transition-transform hover:scale-110"
                    >
                      <span className="text-base font-semibold tracking-tight">SC</span>
                    </a>

                    {/* Web of Science */}
                    <a
                      href="https://www.webofscience.com/wos/author/record/IAN-7044-2023"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Web of Science"
                      title="Web of Science"
                      className="inline-flex h-11 w-11 items-center justify-center transition-transform hover:scale-110"
                    >
                      <svg viewBox="0 0 48 48" className="h-11 w-11" aria-hidden="true">
                        <path fill="#5E33BF" d="M24 6c7.2 0 13.4 4.2 16.3 10.3L24 24V6z" />
                        <path fill="#111827" d="M8 24c0-5.5 2.8-10.4 7-13.3L20 24l-5 13.3C10.8 34.4 8 29.5 8 24z" />
                        <path fill="#16A34A" d="M24 42c7.2 0 13.4-4.2 16.3-10.3L24 24v18z" />
                      </svg>
                    </a>

                    {/* ORCID */}
                    <a
                      href="https://orcid.org/0000-0003-1968-4564"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="ORCID"
                      title="ORCID"
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#a6ce39] text-white transition-transform hover:scale-110"
                    >
                      <span className="text-lg font-bold leading-none">iD</span>
                    </a>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
