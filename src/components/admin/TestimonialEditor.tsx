"use client";

import { useRouter } from "next/navigation";
import { saveEntry } from "@/app/admin/actions";
import type { TestimonialFile } from "@/data/testimonials";
import { EditorFrame, Part } from "./EditorFrame";
import { Select, Switch, Text } from "./fields";
import { useEditor } from "./useEditor";

interface Props {
  id?: string;
  initial: TestimonialFile;
  projects: { slug: string; name: string }[];
}

export function TestimonialEditor({ id, initial, projects }: Props) {
  const router = useRouter();
  const editor = useEditor<TestimonialFile>({
    name: `testimonials/${id ?? "new"}`,
    initial,
    submit: (draft, force) => saveEntry("testimonials", id ?? null, draft, force),
    created: (q) => !id && router.replace(`/admin/testimonials/${q.id}`),
  });
  const { draft: d, lang, change, errors } = editor;
  const set = (part: Partial<TestimonialFile>) => change((q) => ({ ...q, ...part }));
  const write = (part: Partial<TestimonialFile["text"]["uz"]>) => change((q) => ({ ...q, text: { ...q.text, [lang]: { ...q.text[lang], ...part } } }));

  return (
    <EditorFrame editor={editor} title={d.name || "Yangi fikr"} back={{ href: "/admin/testimonials", name: "Fikrlar" }} entry={{ kind: "testimonials", id, name: d.name, view: "/#testimonials" }}>
      <Part title="Mijoz soʻzlari" className="sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Text label="Fikr" lang={lang} main={d.text.uz.quote} value={d.text[lang].quote} onChange={(quote) => write({ quote })} max={600} lines={3} />
        </div>
        <Text name="name" label="Ism" value={d.name} onChange={(name) => set({ name })} max={60} error={errors.name} />
        <Text label="Lavozimi" lang={lang} main={d.text.uz.position} value={d.text[lang].position} onChange={(position) => write({ position })} max={80} />
        <Text label="Kompaniya" value={d.company ?? ""} onChange={(company) => set({ company })} max={80} />
        <Select label="Loyiha" value={d.project ?? ""} onChange={(project) => set({ project })} options={[{ value: "", name: "Tanlanmagan" }, ...projects.map((p) => ({ value: p.slug, name: p.name }))]} />
        <div className="border-y border-rule sm:col-span-2">
          <Switch label="Mijoz rozi" hint="Fikri, ismi va kompaniyasi saytda chiqishiga ruxsat bergan" checked={Boolean(d.agreed)} onChange={(on) => set({ agreed: on || undefined })} />
        </div>
      </Part>
    </EditorFrame>
  );
}
