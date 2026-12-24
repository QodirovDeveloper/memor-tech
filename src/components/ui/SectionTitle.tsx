import type { ReactNode } from "react";

export function SectionTitle({ id, children, className = "" }: { id: string; children: ReactNode; className?: string }) {
  return (
    <h2 id={id} className={`type-display rise ${className}`}>
      {children}
    </h2>
  );
}
