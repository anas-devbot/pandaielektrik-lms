// Ujian landing (pelawat awam) terhadap app + Supabase LOCAL. Mula app: npx next dev -H 127.0.0.1 -p 3101
// Guna: node --experimental-strip-types --env-file=.env.local scripts/test-landing.mjs
import { createClient } from "@supabase/supabase-js";
import { LANDING } from "../src/content/landing.ts";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3101";
const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL;
if (!/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(URL_)) { console.error("Hanya Supabase LOCAL"); process.exit(2); }
const db = createClient(URL_, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
let fail = 0; const ok = (c, m) => { console.log(`${c ? "lulus" : "GAGAL"}: ${m}`); if (!c) fail++; };

const { data: course } = await db.from("courses").select("price, config").eq("slug", "kursus-elektrik").single();
const res = await fetch(BASE + "/");
const html = await res.text();
const text = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;| /g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").toLowerCase();
const cfg = course.config;

ok(res.status === 200, "GET / = 200");
ok(new RegExp(`rm ?${course.price / 100}\\b`).test(text), "harga dari DB dipaparkan");
ok(html.includes('href="/terma"'), "pautan terma dan syarat wujud");
ok(text.includes("bagaimana kursus ini berjalan") && text.includes("soalan lazim"), "seksyen langkah dan soalan lazim");
ok(text.includes("belajar daripada orang yang berpengalaman"), "seksyen bukti");
ok(text.includes("jurulatih dan pembimbing ahz teknik"), "sebutan Jurulatih dan Pembimbing AHZ Teknik");
ok(text.includes("bukan lesen") && text.includes("kompetensi"), "penafian lesen dan kompetensi");
for (const h of LANDING.langkah.steps) ok(text.includes(h.title.toLowerCase()), `langkah ${h.n}: ${h.title}`);
for (const w of ["gaji", "pendapatan", "slot terhad", "temu duga", "google form"]) ok(!text.includes(w), `tiada teks terlarang: ${w}`);
ok(!/\blayak\b/.test(text), 'tiada dakwaan "layak" (kelayakan dibenarkan)');
ok(!text.includes("[isi") && !text.includes("draf: menunggu") && !text.includes("[menunggu"), "awam tidak nampak penanda [ISI] atau DRAF");
ok(!text.includes("kenali tenaga pengajar"), "seksyen pengajar lama dibuang");
ok(!text.includes("contoh sijil"), "contoh sijil tidak dipaparkan");
ok(text.includes(`dalam ${cfg.refund_window_days} hari selepas bayar`), "tetingkap refund dari config (copy FAQ)");
ok(text.includes(`${cfg.sla_business_days} hari bekerja`), "semakan dari config (hari bekerja)");
ok(text.includes(`akses ${cfg.access_months} bulan`), "tempoh akses dari config");
ok(text.includes(`${cfg.mcq_count} soalan`), "bilangan soalan ujian dari config");
ok(text.includes("90%"), "syarat 90% setiap video");
ok(!/\{\w+\}/.test(text), "tiada token templat tertinggal");
ok(html.includes("https://wa.me/60139132763"), "butang WhatsApp admin (nombor admin)");
ok(html.includes("/landing/hero-kelas.webp"), "gambar hero dipaparkan");
ok((html.match(/Main video:/g) ?? []).length === 3, "tiga facade video (had 3)");
ok(!html.includes("youtube-nocookie.com/embed"), "iframe YouTube tiada sebelum klik (facade)");
ok(html.includes("youtube.com/playlist?list=PLV6eS7vlPetQ"), "pautan playlist demo");
ok(!html.includes("chat.whatsapp.com/CQ79V5OFc5mChxAO6HkSHf"), "tiada pautan kumpulan pelajar di landing");
ok(!html.includes('href="/beli"'), "jualan ditutup: tiada pautan /beli untuk awam");
ok(text.includes("pendaftaran belum dibuka"), "mesej pendaftaran belum dibuka");
ok(!/<img[^>]+src="[^"]*r2\./i.test(html), "tiada URL R2 didedahkan");
console.log(fail ? `${fail} GAGAL` : "semua lulus");
process.exit(fail ? 1 : 0);
