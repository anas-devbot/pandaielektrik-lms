"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { EMEL_COOKIE } from "@/lib/konversi";

// Hantar semula emel pengesahan. Emel dibaca daripada cookie server (bukan URL, bukan input klien).
export async function hantarSemulaEmel() {
  const email = (await cookies()).get(EMEL_COOKIE)?.value;
  if (!email) redirect("/daftar");
  const supabase = await createClient();
  const { error } = await supabase.auth.resend({
    type: "signup", email,
    options: { emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback?next=/beli` },
  });
  redirect(error ? "/daftar/semak-emel?hantar=gagal" : "/daftar/semak-emel?hantar=ok");
}
