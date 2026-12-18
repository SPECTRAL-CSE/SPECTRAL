import Link from "next/link";
import Image from "next/image";
import type { SiteSettings } from "@/types";

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-800 bg-[#071426] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <div className="rounded-md bg-white/95 px-2 py-0.5">
                <Image
                  src="/logo/spectra-logo.png"
                  alt="SPECTRAL Logo"
                  width={120}
                  height={44}
                  unoptimized
                  className="h-8 w-auto object-contain"
                />
              </div>
              <div>
                <p className="text-xs text-slate-400">
                  {settings.department}
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300">
              {settings.labFullName}
            </p>
            <p className="mt-2 text-xs text-slate-400">
              {settings.university} · {settings.location}
            </p>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Navigation
            </h3>
            <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-slate-300 sm:grid-cols-3">
              <li>
                <Link href="/about" className="hover:text-sky-700 dark:hover:text-sky-400">
                  About
                </Link>
              </li>
              <li>
                <Link href="/members" className="hover:text-sky-700 dark:hover:text-sky-400">
                  Members
                </Link>
              </li>
              <li>
                <Link href="/research" className="hover:text-sky-700 dark:hover:text-sky-400">
                  Research Areas
                </Link>
              </li>
              <li>
                <Link href="/publications" className="hover:text-sky-700 dark:hover:text-sky-400">
                  Publications
                </Link>
              </li>
              <li>
                <Link href="/projects" className="hover:text-sky-700 dark:hover:text-sky-400">
                  Projects
                </Link>
              </li>
              <li>
                <Link href="/facilities" className="hover:text-sky-700 dark:hover:text-sky-400">
                  Facilities
                </Link>
              </li>
              <li>
                <Link href="/resources" className="hover:text-sky-700 dark:hover:text-sky-400">
                  Resources
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Connect
            </h3>
            <ul className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-400">
              <li>
                <Link href="/join-us" className="hover:text-sky-700 dark:hover:text-sky-400">
                  Join the Lab
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-sky-700 dark:hover:text-sky-400">
                  Contact Us
                </Link>
              </li>
              {settings.contactEmail && (
                <li>
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="hover:text-sky-700 dark:hover:text-sky-400"
                  >
                    {settings.contactEmail}
                  </a>
                </li>
              )}
              {settings.universityWebsite && (
                <li>
                  <a
                    href={settings.universityWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-sky-700 dark:hover:text-sky-400"
                  >
                    PUST Official Website
                  </a>
                </li>
              )}
              {settings.githubUrl && (
                <li>
                  <a
                    href={settings.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-sky-700 dark:hover:text-sky-400"
                  >
                    GitHub
                  </a>
                </li>
              )}
              {settings.googleScholarUrl && (
                <li>
                  <a
                    href={settings.googleScholarUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-sky-700 dark:hover:text-sky-400"
                  >
                    Google Scholar
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row dark:border-slate-800 dark:text-slate-400">
          <p>
            © {year} {settings.labShortName}, {settings.department}, {settings.university}.
          </p>
        </div>
      </div>
    </footer>
  );
}
