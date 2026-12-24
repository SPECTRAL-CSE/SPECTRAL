"use client";

import { CrudManager } from "@/components/admin/crud-manager";
import { PUBLICATION_TYPE_LABELS, type Publication } from "@/types";

export default function AdminPublicationsPage() {
  return (
    <CrudManager<Publication>
      title="Publications"
      description="Manage journal articles, conference papers, preprints, and book chapters."
      endpoint="/api/publications"
      columns={[
        { key: "title", label: "Title" },
        { key: "year", label: "Year" },
        {
          key: "type",
          label: "Type",
          render: (p) => PUBLICATION_TYPE_LABELS[p.type],
        },
        { key: "venue", label: "Venue" },
      ]}
      fields={[
        { key: "title", label: "Title", type: "text", required: true },
        {
          key: "authorsText",
          label: "Authors (comma-separated)",
          type: "text",
          required: true,
          placeholder: "Author One, Author Two",
        },
        { key: "year", label: "Year", type: "number", required: true },
        {
          key: "type",
          label: "Publication Type",
          type: "select",
          required: true,
          options: Object.entries(PUBLICATION_TYPE_LABELS).map(([value, label]) => ({
            value,
            label,
          })),
        },
        { key: "venue", label: "Journal / Conference", type: "text", required: true },
        {
          key: "quartile",
          label: "Quartile",
          type: "select",
          options: [
            { value: "Q1", label: "Q1" },
            { value: "Q2", label: "Q2" },
            { value: "Q3", label: "Q3" },
            { value: "Q4", label: "Q4" },
          ],
        },
        { key: "volume", label: "Volume", type: "text" },
        { key: "issue", label: "Issue", type: "text" },
        { key: "pages", label: "Pages", type: "text" },
        { key: "doi", label: "DOI", type: "text" },
        { key: "abstract", label: "Abstract", type: "textarea", required: true },
        { key: "keywords", label: "Keywords (comma-separated)", type: "tags" },
        { key: "publicationUrl", label: "Publication URL", type: "text" },
        { key: "pdfUrl", label: "PDF URL", type: "text" },
        { key: "graphicalAbstract", label: "Graphical / Visual Abstract Image", type: "image" },
        { key: "bibtex", label: "BibTeX (optional)", type: "textarea" },
        { key: "publicationDate", label: "Publication Date (YYYY-MM-DD)", type: "text", required: true },
        { key: "featured", label: "Featured", type: "checkbox" },
      ]}
      defaultValues={{
        title: "",
        authorsText: "",
        year: new Date().getFullYear(),
        type: "journal",
        quartile: "Q1",
        venue: "",
        abstract: "",
        keywords: [],
        publicationDate: new Date().toISOString().slice(0, 10),
        featured: false,
      }}
      transformBeforeSave={(vals) => {
        const authors = String(vals.authorsText || "")
          .split(",")
          .map((name) => name.trim())
          .filter(Boolean)
          .map((name) => ({ name }));
        return { ...vals, authors };
      }}
    />
  );
}
