"use client";

import { useRouter } from "next/navigation";
import { saveEntry } from "@/app/admin/actions";
import { Cover } from "@/components/work/Cover";
import { colorOf, palette } from "@/data/projects/colors";
import { filters, industries, layers, statuses, type Project, type ProjectFile, type ProjectText } from "@/data/projects/types";
import { projectIn } from "@/data/projects/view";
import { locales, type Localized } from "@/i18n/config";
import { uz } from "@/i18n/uz";
import { EditorFrame, Part } from "./EditorFrame";
import { Checks, Rows, Select, Switch, Tags, Text } from "./fields";
import { Pictures } from "./Pictures";
import { useEditor } from "./useEditor";

const t = uz.project;

interface Props {
  id?: string;
  initial: ProjectFile;
  /** Names that are already used, offered while typing */
  known: { tech: string[]; platforms: string[] };
}

export function ProjectEditor({ id, initial, known }: Props) {
  const router = useRouter();
  const editor = useEditor<ProjectFile>({
    name: `projects/${id ?? "new"}`,
    initial,
    submit: (draft, force) => saveEntry("projects", id ?? null, draft, force),
    created: (p) => !id && router.replace(`/admin/projects/${p.slug}`),
  });
  const { draft: d, lang, change, errors } = editor;
  const words = d.text[lang];
  const main = d.text.uz;

  const set = (part: Partial<ProjectFile>) => change((p) => ({ ...p, ...part }));
  const inLang = (make: (w: ProjectText) => Partial<ProjectText>) => change((p) => ({ ...p, text: { ...p.text, [lang]: { ...p.text[lang], ...make(p.text[lang]) } } }));
  const inAll = (make: (w: ProjectText) => Partial<ProjectText>) =>
    change((p) => ({ ...p, text: Object.fromEntries(locales.map((l) => [l, { ...p.text[l], ...make(p.text[l]) }])) as Localized<ProjectText> }));

  /** A list of the texts: its rows are added, removed and moved in all languages, and written in one. */
  const list = <T,>(get: (w: ProjectText) => T[], put: (w: ProjectText, rows: T[]) => Partial<ProjectText>, empty: T) => ({
    rows: {
      count: get(main).length,
      onAdd: () => inAll((w) => put(w, [...get(w), empty])),
      onRemove: (i: number) => inAll((w) => put(w, get(w).filter((_, k) => k !== i))),
      onSwap: (i: number) => inAll((w) => put(w, get(w).map((row, k, all) => (k === i ? all[i + 1] : k === i + 1 ? all[i] : row)))),
    },
    at: (i: number) => ({ now: get(words)[i] ?? empty, main: get(main)[i] ?? empty, write: (row: T) => inLang((w) => put(w, get(w).map((old, k) => (k === i ? row : old)))) }),
  });
  const points = list((w) => w.problem.points, (w, points) => ({ problem: { ...w.problem, points } }), "");
  const steps = list((w) => w.solution.steps, (w, steps) => ({ solution: { ...w.solution, steps } }), { title: "", text: "" });
  const did = list((w) => w.did, (_, did) => ({ did }), "");
  const results = list((w) => w.results, (_, results) => ({ results }), { value: "", text: "" });

  return (
    <EditorFrame
      editor={editor}
      title={d.name || "Yangi loyiha"}
      back={{ href: "/admin/projects", name: "Loyihalar" }}
      entry={{ kind: "projects", id, name: d.name, view: `/work/${id}`, preview: `/admin/preview/${lang}/${id}` }}
      aside={<CardPreview slug={d.slug} card={projectIn(lang, d)} />}
    >
      <Part title="Asosiy" className="sm:grid-cols-2">
        <Text name="name" label="Nomi" value={d.name} onChange={(name) => set({ name })} max={60} error={errors.name} />
        <Text label="Turkumi" lang={lang} main={main.category} value={words.category} onChange={(category) => inLang(() => ({ category }))} max={80} placeholder={lang === "uz" ? "Klinika boshqaruvi" : undefined} />
        <div className="sm:col-span-2">
          <Text label="Bir gapda" lang={lang} main={main.summary} value={words.summary} onChange={(summary) => inLang(() => ({ summary }))} hint="Oʻntagacha soʻz" lines={1} />
        </div>
        <Text label="Mijoz" lang={lang} main={main.client} value={words.client} onChange={(client) => inLang(() => ({ client }))} max={120} />
        <Text label="Yil" value={d.year} onChange={(year) => set({ year })} max={12} />
        <Select label="Soha" value={d.industry} onChange={(industry) => set({ industry })} options={industries.map((value) => ({ value, name: t.industries[value] }))} />
        <Select label="Holati" value={d.status} onChange={(status) => set({ status })} options={statuses.map((value) => ({ value, name: t.statuses[value] }))} />
        <Checks label="Saytdagi filtr" value={d.filters} onChange={(filters) => set({ filters })} options={filters.map((value) => ({ value, name: uz.work.filters[value] }))} />
        <Tags label="Platformalar" value={d.platforms} onChange={(platforms) => set({ platforms })} known={known.platforms} placeholder="Web, Telegram" />
        <div className="sm:col-span-2">
          <Tags label="Kartadagi texnologiyalar" hint="Eng muhim uch-toʻrttasi" value={d.tech} onChange={(tech) => set({ tech })} known={known.tech} />
        </div>
        <Text name="live" type="url" label="Mahsulot havolasi" value={d.links.live ?? ""} onChange={(live) => set({ links: { ...d.links, live } })} max={400} error={errors.live} placeholder="https://" />
        <Text name="code" type="url" label="Kod havolasi" value={d.links.code ?? ""} onChange={(code) => set({ links: { ...d.links, code } })} max={400} error={errors.code} placeholder="https://github.com/" />
      </Part>

      <Part title="Rasmlar">
        <Pictures
          slug={d.slug}
          pictures={d.pictures}
          lang={lang}
          captions={words.screens}
          main={main.screens}
          onChange={(make) => change((p) => ({ ...p, pictures: make(p.pictures) }))}
          onCaption={(file, text) => inLang((w) => ({ screens: { ...w.screens, [file]: text } }))}
        />
        <Colors value={colorOf(d)} onChange={(color) => set({ color })} />
      </Part>

      <Part title={t.problem}>
        <Text label="Sarlavha" lang={lang} main={main.problem.title} value={words.problem.title} onChange={(title) => inLang((w) => ({ problem: { ...w.problem, title } }))} lines={1} />
        <Rows label="Nimalar qiynagan" one="Punkt" {...points.rows}>
          {(i) => {
            const { now, main, write } = points.at(i);
            return <Text bare label={`${i + 1}-punkt`} lang={lang} main={main} value={now} onChange={write} lines={1} />;
          }}
        </Rows>
      </Part>

      <Part title={t.solution}>
        <Text label="Sarlavha" lang={lang} main={main.solution.title} value={words.solution.title} onChange={(title) => inLang((w) => ({ solution: { ...w.solution, title } }))} lines={1} />
        <Rows label="Qadamlar" one="Qadam" {...steps.rows}>
          {(i) => {
            const { now, main, write } = steps.at(i);
            return (
              <div className="grid gap-2">
                <Text bare label={`${i + 1}-qadam sarlavhasi`} lang={lang} main={main.title} placeholder={lang === "uz" ? "Sarlavha" : undefined} value={now.title} onChange={(title) => write({ ...now, title })} />
                <Text bare label={`${i + 1}-qadam matni`} lang={lang} main={main.text} placeholder={lang === "uz" ? "Bir-ikki gap" : undefined} value={now.text} onChange={(text) => write({ ...now, text })} max={300} lines={1} />
              </div>
            );
          }}
        </Rows>
      </Part>

      <Part title={t.did}>
        <Rows label="Bajarilgan ishlar" quiet one="Ish" {...did.rows}>
          {(i) => {
            const { now, main, write } = did.at(i);
            return <Text bare label={`${i + 1}-ish`} lang={lang} main={main} value={now} onChange={write} lines={1} />;
          }}
        </Rows>
      </Part>

      <Part title={t.tech} className="sm:grid-cols-2">
        {layers.map((layer) => (
          <Tags
            key={layer}
            label={t.layers[layer]}
            value={d.stack.find((s) => s.layer === layer)?.items ?? []}
            onChange={(items) => set({ stack: layers.flatMap((l) => (l === layer ? [{ layer, items }] : d.stack.filter((s) => s.layer === l))).filter((s) => s.items.length) })}
            known={known.tech}
          />
        ))}
      </Part>

      <Part title={t.results}>
        <Rows label="Faqat isbotlasa boʻladigan raqamlar" one="Natija" max={6} {...results.rows}>
          {(i) => {
            const { now, main, write } = results.at(i);
            return (
              <div className="grid gap-2 sm:grid-cols-[8rem_minmax(0,1fr)]">
                <Text bare label={`${i + 1}-natija raqami`} lang={lang} main={main.value} placeholder={lang === "uz" ? "5 GB" : undefined} value={now.value} onChange={(value) => write({ ...now, value })} max={16} />
                <Text bare label={`${i + 1}-natija izohi`} lang={lang} main={main.text} placeholder={lang === "uz" ? "Bu nima degani?" : undefined} value={now.text} onChange={(text) => write({ ...now, text })} lines={1} />
              </div>
            );
          }}
        </Rows>
      </Part>

      <Part title="Bosh sahifa" className="gap-y-0!">
        <Switch label="Yuqoridagi namoyishda aylansin" hint="Bosh sarlavha ostidagi katta ekran" checked={Boolean(d.reel)} onChange={(on) => set({ reel: on || undefined })} />
        <Switch label="Birinchi natijasi “Raqamlarda” boʻlimida chiqsin" checked={Boolean(d.fact)} onChange={(on) => set({ fact: on || undefined })} />
      </Part>
    </EditorFrame>
  );
}

