// Aliran daftar → bayar (Sprint A). Fungsi tulen tanpa import alias supaya boleh diuji terus dengan node --experimental-strip-types.

export const ATTR_COOKIE = "attr";
// ponytail: tetap 30 hari. Ini atribusi pemasaran, bukan polisi affiliate (affiliate_cookie_days kekal di config).
export const ATTR_MAX_AGE_SEC = 60 * 60 * 24 * 30;
export const EMEL_COOKIE = "daftar_emel";

export type Attr = { utm_source?: string; utm_medium?: string; utm_campaign?: string; fbclid?: string };

const KEYS = ["utm_source", "utm_medium", "utm_campaign", "fbclid"] as const;
// Nilai pendek dan selamat sahaja (huruf, nombor, titik, sengkang, garis bawah, titik dua, pipe). Lain diabaikan senyap.
const bersih = (v: string | null | undefined) => (v && /^[\w.\-:|]{1,100}$/.test(v) ? v : undefined);

/** Tangkap UTM dan fbclid daripada query URL. Tiada satu pun → null. */
export function attrDariUrl(sp: URLSearchParams): Attr | null {
  const out: Attr = {};
  for (const k of KEYS) {
    const v = bersih(sp.get(k));
    if (v) out[k] = v;
  }
  return Object.keys(out).length ? out : null;
}

// Next.js mengekod nilai cookie sendiri; jangan encode dua kali.
export function encodeAttr(a: Attr): string {
  return JSON.stringify(a);
}

/** Baca cookie attr. Kandungan rosak atau dipalsukan diabaikan (null). */
export function decodeAttr(raw: string | undefined): Attr | null {
  if (!raw) return null;
  try {
    const o: unknown = JSON.parse(raw);
    if (!o || typeof o !== "object") return null;
    const entries: string[][] = Object.entries(o as Record<string, unknown>).map(([k, v]) => [k, typeof v === "string" ? v : ""]);
    return attrDariUrl(new URLSearchParams(entries));
  } catch {
    return null;
  }
}

/** Nilai untuk kolum orders.utm_* (fbclid tiada kolum, tidak disimpan). */
export function utmUntukPesanan(a: Attr | null) {
  return { utm_source: a?.utm_source ?? null, utm_medium: a?.utm_medium ?? null, utm_campaign: a?.utm_campaign ?? null };
}

/** Middleware: laluan tanpa sesi. /beli → pendaftaran dengan tujuan semula, laluan lain → log masuk. */
export function laluanTanpaSesi(pathname: string): string {
  if (pathname === "/beli" || pathname.startsWith("/beli/")) return "/daftar?next=/beli";
  return `/log-masuk?next=${encodeURIComponent(pathname)}`;
}

/** Selepas daftar dengan sesi terus ada: ke mana. Hanya dua destinasi dibenarkan (tiada open redirect). */
export function selepasDaftar(affiliate: boolean, next: unknown): string {
  if (affiliate) return "/affiliate/dashboard";
  return next === "/dashboard" ? "/dashboard" : "/beli";
}

/** Callback gagal (pautan dibuka di browser lain, atau sudah digunakan). Kata laluan kekal ke halaman tuntutan semula. */
export function laluanCallbackGagal(next: string | null): string {
  if (next?.startsWith("/kemaskini-kata-laluan")) return "/lupa-kata-laluan?ralat=pautan";
  return `/log-masuk?next=${encodeURIComponent(next ?? "/dashboard")}&notis=sah`;
}
