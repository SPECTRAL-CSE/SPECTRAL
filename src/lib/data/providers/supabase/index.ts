import type { DataProvider } from "@/lib/data/repositories/interfaces";
import { createMockDataProvider } from "@/lib/data/providers/mock";
import { getSupabaseClient, getSupabaseAdminClient } from "@/lib/supabase/client";
import type {
  Publication,
  Person,
  Project,
  NewsItem,
  ResearchArea,
  Resource,
  Opportunity,
} from "@/types";

/**
 * Supabase-backed DataProvider.
 * Reads from Supabase (falling back to initial seed data if a table is empty),
 * and writes directly to Supabase via sbAdmin (throwing on error so failures are never silent).
 */
const mapRoleCategory = (cat?: string): string => {
  if (cat === "founder_pi" || cat === "pi") return "pi";
  if (cat === "faculty" || cat === "advisor") return "advisor";
  if (cat === "undergraduate" || cat === "graduate" || cat === "student") return "student";
  if (cat === "alumni") return "alumni";
  return "researcher";
};

export function createSupabaseDataProvider(): DataProvider {
  const mock = createMockDataProvider();
  const sb = getSupabaseClient();
  const sbAdmin = getSupabaseAdminClient();

  return {
    ...mock,

    publications: {
      ...mock.publications,
      async getAll() {
        const seed = await mock.publications.getAll();
        const { data, error } = await sb
          .from("publications")
          .select("*")
          .order("created_at", { ascending: false });
        if (error || !data || data.length === 0) return seed;
        const dbRows = data.map((row) => ({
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
        const dbIds = new Set(dbRows.map((r) => r.id));
        return [...dbRows, ...seed.filter((s) => !dbIds.has(s.id))];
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
        if (error || !data) throw new Error(error?.message || "Failed to create publication");
        return { ...input, id: data.id, createdAt: data.created_at, updatedAt: data.updated_at };
      },
      async update(id, input) {
        const { data, error } = await sbAdmin
          .from("publications")
          .update({
            ...(input.title !== undefined ? { title: input.title } : {}),
            ...(input.slug !== undefined ? { slug: input.slug } : {}),
            ...(input.authors !== undefined ? { authors: input.authors } : {}),
            ...(input.year !== undefined ? { year: input.year } : {}),
            ...(input.type !== undefined ? { type: input.type } : {}),
            ...(input.venue !== undefined ? { venue: input.venue } : {}),
            ...(input.quartile !== undefined ? { quartile: input.quartile } : {}),
            ...(input.impactFactor !== undefined ? { impact_factor: input.impactFactor } : {}),
            ...(input.doi !== undefined ? { doi: input.doi } : {}),
            ...(input.url !== undefined ? { url: input.url } : {}),
            ...(input.abstract !== undefined ? { abstract: input.abstract } : {}),
            ...(input.pdfUrl !== undefined ? { pdf_url: input.pdfUrl } : {}),
            ...(input.featured !== undefined ? { featured: input.featured } : {}),
            updated_at: new Date().toISOString(),
          })
          .eq("id", id)
          .select()
          .single();
        if (error || !data) throw new Error(error?.message || "Failed to update publication");
        return data as unknown as Publication;
      },
      async delete(id) {
        const { error } = await sbAdmin.from("publications").delete().eq("id", id);
        if (error) throw new Error(error.message);
        return true;
      },
    },

    people: {
      ...mock.people,
      async getAll() {
        const seed = await mock.people.getAll();
        const { data, error } = await sb
          .from("people")
          .select("*")
          .order("created_at", { ascending: false });
        if (error || !data || data.length === 0) return seed;
        const dbRows = data.map((row) => {
          const seedMatch = seed.find((s) => s.id === row.id);
          return {
            ...(seedMatch ?? {}),
            id: row.id,
            fullName: row.full_name || seedMatch?.fullName || "",
            slug: row.slug || seedMatch?.slug || row.id,
            category: seedMatch?.category ?? (row.role_category === "pi" ? "founder_pi" : row.role_category === "advisor" ? "faculty" : row.role_category === "student" ? "undergraduate" : row.role_category === "alumni" ? "alumni" : "current_ra"),
            designation: row.designation || seedMatch?.designation || "",
            academicPosition: seedMatch?.academicPosition || row.designation || "",
            biography: row.bio || seedMatch?.biography || "",
            researchInterests: (row.research_interests && row.research_interests.length > 0) ? row.research_interests : (seedMatch?.researchInterests ?? []),
            education: seedMatch?.education ?? [],
            email: row.email ?? seedMatch?.email,
            photoUrl: row.photo_url ?? seedMatch?.photoUrl,
            googleScholarUrl: row.google_scholar_url ?? seedMatch?.googleScholarUrl,
            orcidUrl: row.orcid_url ?? seedMatch?.orcidUrl,
            githubUrl: row.github_url ?? seedMatch?.githubUrl,
            linkedinUrl: row.linkedin_url ?? seedMatch?.linkedinUrl,
            displayOrder: row.display_order ?? seedMatch?.displayOrder ?? 0,
            featured: Boolean(row.featured ?? seedMatch?.featured),
            visible: row.visible ?? seedMatch?.visible ?? true,
            isPlaceholder: false,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
          };
        }) as unknown as Person[];
        const dbIds = new Set(dbRows.map((r) => r.id));
        return [...dbRows, ...seed.filter((s) => !dbIds.has(s.id))];
      },
      async create(input) {
        const now = new Date().toISOString();
        const id = `person-${Date.now()}`;
        const { data, error } = await sbAdmin
          .from("people")
          .insert({
            id,
            full_name: input.fullName,
            slug: input.slug,
            role_category: mapRoleCategory(input.category),
            designation: input.designation,
            department: "Department of CSE",
            institution: "Pabna University of Science and Technology (PUST)",
            bio: input.biography || "",
            research_interests: input.researchInterests ?? [],
            email: input.email ?? null,
            photo_url: input.photoUrl ?? null,
            google_scholar_url: input.googleScholarUrl ?? null,
            orcid_url: input.orcidUrl ?? null,
            researchgate_url: null,
            github_url: input.githubUrl ?? null,
            linkedin_url: input.linkedinUrl ?? null,
            website_url: null,
            display_order: input.displayOrder ?? 0,
            featured: Boolean(input.featured),
            visible: input.visible ?? true,
            created_at: now,
            updated_at: now,
          })
          .select()
          .single();
        if (error || !data) throw new Error(error?.message || "Failed to create person");
        return { ...input, id: data.id, createdAt: data.created_at, updatedAt: data.updated_at } as unknown as Person;
      },
      async update(id, input) {
        const seedList = await mock.people.getAll();
        const existing = seedList.find((p) => p.id === id);
        const now = new Date().toISOString();
        const { data, error } = await sbAdmin
          .from("people")
          .upsert(
            {
              id,
              full_name: input.fullName ?? existing?.fullName ?? "Member",
              slug: input.slug ?? existing?.slug ?? id,
              role_category: mapRoleCategory(input.category ?? existing?.category),
              designation: input.designation ?? existing?.designation ?? "Researcher",
              department: "Department of CSE",
              institution: "Pabna University of Science and Technology (PUST)",
              bio: input.biography ?? existing?.biography ?? "",
              research_interests: input.researchInterests ?? existing?.researchInterests ?? [],
              email: input.email ?? existing?.email ?? null,
              photo_url: input.photoUrl ?? existing?.photoUrl ?? null,
              google_scholar_url: input.googleScholarUrl ?? existing?.googleScholarUrl ?? null,
              orcid_url: input.orcidUrl ?? existing?.orcidUrl ?? null,
              github_url: input.githubUrl ?? existing?.githubUrl ?? null,
              linkedin_url: input.linkedinUrl ?? existing?.linkedinUrl ?? null,
              display_order: input.displayOrder ?? existing?.displayOrder ?? 0,
              featured: input.featured ?? existing?.featured ?? false,
              visible: input.visible ?? existing?.visible ?? true,
              updated_at: now,
            },
            { onConflict: "id" }
          )
          .select()
          .single();
        if (error || !data) throw new Error(error?.message || "Failed to update person");
        return data as unknown as Person;
      },
      async delete(id) {
        const { error } = await sbAdmin.from("people").delete().eq("id", id);
        if (error) throw new Error(error.message);
        return true;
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
        const seed = await mock.projects.getAll();
        const { data, error } = await sb
          .from("research_projects")
          .select("*")
          .order("created_at", { ascending: false });
        if (error || !data || data.length === 0) return seed;
        const dbRows = data.map((row) => ({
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
        const dbIds = new Set(dbRows.map((r) => r.id));
        return [...dbRows, ...seed.filter((s) => !dbIds.has(s.id))];
      },
      async create(input) {
        const now = new Date().toISOString();
        const id = `proj-${Date.now()}`;
        const { data, error } = await sbAdmin
          .from("research_projects")
          .insert({
            id,
            title: input.title,
            slug: input.slug,
            description: input.description,
            objectives: input.objectives ?? [],
            research_area_id: input.researchAreaId ?? null,
            research_area_title: input.researchAreaTitle ?? null,
            status: input.status || "ongoing",
            start_date: input.startDate ?? null,
            end_date: input.endDate ?? null,
            principal_investigator: input.principalInvestigator || "Dr. Md. Toukir Ahmed",
            funding_organization: input.fundingOrganization ?? null,
            image_url: (input as unknown as Record<string, unknown>).imageUrl ?? null,
            featured: Boolean(input.featured),
            published: true,
            created_at: now,
            updated_at: now,
          })
          .select()
          .single();
        if (error || !data) throw new Error(error?.message || "Failed to create project");
        return { ...input, id: data.id, createdAt: data.created_at, updatedAt: data.updated_at };
      },
      async delete(id) {
        const { error } = await sbAdmin.from("research_projects").delete().eq("id", id);
        if (error) throw new Error(error.message);
        return true;
      },
    },

    resources: {
      ...mock.resources,
      async getAll() {
        const seed = await mock.resources.getAll();
        const { data, error } = await sb
          .from("resources")
          .select("*")
          .order("created_at", { ascending: false });
        if (error || !data || data.length === 0) return seed;
        const dbRows = data.map((row) => ({
          id: row.id,
          title: row.title,
          slug: row.slug,
          description: row.description,
          category: row.category,
          researchAreaId: row.research_area_id ?? undefined,
          researchAreaTitle: row.research_area_title ?? undefined,
          repositoryUrl: row.repository_url ?? undefined,
          downloadUrl: row.download_url ?? undefined,
          documentationUrl: row.documentation_url ?? undefined,
          license: row.license ?? undefined,
          authors: row.authors ?? [],
          publicationReference: row.publication_reference ?? undefined,
          datePublished: row.date_published ?? undefined,
          isPlaceholder: false,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
        })) as Resource[];
        const dbIds = new Set(dbRows.map((r) => r.id));
        return [...dbRows, ...seed.filter((s) => !dbIds.has(s.id))];
      },
      async create(input) {
        const now = new Date().toISOString();
        const id = `res-${Date.now()}`;
        const { data, error } = await sbAdmin
          .from("resources")
          .insert({
            id,
            title: input.title,
            slug: input.slug,
            description: input.description,
            category: input.category,
            research_area_id: input.researchAreaId ?? null,
            research_area_title: input.researchAreaTitle ?? null,
            repository_url: input.repositoryUrl ?? null,
            download_url: input.downloadUrl ?? null,
            documentation_url: input.documentationUrl ?? null,
            license: input.license ?? null,
            authors: input.authors ?? [],
            publication_reference: input.publicationReference ?? null,
            date_published: input.datePublished ?? null,
            published: true,
            created_at: now,
            updated_at: now,
          })
          .select()
          .single();
        if (error || !data) throw new Error(error?.message || "Failed to create resource");
        return { ...input, id: data.id, createdAt: data.created_at, updatedAt: data.updated_at };
      },
      async delete(id) {
        const { error } = await sbAdmin.from("resources").delete().eq("id", id);
        if (error) throw new Error(error.message);
        return true;
      },
    },

    news: {
      ...mock.news,
      async getAll() {
        const seed = await mock.news.getAll();
        const { data, error } = await sb
          .from("news")
          .select("*")
          .order("created_at", { ascending: false });
        if (error || !data || data.length === 0) return seed;
        const dbRows = data.map((row) => ({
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
        const dbIds = new Set(dbRows.map((r) => r.id));
        return [...dbRows, ...seed.filter((s) => !dbIds.has(s.id))];
      },
      async create(input) {
        const now = new Date().toISOString();
        const id = `news-${Date.now()}`;
        const { data, error } = await sbAdmin
          .from("news")
          .insert({
            id,
            title: input.title,
            slug: input.slug,
            excerpt: input.excerpt || "",
            content: input.content || "",
            category: input.category || "announcements",
            publication_date: input.publicationDate || now.slice(0, 10),
            author: input.author || "SPECTRAL",
            image_url: (input as unknown as Record<string, unknown>).imageUrl ?? null,
            featured: Boolean(input.featured),
            published: input.published ?? true,
            created_at: now,
            updated_at: now,
          })
          .select()
          .single();
        if (error || !data) throw new Error(error?.message || "Failed to create news");
        return { ...input, id: data.id, createdAt: data.created_at, updatedAt: data.updated_at };
      },
      async delete(id) {
        const { error } = await sbAdmin.from("news").delete().eq("id", id);
        if (error) throw new Error(error.message);
        return true;
      },
    },

    opportunities: {
      ...mock.opportunities,
      async getAll() {
        const seed = await mock.opportunities.getAll();
        const { data, error } = await sb
          .from("opportunities")
          .select("*")
          .order("created_at", { ascending: false });
        if (error || !data || data.length === 0) return seed;
        const dbRows = data.map((row) => ({
          id: row.id,
          title: row.title,
          description: row.description,
          type: row.type,
          requirements: row.requirements ?? [],
          applicationInstructions: row.application_instructions,
          status: row.status,
          contactEmail: row.contact_email ?? undefined,
          isPlaceholder: false,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
        })) as Opportunity[];
        const dbIds = new Set(dbRows.map((r) => r.id));
        return [...dbRows, ...seed.filter((s) => !dbIds.has(s.id))];
      },
      async create(input) {
        const now = new Date().toISOString();
        const id = `opp-${Date.now()}`;
        const { data, error } = await sbAdmin
          .from("opportunities")
          .insert({
            id,
            title: input.title,
            description: input.description,
            type: input.type || "research_assistant",
            requirements: input.requirements ?? [],
            application_instructions: input.applicationInstructions || "",
            status: input.status || "open",
            contact_email: input.contactEmail ?? null,
            created_at: now,
            updated_at: now,
          })
          .select()
          .single();
        if (error || !data) throw new Error(error?.message || "Failed to create opportunity");
        return { ...input, id: data.id, createdAt: data.created_at, updatedAt: data.updated_at };
      },
      async delete(id) {
        const { error } = await sbAdmin.from("opportunities").delete().eq("id", id);
        if (error) throw new Error(error.message);
        return true;
      },
    },
  };
}
