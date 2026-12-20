"use client";

import * as React from "react";

const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, k: number): number {
  return a + (b - a) * k;
}

function r1(n: number): number {
  return Math.round(n * 10) / 10;
}

function r2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Time-based clock, ~30 fps, paused off-screen and with reduced motion. */
function useSceneClock(
  ref: React.RefObject<SVGSVGElement | null>,
  perSecond: number,
  initialT = 0.8,
  fps = 30
): number {
  const [t, setT] = React.useState(initialT);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let visible = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    observer.observe(el);

    const frameMs = 1000 / fps;
    let last = performance.now();
    let rafId = 0;
    const tick = (now: number) => {
      const dt = now - last;
      if (dt >= frameMs) {
        last = now;
        if (visible) {
          setT((prev) => (prev + (Math.min(dt, 100) / 1000) * perSecond) % 1);
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(rafId);
    };
  }, [ref, perSecond, fps]);

  return t;
}

const NODE_Y = 100;
const NODE_R = 19;

const STEPS = [
  { label: "Apply", sub: "Send your CV", x: 58, color: "#38bdf8" },
  { label: "Review", sub: "Interview", x: 146, color: "#22d3ee" },
  { label: "Onboard", sub: "Get set up", x: 234, color: "#a855f7" },
  { label: "Research", sub: "Publish", x: 322, color: "#34d399" },
];

const ROLES = ["PhD / MSc", "Undergrad", "Intern"];

// Deterministic floating specks (no Math.random during render)
const DOTS: Array<[number, number, number, number]> = [
  [30, 56, 1.6, 0.3], [72, 168, 1.2, 1.1], [104, 72, 1.4, 2.2], [150, 176, 1.8, 0.7],
  [196, 62, 1.3, 1.9], [236, 180, 1.5, 2.8], [282, 66, 1.7, 0.2], [330, 172, 1.4, 1.5],
  [352, 58, 1.2, 2.4], [18, 120, 1.3, 3.1], [366, 118, 1.5, 0.9], [126, 60, 1.1, 2.0],
  [262, 56, 1.2, 1.2], [310, 184, 1.1, 2.6],
];

function StepIcon({ idx, color }: { idx: number; color: string }) {
  const common = { stroke: color, strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };
  switch (idx) {
    case 0: // application document
      return (
        <g {...common}>
          <path d="M -6 -8 H 2 L 7 -3 V 8 H -6 Z" />
          <path d="M 2 -8 V -3 H 7" />
          <path d="M -3 1 H 4 M -3 4.5 H 1" />
        </g>
      );
    case 1: // magnifier
      return (
        <g {...common}>
          <circle cx="-1.5" cy="-1.5" r="5.5" />
          <path d="M 2.6 2.6 L 7.5 7.5" />
        </g>
      );
    case 2: // person
      return (
        <g {...common}>
          <circle cx="0" cy="-3.6" r="3.6" />
          <path d="M -7 8 C -7 2.4, 7 2.4, 7 8" />
        </g>
      );
    default: // flask
      return (
        <g {...common}>
          <path d="M -2.6 -8 H 2.6 M -1.6 -8 V -2 L -6.4 6 C -7.2 7.6 -6.2 8.8 -4.8 8.8 H 4.8 C 6.2 8.8 7.2 7.6 6.4 6 L 1.6 -2 V -8" />
          <path d="M -4 3 H 4" />
        </g>
      );
  }
}

