import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { isAdmin, passwordIsSet } from "@/server/session";

export const metadata: Metadata = { title: "Kirish" };

export default async function Login() {
  if (await isAdmin()) redirect("/admin");
  return (
    <main className="grid min-h-svh lg:grid-cols-2">
      <div data-ground="night" className="relative isolate flex flex-col justify-between gap-16 overflow-hidden bg-black p-[clamp(1.25rem,4.2vw,4.5rem)] text-white">
        <Image src="/scene/hall-wide.webp" alt="" fill sizes="(max-width: 1023px) 100vw, 60vw" quality={85} loading="eager" className="-z-10 object-cover object-[78%_60%] opacity-80" />
        <p className="text-[1.3125rem]">
          <Logo />
        </p>
        <h1 className="type-display">
          Boshqaruv <br />
          paneli
        </h1>
      </div>
      <div className="relative flex flex-col justify-center p-[clamp(1.25rem,4.2vw,4.5rem)] max-lg:justify-start max-lg:pt-12">
        <ThemeToggle label="Rangni almashtirish" className="absolute top-3 right-3 max-lg:hidden" />
        <div className="w-full max-w-[26rem]">{passwordIsSet() ? <LoginForm /> : <NoPassword />}</div>
      </div>
    </main>
  );
}

function NoPassword() {
  const name = <code className="font-[600]">ADMIN_PASSWORD</code>;
  return (
    <>
      <h2 className="type-headline">Parol hali qoʻyilmagan</h2>
      {process.env.VERCEL ? (
        <ol className="mt-5 grid gap-3">
          <li>1. Vercel’da loyihaning Settings → Environment Variables boʻlimini oching.</li>
          <li>2. {name} nomi bilan kamida 10 belgili parol qoʻshing.</li>
          <li>3. Deployments boʻlimida oxirgi versiyaga Redeploy bosing.</li>
        </ol>
      ) : (
        <ol className="mt-5 grid gap-3">
          <li>
            1. Sayt papkasidagi <code className="font-[600]">.env.local</code> fayliga {name}= qatorini qoʻshing.
          </li>
          <li>2. Kamida 10 belgili parol yozing.</li>
          <li>3. Saytni qayta ishga tushiring.</li>
        </ol>
      )}
    </>
  );
}
