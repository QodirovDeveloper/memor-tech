import { Nav } from "@/components/admin/Nav";
import { getInquiries } from "@/server/inquiries";
import { requireAdmin } from "@/server/session";
import { canSave } from "@/server/storage";

/** The constructor takes the whole screen. The rest of the panel is one press away in the narrow column. */
export default async function StudioLayout({ children }: LayoutProps<"/admin">) {
  await requireAdmin();
  const fresh = (await getInquiries()).filter((q) => q.status === "new").length;
  return (
    <div className="studio-page">
      <Nav fresh={fresh} slim />
      <main>
        {!canSave && <p className="studio-news text-alarm">Ombor ulanmagan, shuning uchun hozircha hech narsa saqlanmaydi. Vercel’da Storage boʻlimidan yopiq (Private) Blob ombor oching va Redeploy bosing.</p>}
        {children}
      </main>
    </div>
  );
}
