import type { DataProvider } from "@/lib/data/repositories/interfaces";
import { createMockDataProvider } from "@/lib/data/providers/mock";
import { getSupabaseClient, getSupabaseAdminClient } from "@/lib/supabase/client";
import type {
  Publication,
  Person,
  Project,
  NewsItem,
  ResearchArea,
} from "@/types";

/**
 * Supabase-backed DataProvider.
 * Falls back gracefully to the mock seed data if a table is empty or not yet migrated.
 */
export function createSupabaseDataProvider(): DataProvider {
  const mock = createMockDataProvider();
  const sb = getSupabaseClient();
  const sbAdmin = getSupabaseAdminClient();

  return {
    ...mock,

    publications: {
      ...mock.publications,
      async getAll() {
        const { data, error } = await sbAdmin
          .from("publications")
          .select("*")
          .order("year", { ascending: false });
        if (error || !data || data.length === 0) return mock.publications.getAll();
        return data.map((row) => ({
          id: row.id,
          title: row.title,
          slug: row.slug,
          authors: row.authors ?? [],
          year: row.year,
          type: row.type,
          venue: row.venue,
          quartile: row.quartile ?? undefined,
          impactFactor: row.impact_factor ?? undefined,
          volume: row.volume ?? undefined,
          issue: row.issue ?? undefined,
          pages: row.pages ?? undefined,
          publisher: row.publisher ?? undefined,
          doi: row.doi ?? undefined,
          url: row.url ?? undefined,
          abstract: row.abstract ?? undefined,
          graphicalAbstract: row.graphical_abstract ?? undefined,
          pdfUrl: row.pdf_url ?? undefined,
          keywords: row.keywords ?? [],
          researchAreaId: row.research_area_id ?? undefined,
          researchAreaTitle: row.research_area_title ?? undefined,
          featured: Boolean(row.featured),
          publicationDate: row.publication_date ?? undefined,
          isPlaceholder: false,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
        })) as Publication[];
      },
      async create(input) {
        const now = new Date().toISOString();
        const id = `pub-${Date.now()}`;
        const { data, error } = await sbAdmin
          .from("publications")
          .insert({
            id,
            title: input.title,
            slug: input.slug,
            authors: input.authors,
            year: input.year,
            type: input.type,
            venue: input.venue,
            quartile: input.quartile ?? null,
            impact_factor: input.impactFactor ?? null,
            volume: input.volume ?? null,
            issue: input.issue ?? null,
            pages: input.pages ?? null,
            publisher: input.publisher ?? null,
            doi: input.doi ?? null,
            url: input.url ?? null,
            abstract: input.abstract ?? null,
            graphical_abstract: input.graphicalAbstract ?? null,
            pdf_url: input.pdfUrl ?? null,
            keywords: input.keywords ?? [],
            research_area_id: input.researchAreaId ?? null,
            research_area_title: input.researchAreaTitle ?? null,
            featured: Boolean(input.featured),
            status: "published",
            publication_date: input.publicationDate ?? null,
            created_at: now,
            updated_at: now,
          })
          .select()
          .single();
        if (error || !data) return mock.publications.create(input);
        return { ...input, id: data.id, createdAt: data.created_at, updatedAt: data.updated_at };
      },
      async delete(id) {
        const { error } = await sbAdmin.from("publications").delete().eq("id", id);
        if (error) return mock.publications.delete(id);
        return true;
      },
    },

    people: {
      ...mock.people,
      async getAll() {
        const { data, error } = await sb
          .from("people")
          .select("*")
          .order("display_order", { ascending: true });
        if (error || !data || data.length === 0) return mock.people.getAll();
        return data.map((row) => ({
          id: row.id,
          fullName: row.full_name,
          slug: row.slug,
          roleCategory: row.role_category,
          designation: row.designation,
          department: row.department,
          institution: row.institution,
          bio: row.bio,
          researchInterests: row.research_interests ?? [],
          email: row.email ?? undefined,
          photoUrl: row.photo_url ?? undefined,
          googleScholarUrl: row.google_scholar_url ?? undefined,
          orcidUrl: row.orcid_url ?? undefined,
          researchgateUrl: row.researchgate_url ?? undefined,
          githubUrl: row.github_url ?? undefined,
          linkedinUrl: row.linkedin_url ?? undefined,
          websiteUrl: row.website_url ?? undefined,
          displayOrder: row.display_order,
          featured: Boolean(row.featured),
          visible: Boolean(row.visible),
          isPlaceholder: false,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
        })) as unknown as Person[];
      },
    },

    research: {
      ...mock.research,
      async getAll() {
        const { data, error } = await sb
          .from("research_areas")
          .select("*")
          .order("display_order", { ascending: true });
        if (error || !data || data.length === 0) return mock.research.getAll();
        return data.map((row) => ({
          id: row.id,
          title: row.title,
          slug: row.slug,
          shortDescription: row.short_description,
          fullDescription: row.full_description,
          objectives: row.objectives ?? [],
          displayOrder: row.display_order,
          visible: Boolean(row.visible),
          isPlaceholder: false,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
        })) as unknown as ResearchArea[];
      },
    },

    projects: {
      ...mock.projects,
      async getAll() {
        const { data, error } = await sb
          .from("research_projects")
          .select("*")
          .order("created_at", { ascending: false });
        if (error || !data || data.length === 0) return mock.projects.getAll();
        return data.map((row) => ({
          id: row.id,
          title: row.title,
          slug: row.slug,
          description: row.description,
          objectives: row.objectives ?? [],
          researchAreaId: row.research_area_id ?? undefined,
          researchAreaTitle: row.research_area_title ?? undefined,
          status: row.status,
          startDate: row.start_date ?? undefined,
          endDate: row.end_date ?? undefined,
          principalInvestigator: row.principal_investigator,
          teamMemberIds: [],
          collaborators: [],
          fundingOrganization: row.funding_organization ?? undefined,
          imageUrl: row.image_url ?? undefined,
          publicationIds: [],
          resourceIds: [],
          featured: Boolean(row.featured),
          isPlaceholder: false,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
        })) as Project[];
      },
    },

    news: {
      ...mock.news,
      async getAll() {
        const { data, error } = await sb
          .from("news")
          .select("*")
          .order("publication_date", { ascending: false });
        if (error || !data || data.length === 0) return mock.news.getAll();
        return data.map((row) => ({
          id: row.id,
          title: row.title,
          slug: row.slug,
          excerpt: row.excerpt,
          content: row.content,
          category: row.category,
          publicationDate: row.publication_date,
          author: row.author,
          imageUrl: row.image_url ?? undefined,
          relatedPersonIds: [],
          relatedProjectIds: [],
          featured: Boolean(row.featured),
          published: Boolean(row.published),
          isPlaceholder: false,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
        })) as NewsItem[];
      },
    },
  };
}
