// Pengawal teks landing (Sprint B, copy 14 Dis 2026): tiada janji terlarang, blok [ISI] tersembunyi, token dikenali, pautan WA betul.
// Jalankan: node --experimental-strip-types scripts/test-landing-content.mjs
import assert from "node:assert/strict";
import { LANDING, LANDING_MAX_VIDEO } from "../src/content/landing.ts";
import { statVars, shapeStats, fill } from "../src/lib/landing-shape.ts";
import { waLink, WA_ADMIN_NOMBOR } from "../src/lib/landing-wa.ts";

// Kumpul teks yang AKAN dipaparkan sahaja (blok approved:false diabaikan sepenuhnya).
function tampil(node, out = []) {
  if (node && typeof node === "object") {
    if (node.approved === false) return out;
    for (const v of Object.values(node)) tampil(v, out);
  } else if (typeof node === "string") out.push(node);
  return out;
}
const teks = tampil(LANDING).join("\n").toLowerCase();

for (const w of ["gaji", "pendapatan", "jaminan kerja", "tinggal ", "slot terhad", "awak", "temu duga", "google form"]) {
  assert.ok(!teks.includes(w), `teks terlarang: "${w}"`);
}
assert.ok(!/\blayak\b/.test(teks), 'perkataan "layak" sebagai dakwaan tidak dibenarkan (kelayakan dibenarkan sebagai negatif)');
assert.ok(!teks.includes("[isi"), "teks [ISI] tidak boleh bocor ke bahagian yang dipaparkan");
assert.ok(teks.includes("jurulatih dan pembimbing ahz teknik"), 'mesti guna "Jurulatih dan Pembimbing AHZ Teknik"');

// Blok [ISI] wujud dan tersembunyi (bukan dibuang): ada di kod dengan approved:false.
const hidden = JSON.stringify(LANDING);
assert.ok(hidden.includes('"approved":false'), "blok [ISI] mesti approved:false");

// Bilangan item mengikut copy
assert.equal(LANDING.hero.checks.length, 6);
assert.equal(LANDING.langkah.steps.length, 4);
assert.equal(LANDING.faq.length, 6);
assert.equal(LANDING.dapat.items.length, 6);
assert.equal(LANDING.bukti.petikan.length <= 3, true, "maksimum tiga petikan");
assert.equal(LANDING.dipelajari.items.length, 6);

// Petikan peserta: tiada dakwaan kemampuan membuat pendawaian (peraturan 10).
const quotes = JSON.stringify(LANDING.bukti.petikan).toLowerCase();
for (const w of ["melaksanakan pendawaian", "troubleshooting", "yakin melakukan", "mampu", "boleh membuat"]) {
  assert.ok(!quotes.includes(w), `petikan mengandungi dakwaan terlarang: "${w}"`);
}
assert.ok(LANDING.bukti.petikan.every((t) => t.name && t.quote), "setiap petikan ada nama");
assert.ok(!("certificate" in LANDING), "contoh sijil tidak dipaparkan (keputusan Bos 13 Nov)");

// Token: setiap {token} ada dalam senarai yang diisi page.tsx; dengan config penuh tiada "{" tinggal.
const TOKEN_DIKENALI = ["video", "bab", "harga", "tarikh", "bulan_akses", "soalan_ujian", "hari_semakan", "hari_refund"];
const full = shapeStats({ lessons: 30, chapters: 19, config: { mcq_count: 40, pass_mark_mcq: 70, max_mcq_attempts: 3, access_months: 6, refund_window_days: 3, refund_progress_max_pct: 10, sla_business_days: 5, refund_deduction_sen: 500 } });
const vars = { ...statVars(full, (sen) => `RM${sen / 100}`), video: "30", bab: "19", harga: "RM149", tarikh: "Isnin" };
for (const x of tampil(LANDING)) {
  for (const m of x.matchAll(/\{(\w+)\}/g)) assert.ok(TOKEN_DIKENALI.includes(m[1]), `token tidak dikenali: {${m[1]}}`);
  const f = fill(x, vars);
  assert.ok(f !== null && !f.includes("{"), `templat tidak lengkap: ${x.slice(0, 40)}`);
}
// Config tiada tempoh akses: baris yang bergantung padanya dibuang (bukan "{bulan_akses}" atau "0 bulan").
const kosong = { ...statVars(shapeStats({ lessons: 1, chapters: 1, config: {} }), () => ""), video: "1", bab: "1", harga: "RM1", tarikh: null };
assert.equal(fill(LANDING.hero.checks[1], kosong), null);
assert.equal(fill(LANDING.liveCard.sesiSeterusnya, kosong), null, "tarikh sesi tiada = baris disembunyikan");

// Video: had keseluruhan halaman (sampel + demo + testimoni), ID dikenali, tiada iframe di luar facade.
const videoDipaparkan = [
  ...(LANDING.video.approved ? LANDING.video.items.filter((i) => i.youtubeId) : []),
  ...(LANDING.bukti.testimoniVideo.approved && LANDING.bukti.testimoniVideo.value.youtubeId ? [LANDING.bukti.testimoniVideo.value] : []),
];
assert.ok(videoDipaparkan.length <= LANDING_MAX_VIDEO, `video melebihi had ${LANDING_MAX_VIDEO}`);
assert.ok(videoDipaparkan.every((v) => /^[\w-]{11}$/.test(v.youtubeId)), "ID YouTube mesti 11 aksara");
assert.ok(LANDING.hero.image.src.endsWith(".webp") && LANDING.hero.image.alt.length > 0, "gambar hero WebP dengan teks alt");
assert.ok(LANDING.video.playlistUrl.startsWith("https://www.youtube.com/playlist?list="), "pautan playlist demo");

// Pautan WhatsApp admin (bukan kumpulan pelajar)
const wa = waLink("facebook");
assert.ok(wa.startsWith(`https://wa.me/${WA_ADMIN_NOMBOR}?text=`), "pautan wa.me ke nombor admin");
assert.ok(decodeURIComponent(wa).includes("(dari facebook)"), "sumber iklan dalam mesej");
assert.ok(!decodeURIComponent(waLink(null)).includes("(dari"), "tanpa UTM tiada sumber");
assert.ok(!decodeURIComponent(waLink("<x>")).includes("<x>"), "sumber tidak sah diabaikan");
assert.ok(!wa.includes("chat.whatsapp.com"), "bukan pautan kumpulan pelajar");

console.log("test-landing-content: OK");
