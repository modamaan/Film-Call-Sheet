"use client";

import { useState } from "react";
import {
  ArrowRight,
  Camera,
  Clapperboard,
  Clock,
  Film,
  FileText,
  Megaphone,
  Sparkles,
} from "lucide-react";

export type HeroAction = "sheet" | "paste" | "preview";

interface HeroSectionProps {
  onEnterSheet: (action: HeroAction) => void;
}

type CardKey = "sheet" | "paste" | "preview";

interface ActionCardConfig {
  key: CardKey;
  label: string;
  sublabel: string;
  tiltClass: string;
  badgeBg: string;
  badgeText: string;
  activeBorder: string;
  activeShadow: string;
  icon: typeof Clapperboard;
}

const ACTION_CARDS: ActionCardConfig[] = [
  {
    key: "sheet",
    label: "Call Sheet",
    sublabel: "Open film sheet",
    tiltClass: "-rotate-2",
    badgeBg: "bg-amber-600",
    badgeText: "text-white",
    activeBorder: "border-amber-500",
    activeShadow: "shadow-[0_14px_32px_-8px_rgba(217,119,6,0.38)]",
    icon: Clapperboard,
  },
  {
    key: "paste",
    label: "Paste List",
    sublabel: "Auto-fill scenes",
    tiltClass: "rotate-0",
    badgeBg: "bg-emerald-700",
    badgeText: "text-white",
    activeBorder: "border-emerald-600",
    activeShadow: "shadow-[0_14px_32px_-8px_rgba(4,120,87,0.35)]",
    icon: Sparkles,
  },
  {
    key: "preview",
    label: "On-Set View",
    sublabel: "Time-order sheet",
    tiltClass: "rotate-2",
    badgeBg: "bg-zinc-900",
    badgeText: "text-amber-400",
    activeBorder: "border-zinc-800",
    activeShadow: "shadow-[0_14px_32px_-8px_rgba(24,24,27,0.3)]",
    icon: Clock,
  },
];

const DOODLE_ACCENT: Record<CardKey, { stroke: string; fill: string }> = {
  sheet: { stroke: "text-amber-700", fill: "bg-amber-100/90 border-amber-300" },
  paste: { stroke: "text-emerald-700", fill: "bg-emerald-100/90 border-emerald-300" },
  preview: { stroke: "text-zinc-800", fill: "bg-stone-200/90 border-stone-400" },
};

const FLOATING_DOODLES = [
  {
    id: "clapper",
    Icon: Clapperboard,
    pos: "left-[4%] top-[18%] lg:left-[8%]",
    rot: "-12deg",
    delay: "0ms",
  },
  {
    id: "camera",
    Icon: Camera,
    pos: "left-[2%] top-[48%] lg:left-[6%]",
    rot: "8deg",
    delay: "60ms",
  },
  {
    id: "clock",
    Icon: Clock,
    pos: "left-[7%] bottom-[18%] lg:left-[11%]",
    rot: "-8deg",
    delay: "110ms",
  },
  {
    id: "film",
    Icon: Film,
    pos: "right-[5%] top-[18%] lg:right-[9%]",
    rot: "14deg",
    delay: "40ms",
  },
  {
    id: "megaphone",
    Icon: Megaphone,
    pos: "right-[2%] top-[48%] lg:right-[6%]",
    rot: "-10deg",
    delay: "90ms",
  },
  {
    id: "script",
    Icon: FileText,
    pos: "right-[7%] bottom-[18%] lg:right-[11%]",
    rot: "9deg",
    delay: "130ms",
  },
];

function headlineAccentClass(active: CardKey | null): string {
  if (active === "sheet") {
    return "bg-gradient-to-r from-zinc-900 via-amber-600 to-zinc-900 bg-clip-text text-transparent";
  }
  if (active === "paste") {
    return "bg-gradient-to-r from-zinc-900 via-emerald-700 to-zinc-900 bg-clip-text text-transparent";
  }
  if (active === "preview") {
    return "bg-gradient-to-r from-amber-700 via-zinc-900 to-amber-700 bg-clip-text text-transparent";
  }
  return "text-zinc-900";
}

