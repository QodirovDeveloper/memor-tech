/** Stands in for a photo that is not there yet: a quiet figure in the tones of the page */
export const NoPortrait = ({ note }: { note?: string }) => (
  <div className="portrait no-portrait">
    <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMax slice" aria-hidden>
      <path d="M200 98c-43 0-76 38-76 90s33 104 76 104 76-52 76-104-33-90-76-90zM12 500c0-92 44-142 124-158 18 20 40 30 64 30s46-10 64-30c80 16 124 66 124 158z" />
    </svg>
    {note && <p>{note}</p>}
  </div>
);
