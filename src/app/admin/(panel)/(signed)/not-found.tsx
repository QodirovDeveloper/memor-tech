import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <>
      <h1 className="type-page">Bunday yozuv yoʻq</h1>
      <p className="type-lead mt-3 text-slate">U oʻchirilgan yoki manzil notoʻgʻri.</p>
      <ButtonLink href="/admin" className="mt-8">
        Boshqaruv paneli
      </ButtonLink>
    </>
  );
}
