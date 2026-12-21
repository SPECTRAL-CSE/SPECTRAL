export type PersonCategory =
  | "founder_pi"
  | "faculty"
  | "current_ra"
  | "previous_ra"
  | "undergraduate"
  | "graduate"
  | "alumni";

export const PERSON_CATEGORY_LABELS: Record<PersonCategory, string> = {
  founder_pi: "Founder / Principal Investigator",
  faculty: "Faculty Members",
  current_ra: "Current Research Assistants",
  previous_ra: "Previous Research Assistants",
  undergraduate: "Undergraduate Researchers",
  graduate: "Graduate Researchers",
  alumni: "Alumni",
};

export interface Person {
  id: string;
  fullName: string;
  slug: string;
  photoUrl?: string;
  designation: string;
  academicPosition: string;
  category: PersonCategory;
  biography: string;
  researchInterests: string[];
  education: string[];
  joiningDate?: string;
  leavingDate?: string;
  currentInstitution?: string;
  currentPosition?: string;
  email?: string;
  isEmailPublic: boolean;
  googleScholarUrl?: string;
  orcidUrl?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  personalWebsite?: string;
  publicationIds: string[];
  projectIds: string[];
  displayOrder: number;
  featured: boolean;
  visible: boolean;
  isPlaceholder?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type PublicationType =
  | "journal"
  | "conference"
  | "book_chapter"
  | "preprint"
  | "other";

export const PUBLICATION_TYPE_LABELS: Record<PublicationType, string> = {
  journal: "Journal Article",
  conference: "Conference Papers",
  book_chapter: "Book Chapters",
  preprint: "Preprints",
  other: "Other Publications",
};

export interface PublicationAuthor {
  name: string;
  personSlug?: string;
}

export interface Publication {
  id: string;
  title: string;
  slug: string;
  authors: PublicationAuthor[];
  year: number;
  type: PublicationType;
  venue: string;
  quartile?: "Q1" | "Q2" | "Q3" | "Q4";
  impactFactor?: string;
  volume?: string;
  issue?: string;
  pages?: string;
  publisher?: string;
  doi?: string;
  url?: string;
  abstract?: string;
  graphicalAbstract?: string;
  keywords: string[];
  researchAreaId?: string;
  researchAreaTitle?: string;
  relatedProjectIds?: string[];
  publicationUrl?: string;
  pdfUrl?: string;
  bibtex?: string;
  featured: boolean;
  publicationDate: string;
  isPlaceholder?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ResearchArea {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  objectives: string[];
  imageUrl?: string;
  relatedProjectIds?: string[];
  relatedPublicationIds: string[];
  relatedPersonIds: string[];
  displayOrder: number;
  featured: boolean;
  isPlaceholder?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ProjectStatus =
  | "ongoing"
  | "completed"
  | "proposed"
  | "collaborative";

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  ongoing: "Ongoing",
  completed: "Completed",
  proposed: "Proposed",
  collaborative: "Collaborative",
};

export interface Project {
  id: string;
  title: string;
  slug: string;
  description: string;
  objectives: string[];
  researchAreaId?: string;
  researchAreaTitle?: string;
  status: ProjectStatus;
  startDate?: string;
  endDate?: string;
  principalInvestigator?: string;
  teamMemberIds: string[];
  collaborators: string[];
  fundingOrganization?: string;
  fundingInfo?: string;
  imageUrl?: string;
  publicationIds: string[];
  resourceIds: string[];
  projectWebsite?: string;
  featured: boolean;
  isPlaceholder?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ResourceCategory =
  | "datasets"
  | "source_code"
  | "pretrained_models"
  | "research_tools"
  | "benchmarks"
  | "educational";

export const RESOURCE_CATEGORY_LABELS: Record<ResourceCategory, string> = {
  datasets: "Datasets",
  source_code: "Source Code",
  pretrained_models: "Pretrained Models",
  research_tools: "Research Tools",
  benchmarks: "Benchmark Resources",
  educational: "Educational Materials",
};

export interface Resource {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: ResourceCategory;
  researchAreaId?: string;
  researchAreaTitle?: string;
  repositoryUrl?: string;
  downloadUrl?: string;
  documentationUrl?: string;
  license?: string;
  authors: string[];
  publicationReference?: string;
  datePublished: string;
  isPlaceholder?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type NewsCategory =
  | "publications"
  | "awards"
  | "conferences"
  | "workshops"
  | "research_activities"
  | "announcements"
  | "lab_events";

export const NEWS_CATEGORY_LABELS: Record<NewsCategory, string> = {
  publications: "Publications",
  awards: "Awards",
  conferences: "Conferences",
  workshops: "Workshops",
  research_activities: "Research Activities",
  announcements: "Announcements",
  lab_events: "Lab Events",
};

export interface NewsItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featuredImage?: string;
  category: NewsCategory;
  publicationDate: string;
  author: string;
  relatedPersonIds: string[];
  relatedProjectIds?: string[];
  featured: boolean;
  published: boolean;
  isPlaceholder?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type OpportunityType =
  | "undergraduate"
  | "research_assistant"
  | "thesis"
  | "graduate";

export const OPPORTUNITY_TYPE_LABELS: Record<OpportunityType, string> = {
  undergraduate: "Undergraduate Research",
  research_assistant: "Research Assistant",
  thesis: "Thesis Opportunity",
  graduate: "Graduate Research",
};

export interface Opportunity {
  id: string;
  title: string;
  description: string;
  type: OpportunityType;
  requirements: string[];
  applicationInstructions: string;
  deadline?: string;
  status: "open" | "closed";
  contactEmail: string;
  isPlaceholder?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OpportunityApplication {
  id: string;
  opportunityId?: string;
  fullName: string;
  email: string;
  institution: string;
  degreeProgram: string;
  researchInterests: string;
  cvFileName?: string;
  message: string;
  submittedAt: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  submittedAt: string;
}

export interface AboutContent {
  overview: string;
  vision: string;
  mission: string;
  researchPhilosophy: string;
  researchMethodology: string;
  interdisciplinaryApproach: string;
  institutionalAffiliation: string;
  labHistory: string;
  infrastructure: string;
  updatedAt: string;
}

export interface SiteSettings {
  labFullName: string;
  labShortName: string;
  department: string;
  university: string;
  location: string;
  address: string;
  contactEmail: string;
  universityWebsite: string;
  googleMapsEmbedUrl: string;
  googleScholarUrl?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  heroHeadline: string;
  heroSubheadline: string;
  showStatistics: boolean;
  enableApplicationForm: boolean;
  updatedAt: string;
}

export type AdminRole = "super_admin" | "lab_manager" | "research_assistant";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: AdminRole;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
}
