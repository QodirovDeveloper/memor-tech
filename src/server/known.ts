import "server-only";
import { getContent } from "./content";

const sorted = (names: string[]) => [...new Set(names)].sort((a, b) => a.localeCompare(b));

/** Names of technologies and platforms that are already on the site. The panel offers them while someone types. */
export async function knownNames() {
  const [projects, team] = await Promise.all([getContent("projects"), getContent("team")]);
  return {
    tech: sorted([...projects.flatMap((p) => [...p.tech, ...p.stack.flatMap((s) => s.items)]), ...team.flatMap((m) => m.tech)]),
    platforms: sorted(["Web", "Android", "iOS", "Telegram", "CRM", ...projects.flatMap((p) => p.platforms)]),
  };
}
