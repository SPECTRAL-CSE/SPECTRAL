import { z } from "zod";

export const personSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  slug: z.string().min(2).optional(),
  photoUrl: z.string().optional(),
  designation: z.string().min(2, "Designation is required"),
  academicPosition: z.string().min(2, "Academic position is required"),
  category: z.enum([
    "founder_pi",
    "faculty",
    "current_ra",
    "previous_ra",
    "undergraduate",
    "graduate",
    "alumni",
  ]),
  biography: z.string().min(10, "Biography is required"),
  researchInterests: z.array(z.string()).default([]),
  education: z.array(z.string()).default([]),
  joiningDate: z.string().optional(),
  leavingDate: z.string().optional(),
  currentInstitution: z.string().optional(),
  currentPosition: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  isEmailPublic: z.boolean().default(false),
  googleScholarUrl: z.string().url().optional().or(z.literal("")),
  orcidUrl: z.string().url().optional().or(z.literal("")),
  linkedinUrl: z.string().url().optional().or(z.literal("")),
  githubUrl: z.string().url().optional().or(z.literal("")),
  personalWebsite: z.string().url().optional().or(z.literal("")),
  publicationIds: z.array(z.string()).default([]),
  projectIds: z.array(z.string()).default([]),
  displayOrder: z.number().int().default(0),
  featured: z.boolean().default(false),
  visible: z.boolean().default(true),
  isPlaceholder: z.boolean().optional(),
});

export const publicationSchema = z.object({
  title: z.string().min(3, "Title is required"),
  slug: z.string().min(2).optional(),
  authors: z
    .array(
      z.object({
        name: z.string().min(1),
        personSlug: z.string().optional(),
      })
    )
    .min(1, "At least one author is required"),
  year: z.coerce.number().int().min(1900).max(2100),
  type: z.enum(["journal", "conference", "book_chapter", "preprint", "other"]),
  venue: z.string().min(2, "Journal or conference name is required"),
  volume: z.string().optional(),
  issue: z.string().optional(),
  pages: z.string().optional(),
  publisher: z.string().optional(),
  doi: z.string().optional(),
  abstract: z.string().optional().default(""),
  keywords: z.array(z.string()).default([]),
  researchAreaId: z.string().optional(),
  researchAreaTitle: z.string().optional(),
  relatedProjectIds: z.array(z.string()).default([]),
  publicationUrl: z.string().optional(),
  pdfUrl: z.string().optional(),
  bibtex: z.string().optional(),
  featured: z.boolean().default(false),
  publicationDate: z.string().optional(),
  isPlaceholder: z.boolean().optional(),
});

export const researchAreaSchema = z.object({
  title: z.string().min(2, "Title is required"),
  slug: z.string().min(2).optional(),
  shortDescription: z.string().min(10, "Short description is required"),
  description: z.string().min(2, "Description is required"),
  objectives: z.array(z.string()).default([]),
  imageUrl: z.string().optional(),
  relatedProjectIds: z.array(z.string()).default([]),
  relatedPublicationIds: z.array(z.string()).default([]),
  relatedPersonIds: z.array(z.string()).default([]),
  displayOrder: z.number().int().default(0),
  featured: z.boolean().default(false),
  isPlaceholder: z.boolean().optional(),
});

export const projectSchema = z.object({
  title: z.string().min(2, "Title is required"),
  slug: z.string().min(2).optional(),
  description: z.string().min(2, "Description is required"),
  objectives: z.array(z.string()).default([]),
  researchAreaId: z.string().optional(),
  researchAreaTitle: z.string().optional(),
  status: z.enum(["ongoing", "completed", "proposed", "collaborative"]),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  principalInvestigator: z.string().optional(),
  teamMemberIds: z.array(z.string()).default([]),
  collaborators: z.array(z.string()).default([]),
  fundingOrganization: z.string().optional(),
  fundingInfo: z.string().optional(),
  imageUrl: z.string().optional(),
  publicationIds: z.array(z.string()).default([]),
  resourceIds: z.array(z.string()).default([]),
  projectWebsite: z.string().url().optional().or(z.literal("")),
  featured: z.boolean().default(false),
  isPlaceholder: z.boolean().optional(),
});

export const resourceSchema = z.object({
  title: z.string().min(2, "Title is required"),
  slug: z.string().min(2).optional(),
  description: z.string().min(2, "Description is required"),
  category: z.enum([
    "datasets",
    "source_code",
    "pretrained_models",
    "research_tools",
    "benchmarks",
    "educational",
  ]),
  researchAreaId: z.string().optional(),
  researchAreaTitle: z.string().optional(),
  repositoryUrl: z.string().optional(),
  downloadUrl: z.string().optional(),
  documentationUrl: z.string().optional(),
  license: z.string().optional(),
  authors: z
    .union([
      z.array(z.string()),
      z.string().transform((s) =>
        s
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean)
      ),
    ])
    .default([]),
  publicationReference: z.string().optional(),
  datePublished: z.string().optional(),
  isPlaceholder: z.boolean().optional(),
});

export const newsSchema = z.object({
  title: z.string().min(3, "Title is required"),
  slug: z.string().min(2).optional(),
  excerpt: z.string().optional().default(""),
  content: z.string().optional().default(""),
  featuredImage: z.string().optional(),
  category: z.enum([
    "publications",
    "awards",
    "conferences",
    "workshops",
    "research_activities",
    "announcements",
    "lab_events",
  ]),
  publicationDate: z.string().optional(),
  author: z.string().optional().default("SPECTRAL"),
  relatedPersonIds: z.array(z.string()).default([]),
  relatedProjectIds: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  isPlaceholder: z.boolean().optional(),
});

export const opportunitySchema = z.object({
  title: z.string().min(2, "Title is required"),
  description: z.string().min(2, "Description is required"),
  type: z.enum([
    "undergraduate",
    "research_assistant",
    "thesis",
    "graduate",
  ]),
  requirements: z
    .union([
      z.array(z.string()),
      z.string().transform((s) =>
        s
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean)
      ),
    ])
    .default([]),
  applicationInstructions: z.string().min(5),
  deadline: z.string().optional(),
  status: z.enum(["open", "closed"]),
  contactEmail: z.string().email("Valid contact email is required"),
  isPlaceholder: z.boolean().optional(),
});

export const contactFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  subject: z.string().min(3, "Subject must be at least 3 characters"),
  message: z.string().min(10, "Message must be at least 10 characters"),
  honeypot: z.string().max(0).optional(),
});

export const opportunityApplicationSchema = z.object({
  opportunityId: z.string().optional(),
  fullName: z.string().min(2, "Full name is required"),
  email: z.string().email("Valid email is required"),
  institution: z.string().min(2, "Academic institution is required"),
  degreeProgram: z.string().min(2, "Degree or program is required"),
  researchInterests: z.string().min(5, "Research interests are required"),
  cvFileName: z.string().optional(),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

export const loginSchema = z.object({
  email: z.string().email("Valid email is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const adminUserCreateSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["super_admin", "lab_manager", "research_assistant"]),
  active: z.boolean().default(true),
});
