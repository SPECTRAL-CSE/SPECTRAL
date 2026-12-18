"use client";

import * as React from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

interface ProjectImageSliderProps {
  images: string[];
  alt: string;
  badge?: string;
  title?: string;
  subtitle?: string;
}

export function ProjectImageSlider({
  images,
  alt,
  badge = "FEATURED EVENTS & SHOWCASE",
  title = "Project Inception Program",
  subtitle = "Smart, Affordable, and Sustainable Agro-Tech Transformation Project under ICSETEP",
}: ProjectImageSliderProps) {
  const [index, setIndex] = React.useState(0);
  const shouldReduce = useReducedMotion();

  React.useEffect(() => {
    if (images.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % images.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [images.length]);

  const currentSrc = images[index] || images[0];

  return (
    <div className="relative mb-5 aspect-[16/9] w-full overflow-hidden rounded-xl border border-slate-200/80 bg-slate-900 sm:aspect-[21/10] dark:border-slate-800">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={currentSrc}
          initial={shouldReduce ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={shouldReduce ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
          className="absolute inset-0"
        >
          <Image
            src={currentSrc}
            alt={alt}
            fill
            unoptimized
            className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent"
          />
        </motion.div>
      </AnimatePresence>

      {images.length > 1 && (
        <div
          className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-1.5"
          onClick={(e) => e.preventDefault()}
        >
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              aria-label={`Show slide ${i + 1}`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIndex(i);
              }}
              className={`h-2 rounded-full transition-all duration-200 ${
                i === index ? "w-6 bg-white" : "w-2 bg-white/50 hover:bg-white/80"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
