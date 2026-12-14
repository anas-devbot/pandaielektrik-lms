import { redirect } from "next/navigation";
import { getCourse, rm } from "@/lib/course";
import { getProfile } from "@/lib/auth";
import { salesOpen } from "@/lib/sales";
import BeliForm from "./form";

// Satu skrin "Semak dan bayar": ringkasan, harga dari courses.price (server), terma, butang bayar.
export default async function Page() {
  const p = await getProfile();
  if (!p) redirect("/daftar?next=/beli");
  if (!salesOpen(p.email)) redirect("/");
  const course = await getCourse();
  if (!course) redirect("/");
  const cfg = course.config as Record<string, number>;
  return (
    <main className="mx-auto w-full max-w-md p-6">
      <h1 className="text-2xl font-semibold">Semak dan bayar</h1>
      <section className="mt-4 rounded-lg border border-border bg-paper p-4 text-sm">
        <p className="font-serif text-base font-semibold">{course.title}</p>
        <p className="mt-1 flex justify-between"><span>Harga</span><b>{rm(course.price)}</b></p>
        <p className="mt-1 text-muted">Akses {cfg.access_months ?? "?"} bulan, sijil AHZ Teknik</p>
        <p className="mt-1 text-muted">Akaun: {p.email}</p>
        <p className="mt-1 text-muted">Nama pada sijil: <strong className="text-ink">{p.fullName}</strong>. Pastikan betul sebelum bayar. Jika salah, hubungi admin sebelum bayar.</p>
      </section>
      <BeliForm sla={cfg.sla_business_days} refundDays={cfg.refund_window_days} priceLabel={rm(course.price)} />
    </main>
  );
}
