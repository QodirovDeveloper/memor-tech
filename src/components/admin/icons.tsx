type Props = { className?: string };

const base = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.75, "aria-hidden": true } as const;

export const Layout = ({ className = "" }: Props) => (
  <svg {...base} className={className}>
    <path d="M3.5 4.5h17v15h-17zM3.5 9h17M9.5 9v10.5" />
  </svg>
);

export const Inbox = ({ className = "" }: Props) => (
  <svg {...base} className={className}>
    <path d="M3.5 13.5 6.5 5h11l3 8.5V19h-17zM3.5 13.5h5l1.2 2.5h4.6l1.2-2.5h5" />
  </svg>
);

export const Screens = ({ className = "" }: Props) => (
  <svg {...base} className={className}>
    <path d="M12.5 17H3V5h18v4.5M15.5 12.5H21V20h-5.5z" />
  </svg>
);

export const People = ({ className = "" }: Props) => (
  <svg {...base} className={className}>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2.5 19.5c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M15.5 4.9a3.5 3.5 0 0 1 0 6.2M18 14.1c2.1.8 3.5 2.8 3.5 5.4" />
  </svg>
);

export const Quote = ({ className = "" }: Props) => (
  <svg {...base} className={className}>
    <path d="M3.5 4.5h17v12h-9L7 20.5v-4H3.5zM8 9h8M8 12.5h5" />
  </svg>
);

export const At = ({ className = "" }: Props) => (
  <svg {...base} className={className}>
    <circle cx="12" cy="12" r="3.75" />
    <path d="M15.75 8.25v5.25a2.4 2.4 0 0 0 4.8 0V12A8.55 8.55 0 1 0 17 18.9" />
  </svg>
);

export const Leave = ({ className = "" }: Props) => (
  <svg {...base} className={className}>
    <path d="M10 4H4v16h6M9 12h11M15.5 7.5 20 12l-4.5 4.5" />
  </svg>
);

export const Trash = ({ className = "" }: Props) => (
  <svg {...base} className={className}>
    <path d="M4 6.5h16M9 6.5V4h6v2.5M6 6.5 7 20h10l1-13.5M10 10.5v5.5M14 10.5v5.5" />
  </svg>
);

export const Copy = ({ className = "" }: Props) => (
  <svg {...base} className={className}>
    <path d="M8.5 8.5V4h11v11.5H15M4.5 8.5H15V20H4.5z" />
  </svg>
);

export const Picture = ({ className = "" }: Props) => (
  <svg {...base} className={className}>
    <path d="M3.5 4.5h17v15h-17zM3.5 16l5-5 4 4 2.5-2.5 5.5 5.5" />
    <circle cx="15.5" cy="8.75" r="1.5" />
  </svg>
);