/** The card of the home page, as it will look */
function CardPreview({ slug, card }: { slug: string; card: Project }) {
  return (
    <aside aria-label="Saytdagi karta" className="max-xl:hidden">
      <div className="group sticky top-16 pt-9 lg:pt-12">
        <p className="type-note mb-3 text-slate">Saytda shunday koʻrinadi</p>
        <div className="overflow-hidden rounded-[14px] text-white" style={{ background: card.cover.color }}>
          <p className="px-5 pt-5 text-[1.625rem] leading-tight font-[700] tracking-[-0.03em] [overflow-wrap:anywhere]">{card.name || "Nomi"}</p>
          <p className="mt-1 px-5 text-[0.875rem] font-[640] uppercase opacity-85">{card.category}</p>
          <Cover slug={slug} cover={card.cover} sizes={{ desktop: "560px", phone: "200px" }} className="mt-2 aspect-[6/5]" />
        </div>
        <p className="type-title mt-5 font-[520]">{card.summary}</p>
        <p className="mt-3 text-slate">
          {card.platforms.join(", ")}
          <br />
          {card.tech.join(", ")}
        </p>
      </div>
    </aside>
  );
}

/** The colour behind the screens. Names are written over it in white, so it has to be a dark one. */
function Colors({ value, onChange }: { value: string; onChange: (color: string) => void }) {
  const own = !palette.includes(value);
  return (
    <fieldset className="min-w-0">
      <legend className="pb-2 font-[560]">Muqova rangi</legend>
      <div className="flex flex-wrap gap-2">
        {palette.map((c) => (
          <button key={c} type="button" aria-label={c} aria-pressed={c === value} onClick={() => onChange(c)} className="swatch" style={{ background: c }} />
        ))}
        <label className="swatch" data-on={own || undefined} style={{ background: own ? value : "conic-gradient(#a63457, #8a5a12, #0b7a1e, #123f6d, #5b3a86, #a63457)" }}>
          <span className="sr-only">Boshqa rang</span>
          <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="absolute inset-0 size-full cursor-pointer opacity-0" />
        </label>
      </div>
    </fieldset>
  );
}
