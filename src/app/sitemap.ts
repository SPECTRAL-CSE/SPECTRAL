import type { MetadataRoute } from "next";

export const dynamic = "force-static";
import { env } from "@/lib/config/env";
import { getDataProvider } from "@/lib/data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const db = getDataProvider();

  const [people, publications, projects, research, news] = await Promise.all([
    db.people.getAll(),
    db.publications.getAll(),
    db.projects.getAll(),
    db.research.getAll(),
    db.news.getAll(),
  ]);

  const staticRoutes = [
    "",
    "/about",
    "/people",
    "/research",
    "/publications",
    "/projects",
    "/resources",
    "/news",
    "/join-us",
    "/contact",
    "/search",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
  }));

  const dynamicRoutes = [
    ...people
      .filter((p) => p.visible)
      .map((p) => ({
        url: `${baseUrl}/people/${p.slug}`,
        lastModified: new Date(p.updatedAt),
      })),
    ...publications.map((p) => ({
      url: `${baseUrl}/publications/${p.slug}`,
      lastModified: new Date(p.updatedAt),
    })),
    ...projects.map((p) => ({
      url: `${baseUrl}/projects/${p.slug}`,
      lastModified: new Date(p.updatedAt),
    })),
    ...research.map((r) => ({
      url: `${baseUrl}/research/${r.slug}`,
      lastModified: new Date(r.updatedAt),
    })),
    ...news
      .filter((n) => n.published)
      .map((n) => ({
        url: `${baseUrl}/news/${n.slug}`,
        lastModified: new Date(n.updatedAt),
      })),
  ];

  return [...staticRoutes, ...dynamicRoutes];
}
