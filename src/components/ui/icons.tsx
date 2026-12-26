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

export const Globe = ({ className = "" }: Props) => (
  <svg {...base} className={className}>
    <circle cx="10" cy="10" r="7.25" />
    <path d="M2.9 10h14.2M10 2.75c2 2 3 4.4 3 7.25s-1 5.25-3 7.25c-2-2-3-4.4-3-7.25s1-5.25 3-7.25z" />
  </svg>
);

export const Phone = ({ className = "" }: Props) => (
  <svg {...base} className={className}>
    <path d="M4.2 3.2h3l1.5 3.9-1.9 1.4a9.6 9.6 0 0 0 4.7 4.7l1.4-1.9 3.9 1.5v3c0 .6-.5 1-1.1 1A13.6 13.6 0 0 1 3.2 4.3c0-.6.4-1.1 1-1.1z" strokeLinejoin="round" />
  </svg>
);

export const Telegram = ({ className = "" }: Props) => (
  <svg {...base} className={className}>
    <path d="m2.8 9.6 14.4-5.8-2.5 12.6-4.9-3.6-2.5 2.6-.9-4.4 7.4-5.3" strokeLinejoin="round" />
  </svg>
);

export const Mail = ({ className = "" }: Props) => (
  <svg {...base} className={className}>
    <path d="M2.8 4.8h14.4v10.4H2.8zM3 5l7 5.8L17 5" strokeLinejoin="round" />
  </svg>
);

/** One circle, two halves: the light and the dark theme */
export const Halves = ({ className = "" }: Props) => (
  <svg {...base} className={className}>
    <circle cx="10" cy="10" r="7.25" />
    <path d="M10 2.75a7.25 7.25 0 0 1 0 14.5z" fill="currentColor" stroke="none" />
  </svg>
);
