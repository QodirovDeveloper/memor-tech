import Image from "next/image";

/** The screen that is being built, the same one in every step. */
const SCREEN = "/work/dr-nazirjonov/queue";

/**
 * One strip of a product at one of four stages: empty grid, drawing, half built, finished.
 * Side by side the strips join into a single screen; `strip` says which quarter this one shows.
 * On phones the strips stand alone and all show the left part of the screen.
 */
export function ProcessDrawing({ stage, strip }: { stage: number; strip: number }) {
  const picture = (kind: "built" | "drawing", className = "") => (
    <span className={`strip ${className}`} style={{ "--strip": strip } as React.CSSProperties}>
      <Image
        src={kind === "built" ? `${SCREEN}.webp` : `${SCREEN}.lines.webp`}
        alt=""
        width={2880}
        height={1800}
        sizes="(max-width: 767px) 190vw, 96vw"
        quality={kind === "built" ? 75 : 60}
      />
    </span>
  );

  return (
    <div aria-hidden className={`process-drawing ${stage < 2 ? "draft" : "bg-white"}`}>
      {stage === 0 && (
        <svg viewBox="0 0 330 420" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full text-black" fill="none" stroke="currentColor">
          <path d="M70 0v420M250 0v420M0 96h330M0 330h330" strokeDasharray="14 6 2 6" strokeOpacity=".75" />
          <circle cx="70" cy="96" r="7" />
          <circle cx="250" cy="96" r="7" />
          <circle cx="70" cy="330" r="7" />
          <circle cx="250" cy="330" r="7" />
          <path d="M70 372h180M70 364v16M250 364v16" />
        </svg>
      )}
      {stage === 1 && picture("drawing")}
      {stage === 2 && (
        <>
          <div className="draft absolute inset-0 [clip-path:inset(52%_0_0_0)]">{picture("drawing")}</div>
          {picture("built", "half")}
          <span className="absolute inset-x-0 top-[52%] h-0.5 bg-white" />
        </>
      )}
      {stage === 3 && picture("built")}
    </div>
  );
}