export function JoinHeroVisual() {
  const svgRef = React.useRef<SVGSVGElement>(null);
  const t = useSceneClock(svgRef, 0.14, 0.8);

  const loopFade = t > 0.94 ? 1 - smoothstep(0.94, 1.0, t) : 1;
  const raw = smoothstep(0.06, 0.72, t);
  const tokenX = r1(lerp(58, 322, raw));
  const tokenOn = smoothstep(0.04, 0.08, t) * loopFade;
  const activeRole = Math.floor(t * 6) % 3;
  const phase = (t * 9) % 1;
  const burst = smoothstep(0.72, 0.78, t) * (1 - smoothstep(0.86, 0.94, t));
  const sheenX = r1(lerp(30, 350, (t * 2) % 1));

  const active = STEPS.map((_, i) => smoothstep(i / 3 - 0.04, i / 3 + 0.02, raw));
  const done = STEPS.map((_, i) => (i < 3 ? active[i + 1] : smoothstep(0.7, 0.73, t)));

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-lg bg-[#060d1a] p-2 select-none">
      <svg
        ref={svgRef}
        viewBox="0 0 380 215"
        className="h-full w-full"
        fill="none"
        role="img"
        aria-label="Researcher pathway: Apply, Review, Onboard, Research"
      >
        <defs>
          <radialGradient id="join-bg" cx="50%" cy="46%" r="62%">
            <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#060d1a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="join-progress" gradientUnits="userSpaceOnUse" x1="58" y1="0" x2="322" y2="0">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="45%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#34d399" />
          </linearGradient>
          <linearGradient id="join-spectrum" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#8b5cf6" />
            <stop offset="18%" stopColor="#3b82f6" />
            <stop offset="34%" stopColor="#06b6d4" />
            <stop offset="50%" stopColor="#22c55e" />
            <stop offset="66%" stopColor="#eab308" />
            <stop offset="82%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#ef4444" />
          </linearGradient>
          <linearGradient id="join-chip" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#a855f7" stopOpacity="0.35" />
          </linearGradient>
          <linearGradient id="join-sheen" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#fff" stopOpacity="0" />
            <stop offset="50%" stopColor="#fff" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <clipPath id="join-strip-clip">
            <rect x="40" y="172" width="300" height="6" rx="3" />
          </clipPath>
          <filter id="join-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.4" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect x="0" y="0" width="380" height="215" fill="url(#join-bg)" />

        {/* Floating specks */}
        {DOTS.map(([x, y, r, ph], i) => (
          <circle key={i} cx={x} cy={r1(y + 3 * Math.sin(t * Math.PI * 4 + ph))} r={r} fill="#7dd3fc" fillOpacity={r2(0.22 + 0.18 * Math.sin(t * Math.PI * 6 + ph))} />
        ))}

        {/* Role chips: spotlight cycles through the roles */}
        {ROLES.map((role, idx) => {
          const on = idx === activeRole;
          const x = 44 + idx * 102;
          return (
            <g key={role}>
              <rect
                x={x}
                y="14"
                width="88"
                height="21"
                rx="10.5"
                fill={on ? "url(#join-chip)" : "#09111e"}
                stroke={on ? "#7dd3fc" : "#1e3a5f"}
                strokeOpacity={on ? 0.95 : 0.8}
              />
              <text x={x + 44} y="28.2" textAnchor="middle" fontSize="9.5" fontWeight="700" fontFamily={MONO} fill={on ? "#e0f2fe" : "#7dd3fc"}>
                {role}
              </text>
            </g>
          );
        })}

        {/* Track + gradient progress */}
        <line x1="58" y1={NODE_Y} x2="322" y2={NODE_Y} stroke="#1a2a44" strokeWidth="4.5" strokeLinecap="round" />
        <line x1="58" y1={NODE_Y} x2={tokenX} y2={NODE_Y} stroke="url(#join-progress)" strokeWidth="4.5" strokeLinecap="round" opacity={r2(loopFade)} filter="url(#join-glow)" />

        {/* Last-node celebration */}
        {burst > 0.02 && (
          <g opacity={r2(burst * loopFade)}>
            {[0, 0.5].map((off) => {
              const p = (phase + off) % 1;
              return <circle key={off} cx="322" cy={NODE_Y} r={r1(NODE_R + 4 + 16 * p)} fill="none" stroke="#34d399" strokeWidth="1.6" strokeOpacity={r2(0.8 * (1 - p))} />;
            })}
            {Array.from({ length: 8 }, (_, k) => {
              const a = (k * Math.PI) / 4 + t * 2;
              const len = 5 + 3 * Math.sin(t * Math.PI * 10 + k);
              return (
                <line
                  key={k}
                  x1={r1(322 + Math.cos(a) * (NODE_R + 12))}
                  y1={r1(NODE_Y + Math.sin(a) * (NODE_R + 12))}
                  x2={r1(322 + Math.cos(a) * (NODE_R + 12 + len))}
                  y2={r1(NODE_Y + Math.sin(a) * (NODE_R + 12 + len))}
                  stroke="#6ee7b7"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              );
            })}
          </g>
        )}

        {/* Steps */}
        {STEPS.map((s, i) => {
          const a = active[i] * loopFade;
          const near = clamp01(1 - Math.abs(tokenX - s.x) / 22) * loopFade;
          const iconColor = a > 0.5 ? s.color : "#64748b";
          return (
            <g key={s.label}>
              <text x={s.x} y="73" textAnchor="middle" fontSize="9.5" fontWeight="700" fontFamily={MONO} fill={a > 0.5 ? s.color : "#475569"}>
                {`0${i + 1}`}
              </text>

              {near > 0.05 && (
                <circle cx={s.x} cy={NODE_Y} r={r1(NODE_R + 3 + 9 * phase)} fill="none" stroke={s.color} strokeWidth="1.5" strokeOpacity={r2(near * 0.7 * (1 - phase))} />
              )}
              <circle cx={s.x} cy={NODE_Y} r={NODE_R} fill="#09111e" />
              <circle cx={s.x} cy={NODE_Y} r={NODE_R} fill={s.color} fillOpacity={r2(0.16 * a)} stroke={s.color} strokeWidth="2" strokeOpacity={r2(0.3 + 0.7 * a)} filter={a > 0.5 ? "url(#join-glow)" : undefined} />
              <g transform={`translate(${s.x}, ${NODE_Y})`}>
                <StepIcon idx={i} color={iconColor} />
              </g>

              {/* done badge */}
              <g opacity={r2(done[i] * loopFade)}>
                <circle cx={s.x + 14} cy={NODE_Y - 14} r="6.5" fill="#22c55e" stroke="#060d1a" strokeWidth="1.5" />
                <path d={`M ${s.x + 11} ${NODE_Y - 14} L ${s.x + 13.4} ${NODE_Y - 11.6} L ${s.x + 17.4} ${NODE_Y - 16.4}`} stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </g>

              <text x={s.x} y="142" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily={MONO} fill={a > 0.5 ? "#f1f5f9" : "#94a3b8"}>
                {s.label}
              </text>
              <text x={s.x} y="155" textAnchor="middle" fontSize="9.5" fontFamily={MONO} fill="#64748b">
                {s.sub}
              </text>
            </g>
          );
        })}

        {/* Travelling applicant token */}
        <g opacity={r2(tokenOn)}>
          <circle cx={tokenX} cy={NODE_Y} r="12" fill="#22d3ee" fillOpacity="0.28" filter="url(#join-glow)" />
          <circle cx={tokenX} cy={NODE_Y} r="5.2" fill="#fff" />
          <circle cx={tokenX} cy={NODE_Y} r="2.4" fill="#0ea5e9" />
        </g>

        {/* Spectral strip: the lab's signature */}
        <rect x="40" y="172" width="300" height="6" rx="3" fill="url(#join-spectrum)" opacity="0.9" />
        <g clipPath="url(#join-strip-clip)">
          <rect x={r1(sheenX - 30)} y="172" width="60" height="6" fill="url(#join-sheen)" />
        </g>

        <text x="190" y="199" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily={MONO} fill="#e2e8f0">
          Join SPECTRAL · research pathway
        </text>
      </svg>
    </div>
  );
}
