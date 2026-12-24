"use client";

import { CrudManager } from "@/components/admin/crud-manager";
import { PERSON_CATEGORY_LABELS, type Person } from "@/types";

export default function AdminPeoplePage() {
  return (
    <CrudManager<Person>
      title="People"
      description="Manage Principal Investigator, faculty, current research assistants, previous members, and alumni."
      endpoint="/api/people"
      columns={[
        { key: "fullName", label: "Full Name" },
        { key: "designation", label: "Designation" },
        {
          key: "category",
          label: "Category",
          render: (p) => PERSON_CATEGORY_LABELS[p.category],
        },
        {
          key: "visible",
          label: "Visible",
          render: (p) => (p.visible ? "Yes" : "Hidden"),
        },
      ]}
      fields={[
        { key: "fullName", label: "Full Name", type: "text", required: true },
        { key: "photoUrl", label: "Profile Photo", type: "image" },
        { key: "designation", label: "Designation", type: "text", required: true },
        { key: "academicPosition", label: "Academic Position", type: "text", required: true },
        {
          key: "category",
          label: "Category",
          type: "select",
          required: true,
          options: Object.entries(PERSON_CATEGORY_LABELS).map(([value, label]) => ({
            value,
            label,
          })),
        },
        { key: "biography", label: "Biography", type: "textarea", required: true },
        {
          key: "researchInterests",
          label: "Research Interests (comma-separated)",
          type: "tags",
        },
        {
          key: "education",
          label: "Education (comma-separated)",
          type: "tags",
        },
        { key: "currentInstitution", label: "Current Institution (for Alumni)", type: "text" },
        { key: "currentPosition", label: "Current Position (for Alumni)", type: "text" },
        { key: "email", label: "Email (Optional)", type: "text" },
        { key: "isEmailPublic", label: "Show Email Publicly", type: "checkbox" },
        { key: "googleScholarUrl", label: "Google Scholar URL", type: "text" },
        { key: "orcidUrl", label: "ORCID URL", type: "text" },
        { key: "githubUrl", label: "GitHub URL", type: "text" },
        { key: "linkedinUrl", label: "LinkedIn URL", type: "text" },
        { key: "displayOrder", label: "Display Order", type: "number" },
        { key: "featured", label: "Featured on Homepage", type: "checkbox" },
        { key: "visible", label: "Visible on Public Site", type: "checkbox" },
      ]}
      defaultValues={{
        fullName: "",
        designation: "",
        academicPosition: "",
        category: "current_ra",
        biography: "",
        researchInterests: [],
        education: [],
        isEmailPublic: false,
        displayOrder: 10,
        featured: false,
        visible: true,
      }}
    />
  );
}
