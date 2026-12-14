import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { LANDING } from "@/content/landing";
import { LandingVideo } from "@/components/landing/video-facade";

// Blok approved:false tidak dipaparkan langsung (tiada placeholder kepada awam).
export function Section({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="mt-12 first:mt-0">
      <h2 className="font-sans text-[24px] font-bold leading-tight text-lteks md:text-[32px]">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function Checklist({ items }: { items: readonly string[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {items.map((t) => (
        <li key={t} className="flex gap-3 text-base leading-relaxed md:text-[17px]">
          <svg aria-hidden viewBox="0 0 24 24" className="mt-1 size-5 shrink-0 fill-none stroke-lhijau" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l4 4 10-10" /></svg>
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

export function Bullets({ items }: { items: readonly string[] }) {
  return (
    <ul className="flex list-disc flex-col gap-2 pl-5 text-base leading-relaxed md:text-[17px]">
      {items.map((t) => <li key={t}>{t}</li>)}
    </ul>
  );
}

export function Saiful() {
  const b = LANDING.bukti.saiful.value;
  return (
    <figure className="flex flex-col gap-4 rounded-xl border border-lgaris bg-white p-5 sm:flex-row sm:items-center">
      <Image src={b.photo} alt="Gambar Mohd Saiful Akmal bin A. Karim" width={96} height={96} loading="lazy" className="size-24 shrink-0 rounded-full object-cover" />
      <div>
        <p className="font-sans text-lg font-bold">{b.nama}</p>
        <p className="mt-2 text-base leading-relaxed">{b.teks}</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {b.chips.map((c) => <li key={c} className="rounded-full bg-lpaper px-3 py-1 text-sm font-semibold">{c}</li>)}
        </ul>
      </div>
    </figure>
  );
}

export function Petikan() {
  return (
    <div className="flex flex-col gap-3">
      {LANDING.bukti.petikan.map((p) => (
        <figure key={p.name} className="rounded-xl border border-lgaris bg-white p-4">
          <blockquote className="text-[15px] leading-relaxed">&ldquo;{p.quote}&rdquo;</blockquote>
          <figcaption className="mt-2 text-sm font-semibold">{p.name}</figcaption>
        </figure>
      ))}
      <p className="text-sm text-lkelabu">{LANDING.bukti.petikanLabel}</p>
    </div>
  );
}

// Video: facade, iframe youtube-nocookie hanya selepas klik. Had halaman ialah LANDING_MAX_VIDEO (lihat content/landing.ts).
export function VideoSection() {
  const v = LANDING.video;
  const items = v.items.filter((i) => i.youtubeId);
  if (!v.approved || items.length === 0) return null;
  return (
    <Section title={v.title}>
      <div className="flex flex-col gap-6">
        {items.map((i) => (
          <div key={i.youtubeId}>
            <p className="font-semibold">{i.judul}</p>
            <LandingVideo youtubeId={i.youtubeId} title={i.judul} />
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm"><a className="font-bold underline underline-offset-4" href={v.playlistUrl} target="_blank" rel="noopener noreferrer">{v.playlistLabel}</a></p>
    </Section>
  );
}

export function TestimoniVideo() {
  const t = LANDING.bukti.testimoniVideo;
  if (!t.approved || !t.value.youtubeId) return null;
  return (
    <figure>
      <LandingVideo youtubeId={t.value.youtubeId} title={t.value.judul} />
      <figcaption className="mt-2 text-sm text-lkelabu">{t.value.label}</figcaption>
    </figure>
  );
}

export function Faq({ items }: { items: { q: string; a: string[] }[] }) {
  return (
    <div className="divide-y divide-lgaris rounded-lg border border-lgaris bg-white">
      {items.map((f) => (
        <details key={f.q} className="group px-4">
          <summary className="flex min-h-[52px] cursor-pointer items-center justify-between gap-3 py-2 text-base font-semibold focus-visible:outline-2 focus-visible:outline-navy">
            {f.q}
            <span aria-hidden className="shrink-0 text-xl group-open:rotate-45">+</span>
          </summary>
          <div className="flex flex-col gap-2 pb-4 text-[15px] leading-relaxed text-lkelabu">
            {f.a.map((t) => <p key={t}>{t}</p>)}
          </div>
        </details>
      ))}
    </div>
  );
}

export function Footer({ waHref }: { waHref: string }) {
  const f = LANDING.footer;
  return (
    <footer className="mt-16 border-t border-lgaris pb-10 pt-8 text-sm text-lkelabu">
      <p>{f.org}</p>
      <nav aria-label="Pautan footer" className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
        <Link className="underline underline-offset-4" href="/terma">Terma &amp; Syarat</Link>
        <Link className="underline underline-offset-4" href="/privasi">Notis Privasi</Link>
        <a className="underline underline-offset-4" href={waHref} target="_blank" rel="noopener noreferrer">WhatsApp admin</a>
      </nav>
    </footer>
  );
}

export const BTN_UTAMA = "inline-flex min-h-[52px] w-full items-center justify-center rounded-md bg-kuning px-5 text-base font-bold text-kuning-teks focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy sm:w-auto";
export const BTN_KEDUA = "inline-flex min-h-[52px] w-full items-center justify-center rounded-md border-2 border-navy px-5 text-base font-bold text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy sm:w-auto";
