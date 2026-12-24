"use client";

import * as React from "react";

interface CheckItem {
  name: string;
  status: "OK" | "FAIL";
  reason: string;
}

interface HealthData {
  session: { status: string; email: string; role: string };
  env: Record<string, boolean>;
  tables: CheckItem[];
  buckets: CheckItem[];
}

export default function SystemCheckPage() {
  const [data, setData] = React.useState<HealthData | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);

  const runCheck = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/health");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || `HTTP ${res.status}`);
      setData(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to run check");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    runCheck();
  }, [runCheck]);

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            System Check
          </h1>
          <p className="text-sm text-slate-500">
            Session, environment variables, Supabase tables, and storage buckets.
          </p>
        </div>
        <button
          type="button"
          onClick={runCheck}
          disabled={loading}
          className="rounded-md bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-500 disabled:opacity-50"
        >
          {loading ? "Checking..." : "Re-run Check"}
        </button>
      </div>

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      {data && (
        <div className="space-y-6">
          <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-semibold text-slate-900 dark:text-white">
              Environment Variables
            </h2>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {Object.entries(data.env).map(([k, ok]) => (
                <div
                  key={k}
                  className="flex items-center justify-between rounded border border-slate-100 px-3 py-2 text-xs font-mono dark:border-slate-800"
                >
                  <span>{k}</span>
                  <span className={ok ? "font-bold text-emerald-600" : "font-bold text-red-600"}>
                    {ok ? "OK" : "MISSING"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-semibold text-slate-900 dark:text-white">
              Supabase Tables
            </h2>
            <div className="mt-3 space-y-2">
              {data.tables.map((t) => (
                <div
                  key={t.name}
                  className="flex items-center justify-between rounded border border-slate-100 px-3 py-2 text-xs dark:border-slate-800"
                >
                  <span className="font-mono font-medium">{t.name}</span>
                  <span className={t.status === "OK" ? "text-emerald-600" : "text-red-600"}>
                    <strong>{t.status}</strong> — {t.reason}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-semibold text-slate-900 dark:text-white">
              Storage Buckets
            </h2>
            <div className="mt-3 space-y-2">
              {data.buckets.map((b) => (
                <div
                  key={b.name}
                  className="flex items-center justify-between rounded border border-slate-100 px-3 py-2 text-xs dark:border-slate-800"
                >
                  <span className="font-mono font-medium">{b.name}</span>
                  <span className={b.status === "OK" ? "text-emerald-600" : "text-red-600"}>
                    <strong>{b.status}</strong> — {b.reason}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
