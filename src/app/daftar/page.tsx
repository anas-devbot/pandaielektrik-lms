import Link from "next/link";
import { getCourse, rm } from "@/lib/course";
import { AuthShell, linkCls } from "@/components/auth";
import DaftarForm from "./form";

const LANGKAH = ["Cipta akaun", "Bayar", "Mula belajar"];

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const course = await getCourse(); // harga dibaca dari DB; tiada kursus = baris konteks disembunyikan
  const context = course ? (
    <div className="mb-3 flex items-center justify-between gap-3 rounded-lg border border-border bg-paper px-3 py-2.5 text-sm">
      <span className="text-muted">Anda mendaftar untuk<b className="block font-serif text-[15px] font-semibold text-ink">{course.title}</b></span>
      <b className="font-serif text-base">{rm(course.price)}</b>
    </div>
  ) : null;
  // Penunjuk langkah: langkah 1 aktif. aria-current untuk pembaca skrin.
  const penunjuk = (
    <ol className="mb-4 flex items-center gap-2 text-xs text-muted" aria-label="Langkah pendaftaran">
      {LANGKAH.map((t, i) => (
        <li key={t} aria-current={i === 0 ? "step" : undefined} className={`flex items-center gap-2 ${i === 0 ? "font-semibold text-ink" : ""}`}>
          <span className={`flex size-5 items-center justify-center rounded-full border text-[11px] ${i === 0 ? "border-ink bg-ink text-paper" : "border-border"}`}>{i + 1}</span>
          {t}{i < LANGKAH.length - 1 && <span aria-hidden className="ml-1 text-border">›</span>}
        </li>
      ))}
    </ol>
  );
  return (
    <AuthShell title="Cipta akaun anda" lead="Satu akaun untuk akses penuh program. Bayaran dibuat pada langkah seterusnya." context={context} below={<>Sudah ada akaun? <Link className={linkCls} href="/log-masuk">Log masuk</Link></>}>
      {penunjuk}
      <DaftarForm next={next === "/dashboard" ? "/dashboard" : "/beli"} />
    </AuthShell>
  );
}
