import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import { getLanding, rm } from "@/lib/course";
import { salesOpen } from "@/lib/sales";
import { LANDING } from "@/content/landing";
import { getLandingStats } from "@/lib/landing-stats";
import { fill, statVars, type Vars } from "@/lib/landing-shape";
import { ATTR_COOKIE, decodeAttr } from "@/lib/konversi";
import { waLink } from "@/lib/landing-wa";
import { BTN_KEDUA, BTN_UTAMA, Bullets, Checklist, Faq, Footer, Petikan, Saiful, Section, TestimoniVideo, VideoSection } from "@/components/landing/sections";
import { StickyCta } from "@/components/landing/sticky-cta";

export const dynamic = "force-dynamic"; // katalog dan tarikh live dikemas kini admin tanpa deploy (cache dibatal melalui tag "landing")

// Checkout (/beli) masih untuk kursus pertama sahaja. CTA daftar hanya untuk kursus DIY sehingga checkout pelbagai kursus siap.
const SLUG_DAFTAR = "kursus-elektrik";
const DAFTAR_HREF = "/daftar?next=/beli";

// Tajuk dibaca dari DB (kursus DIY); ayat kongsi ditetapkan Bos (13 Nov 2026). Gambar: src/app/opengraph-image.tsx.
export async function generateMetadata(): Promise<Metadata> {
  const { courses } = await getLanding();
  const title = courses.find((c) => c.slug === SLUG_DAFTAR)?.title ?? "Pandai Elektrik";
  const description = "Belajar sendiri ikut masa anda, bersama AHZ Teknik";
  return { title, description, alternates: { canonical: "/" }, openGraph: { title, description, url: "/", siteName: "Pandai Elektrik", locale: "ms_MY", type: "website" }, twitter: { card: "summary_large_image", title, description } };
}

