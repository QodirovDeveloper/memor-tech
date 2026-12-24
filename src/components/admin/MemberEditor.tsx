"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveEntry } from "@/app/admin/actions";
import { PortraitDrawing } from "@/components/team/PortraitDrawing";
import type { MemberFile, MemberText } from "@/data/team";
import { EditorFrame, Part } from "./EditorFrame";
import { Tags, Text } from "./fields";
import { PortraitTool } from "./PortraitTool";
import { PICTURE_TYPES } from "./upload";
import { useEditor } from "./useEditor";

const links = [
  ["telegram", "Telegram", "@username"],
  ["github", "GitHub", "https://github.com/"],
  ["linkedin", "LinkedIn", "https://www.linkedin.com/in/"],
  ["site", "Sayt", "https://"],
] as const;

export function MemberEditor({ id, initial, known }: { id?: string; initial: MemberFile; known: string[] }) {
  const router = useRouter();
  const [file, setFile] = useState<File>();
  const editor = useEditor<MemberFile>({
    name: `team/${id ?? "new"}`,
    initial,
    submit: (draft, force) => saveEntry("team", id ?? null, draft, force),
    created: (m) => !id && router.replace(`/admin/team/${m.id}`),
  });
  const { draft: d, lang, change, errors } = editor;
  const set = (part: Partial<MemberFile>) => change((m) => ({ ...m, ...part }));
  const write = (part: Partial<MemberText>) => change((m) => ({ ...m, text: { ...m.text, [lang]: { ...m.text[lang], ...part } } }));

  return (
    <EditorFrame editor={editor} title={d.name || "Yangi aʼzo"} back={{ href: "/admin/team", name: "Jamoa" }} entry={{ kind: "team", id, name: d.name, view: "/#team" }}>
      <div className="grid gap-x-12 gap-y-2 md:grid-cols-[15rem_minmax(0,1fr)]">
        <Part title="Portret">
          <div className="max-md:max-w-60">
            <div className={`portrait ${d.photo ? "" : "draft text-black"}`}>{d.photo ? <Image src={d.photo} alt={d.name} fill sizes="240px" quality={85} /> : <PortraitDrawing />}</div>
            <div className="mt-1 flex flex-wrap gap-x-5">
              <label className="link inline-flex min-h-11 cursor-pointer items-center font-[580] text-leaf focus-within:outline-2 focus-within:outline-(--focus)">
                <input
                  type="file"
                  accept={PICTURE_TYPES}
                  className="sr-only"
                  onChange={(e) => {
                    setFile(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
                {d.photo ? "Almashtirish" : "Surat tanlash"}
              </label>
              {d.photo && (
                <button type="button" onClick={() => set({ photo: undefined })} className="link min-h-11 text-slate">
                  Olib tashlash
                </button>
              )}
            </div>
          </div>
          {file && (
            <PortraitTool
              file={file}
              onClose={() => setFile(undefined)}
              onDone={(photo) => {
                set({ photo });
                setFile(undefined);
              }}
            />
          )}
        </Part>
        <Part title="Karta">
          <Text name="name" label="Ism va familiya" value={d.name} onChange={(name) => set({ name })} max={60} error={errors.name} />
          <Text label="Lavozimi" lang={lang} main={d.text.uz.role} value={d.text[lang].role} onChange={(role) => write({ role })} max={80} placeholder={lang === "uz" ? "Backend dasturchi" : undefined} />
          <Text label="Bir gapda" lang={lang} main={d.text.uz.bio} value={d.text[lang].bio} onChange={(bio) => write({ bio })} lines={1} hint="Nimaga javob beradi?" />
          <Tags label="Texnologiyalar" value={d.tech} onChange={(tech) => set({ tech })} known={known} />
        </Part>
      </div>
      <Part title="Havolalar" className="sm:grid-cols-2">
        {links.map(([key, name, placeholder]) => (
          <Text key={key} name={key} type="url" label={name} value={d.links[key] ?? ""} onChange={(v) => set({ links: { ...d.links, [key]: v } })} max={400} error={errors[key]} placeholder={placeholder} />
        ))}
      </Part>
    </EditorFrame>
  );
}
