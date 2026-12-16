"use client";

import { useState } from "react";
import { LogoMark, LotusDivider } from "./decor";

const LOGO_SRC = "images/kiq-emblem.jpg";

/**
 * Emblem-only logo mark.
 * Falls back to the hand-drawn inline SVG mark if the artwork fails to load,
 * so a missing/broken asset never leaves an empty hole in the layout.
 */
export function KiQLogo({
  className = "",
  alt = "Know India Quiz 2027 emblem",
}: {
  className?: string;
  alt?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return <LogoMark className={className} />;
  }

  return (
    <img
      src={LOGO_SRC}
      alt={alt}
      width={256}
      height={256}
      onError={() => setFailed(true)}
      className={`object-contain ${className}`}
      draggable={false}
    />
  );
}

/**
 * Full logo lockup: emblem artwork + "KNOW INDIA" wordmark set in real type,
 * with the "Explore · Learn · Celebrate" tagline and lotus flourish.
 */
export function LogoLockup({
  size = "md",
  tone = "light",
  className = "",
}: {
  size?: "sm" | "md" | "lg";
  tone?: "light" | "dark";
  className?: string;
}) {
  const emblem = size === "lg" ? "h-44 w-44 sm:h-56 sm:w-56" : size === "md" ? "h-28 w-28 sm:h-32 sm:w-32" : "h-16 w-16";
  const word = size === "lg" ? "text-5xl sm:text-7xl" : size === "md" ? "text-3xl sm:text-4xl" : "text-xl";
  const tag = size === "lg" ? "text-xs sm:text-sm" : size === "md" ? "text-[10px] sm:text-xs" : "text-[9px]";
  const isDark = tone === "dark";

  return (
    <div className={`flex flex-col items-center text-center ${className}`}>
      {/* The artwork carries an ivory ground; on dark surfaces it becomes a
          deliberate ivory logo plate rather than an accidental rectangle. */}
      {isDark ? (
        <div className="rounded-3xl bg-[#FFFDF9] p-3 shadow-[0_10px_30px_rgba(0,0,0,0.28)] ring-1 ring-[#D97706]/40">
          <KiQLogo className={emblem} />
        </div>
      ) : (
        <KiQLogo className={emblem} />
      )}
      <div className="mt-3 leading-none">
        <h2
          className={`font-display ${word} font-black tracking-[0.02em] ${
            isDark ? "text-white" : "text-[#1E1B4B]"
          }`}
        >
          KNOW <span className="text-[#F97316]">INDIA</span>
        </h2>
        <p
          className={`mt-1 text-sm font-bold tracking-[0.22em] sm:text-base ${
            isDark ? "text-white/85" : "text-[#8A5A22]"
          }`}
        >
          2027
        </p>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <span className={`h-px w-8 ${isDark ? "bg-white/40" : "bg-[#D97706]/50"}`} />
        <p className={`${tag} font-bold uppercase tracking-[0.35em] ${isDark ? "text-white/65" : "text-[#1E1B4B]/65"}`}>
          Explore · Learn · Celebrate
        </p>
        <span className={`h-px w-8 ${isDark ? "bg-white/40" : "bg-[#D97706]/50"}`} />
      </div>
      <LotusDivider className="mt-2" />
    </div>
  );
}
