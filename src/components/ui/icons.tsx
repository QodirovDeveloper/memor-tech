type Props = { className?: string };

const base = { viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: 1.75, "aria-hidden": true } as const;

export const ArrowRight = ({ className = "" }: Props) => (
  <svg {...base} className={`arrow size-[1.1em] shrink-0 ${className}`}>
    <path d="M3 10h13M10.5 4.5 16 10l-5.5 5.5" />
  </svg>
);

export const ArrowDown = ({ className = "" }: Props) => (
  <svg {...base} className={`arrow arrow-down size-[1.1em] shrink-0 ${className}`}>
    <path d="M10 3v13M4.5 10.5 10 16l5.5-5.5" />
  </svg>
);

/** Opens another site */
export const ArrowOut = ({ className = "" }: Props) => (
  <svg {...base} className={`size-[1em] shrink-0 ${className}`}>
    <path d="M5.5 14.5 14.5 5.5M7.5 5.5h7v7" />
  </svg>
);

export const Plus = ({ className = "" }: Props) => (
  <svg {...base} className={className}>
    <path d="M10 3v14M3 10h14" />
  </svg>
);

export const Pause = ({ className = "" }: Props) => (
  <svg {...base} className={className}>
    <path d="M7 4.5v11M13 4.5v11" strokeWidth={2.25} />
  </svg>
);

export const Play = ({ className = "" }: Props) => (
  <svg {...base} className={className}>
    <path d="M6.5 4.4v11.2L15.5 10z" fill="currentColor" />
  </svg>
);

/** The two arrows of a section mark */
export const Section = ({ className = "" }: Props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
    <path d="M9 6v12l-6.5-6zM15 6v12l6.5-6z" />
  </svg>
);

export const Check = ({ className = "" }: Props) => (
  <svg {...base} className={className}>
    <path d="m4 10.5 4 4 8-9" />
  </svg>
);

export const ArrowUp = ({ className = "" }: Props) => (
  <svg {...base} className={className}>
    <path d="M10 17V4M4.5 9.5 10 4l5.5 5.5" />
  </svg>
);

export const Cross = ({ className = "" }: Props) => (
  <svg {...base} className={className}>
    <path d="m4.5 4.5 11 11M15.5 4.5l-11 11" />
  </svg>
);

export const Chevron = ({ className = "" }: Props) => (
  <svg {...base} className={className}>
    <path d="m5.5 8 4.5 4.5L14.5 8" />
  </svg>
);

/** One circle, two halves: the light and the dark theme */
export const Halves = ({ className = "" }: Props) => (
  <svg {...base} className={className}>
    <circle cx="10" cy="10" r="7.25" />
    <path d="M10 2.75a7.25 7.25 0 0 1 0 14.5z" fill="currentColor" stroke="none" />
  </svg>
);
