import Link from "next/link";
import { cookies } from "next/headers";
import { AuthShell, linkCls } from "@/components/auth";
import { Button } from "@/components/button";
import { EMEL_COOKIE } from "@/lib/konversi";
import { hantarSemulaEmel } from "./actions";

export default async function Page({ searchParams }: { searchParams: Promise<{ hantar?: string }> }) {
  const { hantar } = await searchParams;
  const email = (await cookies()).get(EMEL_COOKIE)?.value;
  return (
    <AuthShell title="Semak emel anda" lead={email ? `Kami hantar pautan pengesahan ke ${email}. Buka emel, tekan Sahkan, kemudian kembali ke sini untuk membayar.` : "Kami hantar pautan pengesahan ke emel anda. Buka emel, tekan Sahkan, kemudian kembali ke sini untuk membayar."}>
      {hantar === "ok" && <p role="status" className="mb-3 rounded-lg border border-border bg-paper px-3 py-2.5 text-sm">Emel pengesahan dihantar semula.</p>}
      {hantar === "gagal" && <p role="alert" className="mb-3 text-sm text-error">Tidak dapat hantar semula sekarang. Cuba sebentar lagi.</p>}
      <form action={hantarSemulaEmel} className="flex flex-col gap-3">
        <Button type="submit" variant="secondary">Hantar semula emel</Button>
      </form>
      <p className="mt-4 text-sm text-muted">Tidak jumpa? Semak folder spam atau promosi. Jika terputus selepas membuka emel, <Link className={linkCls} href="/log-masuk?next=/beli">log masuk</Link> dengan emel dan kata laluan anda, dan anda akan terus ke pembayaran.</p>
    </AuthShell>
  );
}
