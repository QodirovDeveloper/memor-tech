import { Ready } from "@/components/builder/Ready";
import { requireAdmin } from "@/server/session";

export default async function CanvasPage() {
  await requireAdmin();
  return <Ready />;
}
