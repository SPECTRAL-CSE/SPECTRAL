"use client";

import { CrudManager } from "@/components/admin/crud-manager";
import { RESOURCE_CATEGORY_LABELS, type Resource } from "@/types";

export default function AdminResourcesPage() {
  return (
    <CrudManager<Resource>
      title="Resources"
      description="Manage datasets, source code, pretrained models, and research tools."
      endpoint="/api/resources"
      columns={[
        { key: "title", label: "Title" },
        {
          key: "category",
          label: "Category",
          render: (r) => RESOURCE_CATEGORY_LABELS[r.category],
        },
        { key: "license", label: "License" },
      ]}
      fields={[
        { key: "title", label: "Title", type: "text", required: true },
        { key: "description", label: "Description", type: "textarea", required: true },
        {
          key: "category",
          label: "Category",
          type: "select",
          required: true,
          options: Object.entries(RESOURCE_CATEGORY_LABELS).map(([value, label]) => ({
            value,
            label,
          })),
        },
        { key: "repositoryUrl", label: "Repository URL", type: "text" },
        { key: "downloadUrl", label: "Download URL", type: "text" },
        { key: "documentationUrl", label: "Documentation URL", type: "text" },
        { key: "license", label: "License", type: "text" },
        { key: "authors", label: "Authors (comma-separated)", type: "tags" },
        { key: "datePublished", label: "Date Published (YYYY-MM-DD)", type: "text", required: true },
      ]}
      defaultValues={{
        title: "",
        description: "",
        category: "datasets",
        license: "MIT",
        authors: ["SPECTRAL"],
        datePublished: new Date().toISOString().slice(0, 10),
      }}
    />
  );
}
