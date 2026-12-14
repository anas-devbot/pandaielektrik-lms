import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/auth";
import { laluanCallbackGagal } from "@/lib/konversi";

// Pautan dalam emel (pengesahan daftar dan tetapan semula kata laluan) tiba di sini dengan ?code= (PKCE).
// Tukar kod kepada sesi, kemudian ke `next` (hanya laluan dalaman, lihat safeNext).
export async function GET(req: NextRequest) {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? req.url;
  const code = req.nextUrl.searchParams.get("code");
  const nextRaw = safeNext(req.nextUrl.searchParams.get("next"));
  const next = nextRaw ?? "/dashboard";
  if (!code) return NextResponse.redirect(new URL("/log-masuk", base));
  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  // Pautan dibuka di browser lain / sudah disahkan: halaman mesra di log masuk, bukan ralat tetapan semula kata laluan.
  if (error) return NextResponse.redirect(new URL(laluanCallbackGagal(nextRaw), base));
  return NextResponse.redirect(new URL(next, base));
}
