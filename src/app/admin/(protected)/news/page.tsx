"use client";

import { CrudManager } from "@/components/admin/crud-manager";
import { NEWS_CATEGORY_LABELS, type NewsItem } from "@/types";

export default function AdminNewsPage() {
  return (
    <CrudManager<NewsItem>
      title="News & Announcements"
      description="Publish lab announcements, conference updates, workshops, and events."
      endpoint="/api/news"
      columns={[
        { key: "title", label: "Title" },
        {
          key: "category",
          label: "Category",
          render: (n) => NEWS_CATEGORY_LABELS[n.category],
        },
        { key: "publicationDate", label: "Date" },
        {
          key: "published",
          label: "Status",
          render: (n) => (n.published ? "Published" : "Draft"),
        },
      ]}
      fields={[
        { key: "title", label: "Title", type: "text", required: true },
        {
          key: "category",
          label: "Category",
          type: "select",
          required: true,
          options: Object.entries(NEWS_CATEGORY_LABELS).map(([value, label]) => ({
            value,
            label,
          })),
        },
        { key: "excerpt", label: "Excerpt", type: "textarea", required: true },
        { key: "content", label: "Content", type: "textarea", required: true },
        { key: "author", label: "Author", type: "text", required: true },
        { key: "publicationDate", label: "Publication Date (YYYY-MM-DD)", type: "text", required: true },
        { key: "featured", label: "Featured", type: "checkbox" },
        { key: "published", label: "Published", type: "checkbox" },
      ]}
      defaultValues={{
        title: "",
        category: "announcements",
        excerpt: "",
        content: "",
        author: "SPECTRAL",
        publicationDate: new Date().toISOString().slice(0, 10),
        featured: false,
        published: true,
      }}
    />
  );
}
