import { PRIVACY_NOTICE } from "@/content/privacy";

// Notis privasi dalam skrin sendiri (dipautkan dari halaman daftar). Teks tidak diubah dari content/privacy.ts.
export default function Page() {
  const n = PRIVACY_NOTICE;
  return (
    <main className="mx-auto w-full max-w-2xl p-6">
      <h1 className="text-2xl font-semibold">{n.title}</h1>
      <p className="mt-2 font-semibold">{n.org}</p>
      <p className="mt-3">{n.intro}</p>
      {n.sections.map((s) => (
        <section key={s.heading} className="mt-5">
          <h2 className="text-lg font-medium">{s.heading}</h2>
          {s.paragraphs.map((t) => <p key={t} className="mt-2">{t}</p>)}
        </section>
      ))}
      {n.closing.map((t) => <p key={t} className="mt-5">{t}</p>)}
    </main>
  );
}
