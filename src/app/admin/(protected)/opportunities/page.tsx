"use client";

import { CrudManager } from "@/components/admin/crud-manager";
import { OPPORTUNITY_TYPE_LABELS, type Opportunity } from "@/types";

export default function AdminOpportunitiesPage() {
  return (
    <CrudManager<Opportunity>
      title="Opportunities"
      description="Manage undergraduate, thesis, research assistant, and graduate opportunities."
      endpoint="/api/opportunities"
      columns={[
        { key: "title", label: "Title" },
        {
          key: "type",
          label: "Type",
          render: (o) => OPPORTUNITY_TYPE_LABELS[o.type],
        },
        { key: "status", label: "Status" },
      ]}
      fields={[
        { key: "title", label: "Title", type: "text", required: true },
        {
          key: "type",
          label: "Opportunity Type",
          type: "select",
          required: true,
          options: Object.entries(OPPORTUNITY_TYPE_LABELS).map(([value, label]) => ({
            value,
            label,
          })),
        },
        { key: "description", label: "Description", type: "textarea", required: true },
        { key: "requirements", label: "Requirements (comma-separated)", type: "tags" },
        { key: "applicationInstructions", label: "Application Instructions", type: "textarea", required: true },
        { key: "contactEmail", label: "Contact Email", type: "text", required: true },
        {
          key: "status",
          label: "Status",
          type: "select",
          required: true,
          options: [
            { value: "open", label: "Open" },
            { value: "closed", label: "Closed" },
          ],
        },
      ]}
      defaultValues={{
        title: "",
        type: "undergraduate",
        description: "",
        requirements: [],
        applicationInstructions: "",
        contactEmail: "spectral.cse@gmail.com",
        status: "open",
      }}
    />
  );
}