export function HeroSection({ onEnterSheet }: HeroSectionProps) {
  const [hoveredCard, setHoveredCard] = useState<CardKey | null>(null);
  const activeColors = hoveredCard ? DOODLE_ACCENT[hoveredCard] : null;

  return (
    <section
      aria-label="Slate call sheet introduction"
      className="relative flex min-h-[calc(100vh-1rem)] flex-col items-center justify-center overflow-hidden bg-[#f7f6f2] px-4 py-16 sm:px-6"
    >
      {/* Subtle studio paper grid backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "radial-gradient(#d6d3cd 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Floating film-set doodles that spring out on card hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 mx-auto hidden max-w-6xl sm:block"
      >
        {FLOATING_DOODLES.map(({ id, Icon, pos, rot, delay }) => (
          <div
            key={id}
            style={{
              transitionDelay: hoveredCard ? delay : "0ms",
              ["--doodle-rot" as string]: rot,
            }}
            className={`absolute ${pos} transition-all duration-300 ease-out ${
              hoveredCard
                ? "scale-100 opacity-100 translate-y-0"
                : "scale-50 opacity-0 translate-y-4"
            }`}
          >
            <div
              className={`hero-doodle-float flex h-14 w-14 items-center justify-center rounded-2xl border-2 shadow-sm transition-colors duration-300 ${
                activeColors ? activeColors.fill : "border-stone-300 bg-white"
              }`}
            >
              <Icon
                strokeWidth={2.1}
                className={`h-7 w-7 transition-colors duration-300 ${
                  activeColors ? activeColors.stroke : "text-zinc-700"
                }`}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Center Kinetic Content */}
      <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center text-center">
        <div className="hero-line-1 mb-6 inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white/90 px-3.5 py-1 text-xs font-semibold tracking-wide text-zinc-700 shadow-xs">
          <span className="h-2 w-2 rounded-full bg-amber-600" />
          SLATE &middot; FILM PRODUCTION CALL SHEET
        </div>

        <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl">
          <span
            className={`hero-line-1 block transition-colors duration-300 ${headlineAccentClass(
              hoveredCard
            )}`}
          >
            Every call time.
          </span>
          <span className="hero-line-2 mt-1 block text-zinc-900">
            none of the{" "}
            <span className="relative inline-block px-1">
              <span className="relative z-0">chaos.</span>
              <span
                aria-hidden="true"
                className="hero-strike absolute left-0 right-0 top-[54%] z-10 h-[4px] -rotate-1 rounded-full bg-red-600 sm:h-[5px]"
              />
            </span>
          </span>
        </h1>

        <p className="hero-line-2 mt-5 max-w-xl text-sm leading-relaxed text-zinc-600 sm:text-base">
          Build a clean, chronological shoot day sheet in seconds. Share one
          link so cast and crew can check times on their phone—no sign-in.
        </p>

        {/* Three kinetic tilted action cards */}
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5 sm:gap-5">
          {ACTION_CARDS.map((card, idx) => {
            const Icon = card.icon;
            const isActive = hoveredCard === card.key;

            return (
              <button
                key={card.key}
                type="button"
                onClick={() => onEnterSheet(card.key)}
                onMouseEnter={() => setHoveredCard(card.key)}
                onMouseLeave={() => setHoveredCard(null)}
                onFocus={() => setHoveredCard(card.key)}
                onBlur={() => setHoveredCard(null)}
                style={{ animationDelay: `${420 + idx * 90}ms` }}
                className={`hero-card-enter group relative flex items-center gap-3 rounded-2xl border bg-white px-4 py-3 text-left transition-all duration-200 ease-out focus:outline-none focus:ring-2 focus:ring-amber-600/40 ${
                  isActive
                    ? `rotate-0 -translate-y-1.5 scale-105 ${card.activeBorder} ${card.activeShadow}`
                    : `${card.tiltClass} border-stone-200/90 shadow-[0_8px_22px_-10px_rgba(24,24,27,0.18)] hover:border-stone-300`
                }`}
              >
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-xs transition-transform duration-200 group-hover:scale-105 ${card.badgeBg} ${card.badgeText}`}
                >
                  <Icon className="h-5 w-5" />
                </span>

                <span className="min-w-[96px]">
                  <span className="block text-sm font-bold text-zinc-900">
                    {card.label}
                  </span>
                  <span
                    className={`flex items-center gap-1 text-[11px] font-medium transition-all duration-200 ${
                      isActive
                        ? "max-h-5 opacity-100 text-zinc-600"
                        : "max-h-0 opacity-0 sm:max-h-5 sm:opacity-75 text-zinc-500"
                    }`}
                  >
                    {card.sublabel}
                    <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Direct fallback CTA for clarity */}
        <button
          type="button"
          onClick={() => onEnterSheet("sheet")}
          className="hero-line-2 mt-8 inline-flex items-center gap-2 rounded-full bg-zinc-900 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-amber-600"
        >
          Open Film Call Sheet
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </section>
  );
}
