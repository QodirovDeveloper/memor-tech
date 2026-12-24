import "server-only";

/** Tells when a key has been seen more than `max` times in the last `minutes`. Counted per server instance. */
export function limiter(max: number, minutes: number) {
  const time = minutes * 60_000;
  const seen = new Map<string, number[]>();
  return (key: string) => {
    const now = Date.now();
    const recent = (seen.get(key) ?? []).filter((t) => now - t < time);
    recent.push(now);
    seen.set(key, recent);
    if (seen.size > 5000) for (const [k, times] of seen) if (times.every((t) => now - t >= time)) seen.delete(k);
    return recent.length > max;
  };
}

/** The address of the visitor. A proxy adds it at the end; whatever stands before it may be made up. */
export const visitor = (headers: Headers) => headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "unknown";
