import { Nav } from "@/components/admin/Nav";
import { getInquiries } from "@/server/inquiries";
import { requireAdmin } from "@/server/session";
import { canSave } from "@/server/storage";

export default async function SignedLayout({ children }: LayoutProps<"/admin">) {
  await requireAdmin();
  const fresh = (await getInquiries()).filter((q) => q.status === "new").length;
  return (
    <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <Nav fresh={fresh} />
      <main className="mx-auto w-full max-w-[82rem] px-5 pt-8 pb-28 md:px-10 lg:px-14 lg:pt-12 lg:pb-24">
        {!canSave && (
          <p className="mb-8 border-l-2 border-alarm pl-4 text-alarm">Ombor ulanmagan, shuning uchun hozircha hech narsa saqlanmaydi. Vercel’da Storage boʻlimidan yopiq (Private) Blob ombor ochib, loyihaga ulang va Redeploy bosing.</p>
        )}
        {children}
      </main>
    </div>
  );
}
