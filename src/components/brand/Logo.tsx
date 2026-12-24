import { site } from "@/data/site";

/** The company mark, a T inside an M. Its two colours come from the ground it stands on (system.css). */
function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="356 338 728 653" aria-hidden className={className}>
      <path
        fill="var(--mark-m)"
        d="M361.4 470.6C404 540 480 573.5 552.8 571.5L554.5 989.3 356.4 988.5ZM858 529.8C870.5 492 907 460.4 952.6 447 1001 434.8 1066 449.3 1078.7 533.3L1083.6 990H887.5V559.5C886 545.5 876 536 858 529.8Z"
      />
      <path
        fill="var(--mark-t)"
        d="M356.8 338.8 876.8 341.5C930 347 980 370 1018.5 408.5 912.1 401.8 839.3 456.8 818.6 539.6L816.3 990.3 625.4 989.5 624.3 535C478.3 551.4 364.4 496 356.8 338.8Z"
      />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-[0.5em] ${className}`}>
      <Mark className="h-[1.2em] w-auto" />
      <span className="font-[680] tracking-[-0.05em]">{site.name}</span>
    </span>
  );
}
