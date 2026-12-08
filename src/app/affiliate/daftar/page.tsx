import Link from "next/link";
import { redirect } from "next/navigation";
import { PRIVACY_NOTICE } from "@/content/privacy";
import { getProfile } from "@/lib/auth";
import { AuthShell, linkCls } from "@/components/auth";
import DaftarForm from "@/app/daftar/form";

// Program affiliate terbuka (keputusan Bos, Dec 2026): dipautkan dari /affiliate. Tiada pembelian kursus diperlukan.
// Pendaftaran akaun affiliate: akaun pengguna biasa (peranan student). Staf tidak boleh mohon (lihat bolehAffiliate).
// Selepas daftar, pengguna dibawa ke /affiliate/dashboard (destinasi tetap dalam daftar/actions.ts).
export default async function Page() {
  if (await getProfile()) redirect("/affiliate");
  return (
    <AuthShell
      title="Daftar akaun affiliate"
      lead="Akaun untuk program affiliate PandaiElektrik. Tiada pembelian kursus diperlukan untuk mohon."
      below={<>Sudah ada akaun? <Link className={linkCls} href="/log-masuk?next=%2Faffiliate">Log masuk</Link></>}
    >
      <DaftarForm notice={PRIVACY_NOTICE} tujuan="affiliate" />
    </AuthShell>
  );
}
