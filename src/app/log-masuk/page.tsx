import Link from "next/link";
import { safeNext } from "@/lib/auth";
import { AuthShell, linkCls } from "@/components/auth";
import LogMasukForm from "./form";

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string; notis?: string }> }) {
  const { next, notis } = await searchParams;
  return (
    <AuthShell title="Log masuk" lead="Teruskan pembelajaran anda." below={<>Belum ada akaun? <Link className={linkCls} href="/daftar">Daftar</Link></>}>
      {/* Dihantar dari /auth/callback bila pautan emel gagal (biasanya sudah disahkan di peranti lain). */}
      {notis === "sah" && (
        <div className="mb-3 rounded-lg border border-border bg-paper px-3 py-2.5 text-sm">
          <p className="font-semibold">Emel anda mungkin sudah disahkan.</p>
          <p className="mt-1 text-muted">Log masuk untuk teruskan ke pembayaran.</p>
        </div>
      )}
      <LogMasukForm next={safeNext(next) ?? ""} />
      <p className="mt-4 text-sm"><Link className={linkCls} href="/lupa-kata-laluan">Lupa kata laluan?</Link></p>
    </AuthShell>
  );
}
