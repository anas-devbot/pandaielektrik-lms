import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { rm } from "@/lib/course";
import { WHATSAPP_PELAJAR_URL } from "@/content/pautan";

export const dynamic = "force-dynamic";

// Return URL Bayarcash TIDAK menentukan bayaran (CLAUDE.md #2): halaman ini hanya papar status order daripada DB.
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const { data: o } = await supabase.from("orders").select("order_number, amount, status, paid_at, payment_url").eq("id", id).maybeSingle(); // RLS: pesanan sendiri
  if (!o) notFound();
  return (
    <main className="mx-auto w-full max-w-md p-6">
      <h1 className="text-2xl font-semibold">Pesanan {o.order_number}</h1>
      <p className="mt-2">Jumlah: {rm(o.amount)}</p>
      {o.status === "paid" ? (
        <>
          <h2 className="mt-4 text-lg font-semibold">Bayaran berjaya. Terima kasih.</h2>
          <section className="mt-3 rounded-lg border border-border bg-paper p-4">
            <h3 className="font-semibold">Langkah 1 (wajib): sertai kumpulan WhatsApp pelajar</h3>
            <a className="mt-3 flex min-h-[52px] items-center justify-center rounded-md bg-ink px-4 font-semibold text-paper" href={WHATSAPP_PELAJAR_URL} target="_blank" rel="noopener noreferrer">Sertai kumpulan WhatsApp</a>
            <p className="mt-3 text-sm text-muted">Jurulatih dan Pembimbing AHZ Teknik akan maklumkan jadual dan langkah seterusnya dalam kumpulan. Kelas live diadakan selepas 3 hari dari tarikh pendaftaran anda.</p>
          </section>
          <p className="mt-3"><b>Langkah 2:</b> Mula belajar. <Link className="underline" href="/dashboard">Ke dashboard</Link></p>
          <p className="mt-3 text-sm text-muted">Jika anda berubah fikiran, anda boleh memohon bayaran balik dalam 3 hari selepas bayar dan sebelum menyertai kelas live.</p>
        </>
      ) : o.status === "refunded" ? (
        <p className="mt-2">Pesanan ini telah dipulangkan.</p>
      ) : (
        <>
          <p className="mt-2">Pembayaran sedang disemak. Muat semula halaman ini sebentar lagi.</p>
          {o.payment_url && <p className="mt-2 text-sm">Belum bayar? <a className="underline" href={o.payment_url}>Buka pautan bayaran</a> (sah 1 jam). Jika tamat, <Link className="underline" href="/beli">cipta pesanan baharu</Link>.</p>}
        </>
      )}
    </main>
  );
}
