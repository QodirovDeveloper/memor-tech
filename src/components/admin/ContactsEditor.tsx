"use client";

import { saveContacts } from "@/app/admin/actions";
import type { Contacts } from "@/data/site";
import { formatPhone } from "@/lib/contact";
import { EditorFrame } from "./EditorFrame";
import { Text } from "./fields";
import { useEditor } from "./useEditor";

export function ContactsEditor({ initial }: { initial: Contacts }) {
  const editor = useEditor<Contacts>({ name: "contacts", initial, submit: saveContacts });
  const { draft: d, change, errors } = editor;
  const input = (name: keyof Contacts) => ({ name, value: d[name] ?? "", onChange: (v: string) => change((c) => ({ ...c, [name]: v })), error: errors[name] });
  return (
    <EditorFrame editor={editor} title="Aloqa">
      <p className="type-lead mt-3 max-w-[32em] text-slate">Saytdagi forma yonida, menyuda va pastki qismda chiqadi. Boʻsh qoldirilgani koʻrinmaydi.</p>
      <div className="mt-9 grid max-w-[34rem] gap-7 border-t border-ink pt-7">
        <Text {...input("phone")} value={d.phone?.startsWith("+998") ? formatPhone(d.phone) : (d.phone ?? "")} type="tel" label="Telefon" placeholder="+998 90 123 45 67" max={24} hint="Sayt tepasida va aloqa boʻlimida chiqadi" />
        <Text {...input("email")} type="email" label="Email" />
        <Text {...input("telegram")} type="url" label="Telegram" placeholder="@username" max={80} />
        <Text {...input("github")} type="url" label="GitHub" placeholder="https://github.com/" max={400} />
        <Text {...input("linkedin")} type="url" label="LinkedIn" placeholder="https://www.linkedin.com/company/" max={400} />
      </div>
    </EditorFrame>
  );
}
