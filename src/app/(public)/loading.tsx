export default function PublicLoading() {
  return (
    <div className="min-h-[60vh] w-full">
      <div className="fixed top-16 left-0 right-0 z-40 h-0.5 overflow-hidden bg-sky-100 dark:bg-slate-800">
        <div className="h-full w-1/2 animate-pulse bg-sky-500" />
      </div>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-8 w-48 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
        <div className="mt-4 h-4 w-96 max-w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800/70" />
      </div>
    </div>
  );
}
