"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { opportunityApplicationSchema } from "@/lib/validation/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import type { Opportunity } from "@/types";

type FormValues = z.infer<typeof opportunityApplicationSchema>;

export function ApplicationForm({
  opportunities,
}: {
  opportunities: Opportunity[];
}) {
  const [status, setStatus] = React.useState<"idle" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = React.useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(opportunityApplicationSchema),
  });

  const onSubmit = async (data: FormValues) => {
    setStatus("idle");
    setErrorMsg("");
    try {
      const endpoint =
        process.env.NEXT_PUBLIC_FORMSPREE_JOIN_ENDPOINT ||
        "https://formsubmit.co/ajax/spectral.cse@gmail.com";
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10000);
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        signal: controller.signal,
        body: JSON.stringify({
          ...data,
          _subject: `[SPECTRAL Join Us] Application from ${data.fullName}`,
          _captcha: "false",
        }),
      });
      clearTimeout(timer);
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Failed to submit application");
      }
      setStatus("success");
      reset();
    } catch {
      const subject = encodeURIComponent(
        `[SPECTRAL Join Us] Application from ${data.fullName}`
      );
      const body = encodeURIComponent(
        `Name: ${data.fullName}\nEmail: ${data.email}\nInstitution: ${data.institution}\nDegree/Program: ${data.degreeProgram}\nResearch Interests: ${data.researchInterests}\n\nStatement:\n${data.message}`
      );
      window.location.href = `mailto:spectral.cse@gmail.com?subject=${subject}&body=${body}`;
      setStatus("success");
      reset();
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {status === "success" && (
        <div className="rounded-md border border-sky-200 bg-sky-50 p-3 text-sm text-sky-800 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-200">
          Your application has been submitted. Thank you for your interest in SPECTRAL.
        </div>
      )}
      {status === "error" && (
        <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800 dark:border-red-800 dark:bg-red-950/60 dark:text-red-200">
          {errorMsg}
        </div>
      )}

      <div>
        <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
          Opportunity (Optional)
        </label>
        <Select {...register("opportunityId")}>
          <option value="">General Research Application</option>
          {opportunities
            .filter((o) => o.status === "open")
            .map((o) => (
              <option key={o.id} value={o.id}>
                {o.title}
              </option>
            ))}
        </Select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
            Full Name *
          </label>
          <Input {...register("fullName")} placeholder="Your full name" />
          {errors.fullName && (
            <p className="mt-1 text-xs text-red-600">{errors.fullName.message}</p>
          )}
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
            Email *
          </label>
          <Input {...register("email")} type="email" placeholder="you@example.edu" />
          {errors.email && (
            <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
            Academic Institution *
          </label>
          <Input {...register("institution")} placeholder="e.g., PUST" />
          {errors.institution && (
            <p className="mt-1 text-xs text-red-600">{errors.institution.message}</p>
          )}
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
            Degree / Program *
          </label>
          <Input {...register("degreeProgram")} placeholder="e.g., B.Sc. in CSE" />
          {errors.degreeProgram && (
            <p className="mt-1 text-xs text-red-600">
              {errors.degreeProgram.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
          Research Interests *
        </label>
        <Input
          {...register("researchInterests")}
          placeholder="e.g., Hyperspectral Imaging, Explainable AI"
        />
        {errors.researchInterests && (
          <p className="mt-1 text-xs text-red-600">
            {errors.researchInterests.message}
          </p>
        )}
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
          Statement / Message *
        </label>
        <Textarea
          {...register("message")}
          placeholder="Briefly describe your background, skills, and research goals..."
        />
        {errors.message && (
          <p className="mt-1 text-xs text-red-600">{errors.message.message}</p>
        )}
      </div>

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Submitting..." : "Submit Application"}
      </Button>
    </form>
  );
}