export default async function Home({ searchParams }: { searchParams: Promise<{ utm_source?: string }> }) {
  const supabase = await createClient();
  // Data katalog dari cache, serentak dengan semakan sesi log masuk.
  const [{ courses }, { data: { user } }, sp, jar] = await Promise.all([getLanding(), supabase.auth.getUser(), searchParams, cookies()]);
  const open = salesOpen(user?.email);
  const sumber = sp.utm_source ?? decodeAttr(jar.get(ATTR_COOKIE)?.value)?.utm_source ?? null;
  const fmt = new Intl.DateTimeFormat("ms-MY", { dateStyle: "full", timeStyle: "short", timeZone: "Asia/Kuala_Lumpur" });
  const main = courses.find((c) => c.slug === SLUG_DAFTAR) ?? null;
  const stats = main ? await getLandingStats(main.id) : null;
  const sesi = main?.sessions[0];

  // Token dari DB/config. Nilai yang tiada (cth 0 video) membuatkan baris itu dibuang, bukan dipaparkan sebagai 0.
  const vars: Vars | null = stats && main ? {
    ...statVars(stats, rm),
    video: stats.videos > 0 ? String(stats.videos) : null,
    bab: stats.chapters > 0 ? String(stats.chapters) : null,
    harga: rm(main.price),
    tarikh: sesi ? fmt.format(new Date(sesi.starts_at)) : null,
  } : null;
  const t = (s: string) => (vars ? fill(s, vars) : null);
  const senarai = (xs: readonly string[]) => xs.flatMap((x) => { const y = t(x); return y ? [y] : []; });
  const tampil = (b: { approved: boolean }) => b.approved; // blok approved:false tidak dipaparkan langsung

  const langkah = LANDING.langkah.steps.flatMap((x) => { const y = t(x.text); return y ? [{ ...x, text: y }] : []; });
  const heroChecks = senarai(LANDING.hero.checks);
  const heroStrip = senarai(LANDING.hero.statStrip);
  const faqItems = LANDING.faq.flatMap((f) => {
    const a = f.a.flatMap((x) => { const y = t(x); return y ? [y] : []; });
    return a.length ? [{ q: f.q, a }] : [];
  });
  const lain = courses.filter((c) => c.slug !== SLUG_DAFTAR);
  const waHref = waLink(sumber);

  return (
    <div className="min-h-screen bg-lpaper font-sans text-lteks">
      <header className="border-b border-lgaris bg-white">
        <div className="mx-auto flex w-full max-w-2xl items-center gap-3 px-4 py-3">
          <Image src="/icon.png" alt="" width={32} height={32} className="size-8 rounded-full" />
          <span className="text-lg font-bold">Pandai Elektrik</span>
          <Link href={user ? "/dashboard" : "/log-masuk"} className="ml-auto text-sm font-bold underline underline-offset-4">{user ? "Akaun saya" : "Log masuk"}</Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl px-4 pb-28 pt-8 md:pb-16 md:pt-12">
        {!main && <h1 className="text-[30px] font-bold">Kursus belum tersedia</h1>}

        {main && (
          <>
            <section id="hero" aria-labelledby="hero-h1">
              <p className="text-sm font-bold text-navy">{main.title}</p>
              <h1 id="hero-h1" className="mt-2 text-[30px] font-bold leading-[1.15] md:text-5xl">{LANDING.hero.h1}</h1>
              <p className="mt-3 text-base leading-relaxed md:text-[17px]">{LANDING.hero.sub}</p>
              <Image src={LANDING.hero.image.src} alt={LANDING.hero.image.alt} width={LANDING.hero.image.width} height={LANDING.hero.image.height} priority sizes="(min-width: 672px) 672px, 100vw" className="mt-6 h-auto w-full rounded-xl" />
              <div className="mt-5"><Checklist items={heroChecks} /></div>
              {heroStrip.length > 0 && (
                <ul className="mt-5 flex flex-wrap gap-2" aria-label="Ringkasan kursus">
                  {heroStrip.map((s) => <li key={s} className="rounded-md border border-lgaris bg-white px-3 py-1.5 text-sm font-semibold">{s}</li>)}
                </ul>
              )}
              <p className="mt-6 text-xl font-bold">{t(LANDING.hero.priceLine)}</p>
              {open ? (
                <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                  <Link href={DAFTAR_HREF} className={BTN_UTAMA}>Daftar &amp; Terus Belajar</Link>
                  <a href={waHref} target="_blank" rel="noopener noreferrer" className={BTN_KEDUA}>Tanya kami di WhatsApp</a>
                </div>
              ) : (
                <>
                  <p className="mt-4 rounded-md border border-lgaris bg-white p-3">Pendaftaran belum dibuka. Sila kembali tidak lama lagi.</p>
                  <a href={waHref} target="_blank" rel="noopener noreferrer" className={`${BTN_KEDUA} mt-3`}>Tanya kami di WhatsApp</a>
                </>
              )}
              <p className="mt-3 text-sm text-lkelabu">{LANDING.hero.disclaimer}</p>
              <p className="mt-2 text-sm">Bayaran tertakluk kepada <Link className="font-bold underline underline-offset-4" href="/terma">terma dan syarat</Link>.</p>
            </section>

            <section aria-labelledby="live-h" className="mt-10 rounded-xl border border-lgaris bg-white p-5 md:p-6">
              <h2 id="live-h" className="text-xl font-bold leading-snug md:text-2xl">{LANDING.liveCard.title}</h2>
              <p className="mt-1 font-semibold text-navy">{LANDING.liveCard.subtitle}</p>
              <p className="mt-3 text-base leading-relaxed">{LANDING.liveCard.text}</p>
              <div className="mt-4"><Checklist items={LANDING.liveCard.points} /></div>
              <p className="mt-4 text-sm text-lkelabu">{LANDING.liveCard.note}</p>
              {t(LANDING.liveCard.sesiSeterusnya) && <p className="mt-4 rounded-md bg-lpaper px-3 py-2 font-bold">{t(LANDING.liveCard.sesiSeterusnya)}</p>}
            </section>

            <Section title={LANDING.bukti.title}>
              <div className="flex flex-col gap-5">
                {tampil(LANDING.bukti.saiful) && <Saiful />}
                <TestimoniVideo />
                <Petikan />
              </div>
            </Section>

            <Section title="Untuk siapa kursus ini">
              <div className="flex flex-col gap-4">
                <div className="rounded-xl border border-lgaris bg-white p-5">
                  <h3 className="mb-3 text-lg font-bold">{LANDING.untukSiapa.sesuai.title}</h3>
                  <Bullets items={LANDING.untukSiapa.sesuai.items} />
                </div>
                <div className="rounded-xl border border-lgaris bg-white p-5">
                  <h3 className="mb-3 text-lg font-bold">{LANDING.untukSiapa.bukan.title}</h3>
                  <Bullets items={LANDING.untukSiapa.bukan.items} />
                </div>
                {tampil(LANDING.untukSiapa.boleh) && (
                  <div className="rounded-xl border border-lgaris bg-white p-5">
                    <h3 className="mb-3 text-lg font-bold">{LANDING.untukSiapa.boleh.value.title}</h3>
                    <Bullets items={LANDING.untukSiapa.boleh.value.items} />
                  </div>
                )}
                <p className="text-sm text-lkelabu">{LANDING.untukSiapa.nota}</p>
              </div>
            </Section>

            <Section title={LANDING.langkah.title}>
              <ol className="flex flex-col gap-3">
                {langkah.map((s) => (
                  <li key={s.n} className="flex gap-4 rounded-xl border border-lgaris bg-white p-4">
                    <span aria-hidden className="font-sans text-3xl font-bold text-navy">{s.n}</span>
                    <div>
                      <p className="font-bold">{s.title}</p>
                      <p className="mt-1 text-[15px] leading-relaxed text-lkelabu">{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="mt-3 rounded-md bg-lpaper p-3 text-sm font-semibold">{LANDING.langkah.nota}</p>
            </Section>

            <VideoSection />

            <Section title={LANDING.dipelajari.title}>
              <Checklist items={LANDING.dipelajari.items} />
            </Section>

            <Section title={LANDING.dapat.title}>
              <Checklist items={senarai(LANDING.dapat.items)} />
            </Section>

            <Section title="Soalan lazim">
              <Faq items={faqItems} />
            </Section>

            {lain.length > 0 && (
              <Section title="Kursus lain dan kelas langsung">
                <div className="flex flex-col gap-6">
                  {lain.map((c) => (
                    <section key={c.id} className="rounded-lg border border-lgaris bg-white p-4">
                      {c.poster_key && (
                        // Poster dikecilkan kepada 720×900 semasa muat naik. Dihidang melalui /api/poster (R2 privat, tiada URL R2 didedahkan).
                        <img src={`/api/poster/${c.slug}`} alt={`Poster ${c.title}`} width={720} height={900} loading="lazy"
                          className="mb-4 aspect-[4/5] w-full rounded-md object-cover" />
                      )}
                      <h3 className="text-xl font-bold">{c.title}</h3>
                      {c.summary && <p className="mt-2">{c.summary}</p>}
                      <p className="mt-3 text-2xl font-bold">{rm(c.price)}</p>
                      {c.cta_url && (
                        <a href={c.cta_url} target="_blank" rel="noopener noreferrer" className={`${BTN_KEDUA} mt-3 sm:w-auto`}>Sertai kumpulan WhatsApp</a>
                      )}
                      {c.sessions.length > 0 && (
                        <ul className="mt-5 flex flex-col gap-2">
                          {c.sessions.map((s) => (
                            <li key={s.id} className="rounded-md border border-lgaris p-3">
                              <p>{fmt.format(new Date(s.starts_at))}{s.status === "full" ? " (penuh)" : ""}</p>
                              {s.venue_or_link && <p className="text-sm">{s.venue_or_link}</p>}
                            </li>
                          ))}
                        </ul>
                      )}
                    </section>
                  ))}
                </div>
              </Section>
            )}

            <section id="cta-akhir" aria-labelledby="akhir-h" className="mt-14 rounded-xl bg-navy p-6 text-white md:p-8">
              <h2 id="akhir-h" className="text-2xl font-bold leading-tight md:text-[32px]">{LANDING.ctaAkhir.title}</h2>
              <p className="mt-3 text-base leading-relaxed">{t(LANDING.ctaAkhir.text)}</p>
              {open ? (
                <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                  <Link href={DAFTAR_HREF} className={BTN_UTAMA}>Daftar &amp; Terus Belajar</Link>
                  <a href={waHref} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[52px] w-full items-center justify-center rounded-md border-2 border-white px-5 text-base font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kuning sm:w-auto">Tanya kami di WhatsApp</a>
                </div>
              ) : (
                <p className="mt-5 rounded-md border border-white/40 p-3">Pendaftaran belum dibuka. Sila kembali tidak lama lagi.</p>
              )}
              <p className="mt-4 text-sm opacity-90">{t(LANDING.ctaAkhir.note)} <Link href="/terma" className="font-bold underline underline-offset-4">Terma &amp; Syarat</Link></p>
            </section>
          </>
        )}

        <Footer waHref={waHref} />
      </main>

      {main && open && <StickyCta href={DAFTAR_HREF} label="Daftar & Terus Belajar" priceText={rm(main.price)} />}
    </div>
  );
}
