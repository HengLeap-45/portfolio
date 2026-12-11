import { useState } from 'react';
import { OWNER_INFO } from '../data/portfolioData';

interface StudioPortraitProps {
  photoUrl?: string;
  onClick?: () => void;
  compact?: boolean;
  className?: string;
}

export function StudioPortrait({
  photoUrl,
  onClick,
  compact = false,
  className = '',
}: StudioPortraitProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(photoUrl && !imgFailed);

  const inner = showImage ? (
    <div className="relative h-full w-full overflow-hidden">
      <img
        src={photoUrl}
        alt={`Portrait of ${OWNER_INFO.name}`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-6 text-left text-white">
        <p className="font-display text-lg font-bold leading-tight">{OWNER_INFO.name}</p>
        <p className="mt-0.5 text-xs text-white/85">Phnom Penh, Cambodia</p>
      </div>
    </div>
  ) : (
    <div
      className="relative flex h-full w-full flex-col justify-between overflow-hidden p-6 text-white sm:p-8"
      style={{
        background:
          'linear-gradient(140deg, var(--violet) 0%, var(--pink) 52%, var(--coral) 100%)',
      }}
    >
      {/* Layered geometric design grid accents */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
        viewBox="0 0 400 400"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <pattern id="studio-grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="white" strokeWidth="0.9" />
          </pattern>
        </defs>
        <rect width="400" height="400" fill="url(#studio-grid)" />
      </svg>

      <div
        className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full opacity-35 blur-2xl"
        style={{ background: 'var(--sun)' }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-14 -left-10 h-56 w-56 rounded-full opacity-30 blur-2xl"
        style={{ background: 'var(--sky)' }}
        aria-hidden="true"
      />

      {/* Top row: subtle location line */}
      <div className="relative flex items-center justify-between text-xs font-medium text-white/90">
        <span>Phnom Penh, Cambodia</span>
        <span className="font-mono tabular-nums opacity-85">MIS · 2026</span>
      </div>

      {/* Center focal artwork: stylized Figma canvas frame + monogram */}
      <div className="relative my-auto flex flex-col items-center justify-center py-6">
        <div className="animate-float-slow relative w-full max-w-[260px] rounded-2xl border border-white/40 bg-[#12152a]/72 p-5 shadow-2xl backdrop-blur-md">
          {/* Corner Figma selection handles */}
          <span className="absolute -left-1.5 -top-1.5 h-3 w-3 border-2 border-white bg-[var(--sky)]" />
          <span className="absolute -right-1.5 -top-1.5 h-3 w-3 border-2 border-white bg-[var(--sky)]" />
          <span className="absolute -bottom-1.5 -left-1.5 h-3 w-3 border-2 border-white bg-[var(--sky)]" />
          <span className="absolute -bottom-1.5 -right-1.5 h-3 w-3 border-2 border-white bg-[var(--sky)]" />

          <div className="flex items-center gap-3.5">
            <div
              className="grid h-14 w-14 shrink-0 place-items-center rounded-xl font-display text-2xl font-extrabold text-white shadow-lg"
              style={{ background: 'var(--accent-grad)' }}
            >
              {OWNER_INFO.initials}
            </div>
            <div className="min-w-0 text-left">
              <p className="truncate font-display text-lg font-bold text-white">
                {OWNER_INFO.name}
              </p>
              <p className="truncate text-xs text-white/75">Web Designer · Front-end</p>
            </div>
          </div>

          {!compact && (
            <div className="mt-5 space-y-2.5">
              <div className="h-2.5 w-3/4 rounded-full bg-white/30" />
              <div className="h-2 w-full rounded-full bg-white/15" />
              <div className="mt-4 grid grid-cols-3 gap-2 pt-1">
                <div className="h-11 rounded-lg" style={{ background: 'var(--coral)' }} />
                <div className="h-11 rounded-lg" style={{ background: 'var(--sun)' }} />
                <div className="h-11 rounded-lg" style={{ background: 'var(--mint)' }} />
              </div>
              <div className="flex items-center justify-between pt-2 font-mono text-[11px] text-white/75">
                <span>Figma · Tailwind</span>
                <span>JS · Python</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom caption */}
      <div className="relative flex items-end justify-between gap-4 text-left">
        <div>
          <p className="font-display text-xl font-bold leading-tight text-white">
            {OWNER_INFO.school}
          </p>
          <p className="mt-0.5 text-xs text-white/85">Web design student & builder</p>
        </div>
        {onClick && (
          <span className="shrink-0 text-xs font-semibold text-white underline-offset-4 group-hover:underline">
            View profile →
          </span>
        )}
      </div>
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={`View full profile of ${OWNER_INFO.name}`}
        className={`group block w-full overflow-hidden rounded-[28px] p-0 text-left shadow-xl transition duration-300 hover:-translate-y-1 ${className}`}
      >
        {inner}
      </button>
    );
  }

  return (
    <div className={`overflow-hidden rounded-[28px] shadow-xl ${className}`}>
      {inner}
    </div>
  );
}
