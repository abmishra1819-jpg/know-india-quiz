import { useMemo } from "react";

// Tricolor ribbon divider (saffron / white with chakra / green)
export function TricolorRibbon({ className = "" }: { className?: string }) {
  return (
    <div className={`flex h-1.5 w-full overflow-hidden ${className}`} aria-hidden>
      <div className="h-full flex-1 bg-[#F97316]" />
      <div className="relative h-full flex-1 bg-white">
        <svg viewBox="0 0 24 24" className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 text-[#1E1B4B]">
          <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.6" />
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i * 30 * Math.PI) / 180;
            return (
              <line
                key={i}
                x1="12"
                y1="12"
                x2={12 + 8 * Math.cos(a)}
                y2={12 + 8 * Math.sin(a)}
                stroke="currentColor"
                strokeWidth="1.4"
              />
            );
          })}
          <circle cx="12" cy="12" r="2" fill="currentColor" />
        </svg>
      </div>
      <div className="h-full flex-1 bg-[#15803D]" />
    </div>
  );
}

// Ashoka Chakra mark
export function Chakra({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <circle cx="24" cy="24" r="21" fill="none" stroke="currentColor" strokeWidth="2.4" />
      {Array.from({ length: 24 }).map((_, i) => {
        const a = (i * 15 * Math.PI) / 180;
        return (
          <line
            key={i}
            x1="24"
            y1="24"
            x2={24 + 19 * Math.cos(a)}
            y2={24 + 19 * Math.sin(a)}
            stroke="currentColor"
            strokeWidth="1.8"
          />
        );
      })}
      <circle cx="24" cy="24" r="4" fill="currentColor" />
    </svg>
  );
}

// Lotus divider
export function LotusDivider({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden>
      <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#D97706]" />
      <svg viewBox="0 0 64 32" className="h-6 w-12">
        <path d="M32 4 C36 12 36 20 32 28 C28 20 28 12 32 4Z" fill="#F97316" />
        <path d="M18 10 C24 15 26 21 25 28 C19 24 16 18 18 10Z" fill="#D97706" opacity="0.85" />
        <path d="M46 10 C40 15 38 21 39 28 C45 24 48 18 46 10Z" fill="#D97706" opacity="0.85" />
        <path d="M6 18 C13 20 18 24 20 29 C13 28 7 24 6 18Z" fill="#15803D" opacity="0.8" />
        <path d="M58 18 C51 20 46 24 44 29 C51 28 57 24 58 18Z" fill="#15803D" opacity="0.8" />
      </svg>
      <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#D97706]" />
    </div>
  );
}

// Rotating mandala background accent
export function Mandala({ className = "" }: { className?: string }) {
  const petals = useMemo(() => Array.from({ length: 24 }), []);
  return (
    <svg viewBox="0 0 400 400" className={`animate-spin-slow ${className}`} aria-hidden>
      <circle cx="200" cy="200" r="190" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.5" />
      <circle cx="200" cy="200" r="160" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" opacity="0.6" />
      <circle cx="200" cy="200" r="120" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.5" />
      {petals.map((_, i) => {
        const a = (i * 15 * Math.PI) / 180;
        const x = 200 + 140 * Math.cos(a);
        const y = 200 + 140 * Math.sin(a);
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${i * 15})`}>
            <path d="M0 -18 C6 -8 6 8 0 18 C-6 8 -6 -8 0 -18Z" fill="none" stroke="currentColor" strokeWidth="1.2" />
          </g>
        );
      })}
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        const x = 200 + 90 * Math.cos(a);
        const y = 200 + 90 * Math.sin(a);
        return (
          <circle key={i} cx={x} cy={y} r="7" fill="none" stroke="currentColor" strokeWidth="1.2" />
        );
      })}
      <circle cx="200" cy="200" r="34" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="200" cy="200" r="8" fill="currentColor" />
    </svg>
  );
}

// Stylized QR placeholder derived from a seed string (deterministic pattern)
export function QrPlaceholder({ seed, className = "" }: { seed: string; className?: string }) {
  const cells = useMemo(() => {
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      h ^= seed.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const rnd = () => {
      h ^= h << 13;
      h ^= h >>> 17;
      h ^= h << 5;
      return ((h >>> 0) % 1000) / 1000;
    };
    const grid: boolean[][] = [];
    for (let y = 0; y < 21; y++) {
      const row: boolean[] = [];
      for (let x = 0; x < 21; x++) {
        const inFinder = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
        row.push(inFinder ? false : rnd() > 0.52);
      }
      grid.push(row);
    }
    return grid;
  }, [seed]);

  const finder = (fx: number, fy: number) => (
    <g key={`${fx}-${fy}`}>
      <rect x={fx} y={fy} width="7" height="7" fill="#1E1B4B" />
      <rect x={fx + 1} y={fy + 1} width="5" height="5" fill="#FFFDF9" />
      <rect x={fx + 2} y={fy + 2} width="3" height="3" fill="#1E1B4B" />
    </g>
  );

  return (
    <svg viewBox="0 0 21 21" className={className} role="img" aria-label="QR placeholder">
      <rect x="0" y="0" width="21" height="21" fill="#FFFDF9" />
      {cells.map((row, y) =>
        row.map((on, x) => (on ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#1E1B4B" /> : null))
      )}
      {finder(0, 0)}
      {finder(14, 0)}
      {finder(0, 14)}
    </svg>
  );
}

// Logo mark: open book + chakra + lotus
export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <circle cx="32" cy="30" r="24" fill="none" stroke="#F97316" strokeWidth="2.5" />
      <circle cx="32" cy="30" r="24" fill="none" stroke="#15803D" strokeWidth="2.5" strokeDasharray="75 151" strokeDashoffset="75" />
      <g transform="translate(32 30)">
        <circle r="10" fill="none" stroke="#1E1B4B" strokeWidth="1.6" />
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i * 30 * Math.PI) / 180;
          return (
            <line
              key={i}
              x1="0"
              y1="0"
              x2={9 * Math.cos(a)}
              y2={9 * Math.sin(a)}
              stroke="#1E1B4B"
              strokeWidth="1.2"
            />
          );
        })}
        <circle r="2" fill="#1E1B4B" />
      </g>
      <path d="M8 52 C16 46 24 46 32 50 C40 46 48 46 56 52 L56 58 C48 53 40 53 32 57 C24 53 16 53 8 58Z" fill="#1E1B4B" />
    </svg>
  );
}
