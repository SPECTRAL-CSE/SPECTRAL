import type { Metadata } from "next";
import Image from "next/image";
import { ArrowRight, Building2, Globe, Mail, MapPin } from "lucide-react";
import { getDataProvider } from "@/lib/data";
import { ContactForm } from "@/components/forms/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact SPECTRAL at the Department of Computer Science and Engineering, Pabna University of Science and Technology.",
};

export default async function ContactPage() {
  const settings = await getDataProvider().settings.getSiteSettings();

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="border-b border-slate-200 bg-gradient-to-b from-slate-50/80 to-white py-12 dark:border-slate-800 dark:from-slate-900/40 dark:to-slate-950 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-sky-700 dark:text-sky-400">
            SPECTRAL · {settings.department}
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl dark:text-slate-100">
            Get in Touch
          </h1>
          <p className="mt-4 max-w-2xl text-base font-medium leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
            Connect with SPECTRAL for Research Collaboration, Academic Inquiries, and Scientific Engagement.
          </p>
        </div>
      </section>

      {/* 2. Contact Information & Form */}
      <section id="contact-form" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-lg border border-slate-200/90 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Laboratory Information
              </h2>
              <div className="mt-4 space-y-4 text-sm text-slate-600 dark:text-slate-300">
                <div className="flex items-start gap-2.5">
                  <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-slate-100">
                      {settings.department}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {settings.labFullName}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                  <span>{settings.address}</span>
                </div>

                {settings.contactEmail && (
                  <div className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4 shrink-0 text-sky-600" />
                    <a
                      href={`mailto:${settings.contactEmail}`}
                      className="hover:text-sky-700 dark:hover:text-sky-400"
                    >
                      {settings.contactEmail}
                    </a>
                  </div>
                )}

                {settings.universityWebsite && (
                  <div className="flex items-center gap-2.5">
                    <Globe className="h-4 w-4 shrink-0 text-sky-600" />
                    <a
                      href={settings.universityWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-sky-700 dark:hover:text-sky-400"
                    >
                      {settings.university}
                    </a>
                  </div>
                )}
              </div>
            </div>

            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
              <Image
                src="/images/pust-campus.jpeg"
                alt="Pabna University of Science and Technology (PUST)"
                fill
                unoptimized
                className="object-cover"
              />
            </div>

            {settings.googleMapsEmbedUrl && (
              <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
                <iframe
                  src={settings.googleMapsEmbedUrl}
                  width="100%"
                  height="220"
                  loading="lazy"
                  title="Laboratory Location Map"
                  className="border-0"
                />
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-lg border border-slate-200/90 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900/70">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Send a Message
              </h2>
              <div className="mt-4">
                <ContactForm />
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
