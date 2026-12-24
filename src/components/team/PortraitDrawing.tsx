/**
 * How a portrait is composed: the head, the line of the eyes, the shoulders. It stands in for a missing photo,
 * and in the admin panel a new photo is placed over it, so all portraits match.
 */
export const PortraitDrawing = () => (
  <svg viewBox="0 0 400 500" className="absolute inset-0 size-full" fill="none" stroke="currentColor" aria-hidden>
    <ellipse cx="200" cy="196" rx="74" ry="98" />
    <path d="M168 288v38c0 22-104 26-128 78-10 22-12 50-12 96M232 288v38c0 22 104 26 128 78 10 22 12 50 12 96" />
    <path d="M200 40v430M60 172h280" strokeDasharray="4 7" strokeOpacity=".7" />
    <path d="M112 98h-52M112 294h-52M72 98v196M66 98l12 0M66 294h12" strokeOpacity=".7" />
  </svg>
);
