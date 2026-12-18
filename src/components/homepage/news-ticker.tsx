"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { NewsItem } from "@/types";

function formatDate(dateStr?: string) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function NewsTicker({ items }: { items: NewsItem[] }) {
  if (items.length === 0) {
    return (
      <div className="mt-5 rounded-lg border border-dashed border-slate-300 bg-white/70 px-5 py-4 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-400">
        No latest news or announcements yet.
      </div>
    );
  }

  // Duplicate items so the marquee loops seamlessly
  const track = [...items, ...items];

  return (
    <div className="group relative mt-5 overflow-hidden rounded-lg border border-slate-200/90 bg-white py-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
      {/* Subtle left/right fade masks */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-white to-transparent dark:from-slate-900" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-white to-transparent dark:from-slate-900" />

      <motion.div
        className="flex w-max items-center gap-8 px-4 group-hover:[animation-play-state:paused]"
        animate={{ x: ["0%", "-50%"] }}
        transition={{
          duration: Math.max(18, items.length * 8),
          repeat: Infinity,
          ease: "linear",
        }}
      >
        {track.map((item, idx) => (
          <Link
            key={`${item.id}-${idx}`}
            href={`/news/${item.slug}`}
            className="inline-flex shrink-0 items-center gap-2.5 text-sm text-slate-800 transition-colors hover:text-sky-700 dark:text-slate-200 dark:hover:text-sky-400"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              {formatDate(item.publicationDate)}
            </span>
            <span className="font-semibold">{item.title}</span>
            <span className="text-slate-300 dark:text-slate-700">•</span>
          </Link>
        ))}
      </motion.div>
    </div>
  );
}
