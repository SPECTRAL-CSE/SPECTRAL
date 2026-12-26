import { getDataProvider } from "@/lib/data";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { PageTransition } from "@/components/layout/page-transition";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getDataProvider().settings.getSiteSettings();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader shortName={settings.labShortName} />
      <main className="flex-1 overflow-x-hidden pt-16">
        <PageTransition>{children}</PageTransition>
      </main>
      <SiteFooter settings={settings} />
    </div>
  );
}
