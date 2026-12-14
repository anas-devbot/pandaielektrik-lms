// Ujian unit untuk aliran daftar → bayar (fungsi tulen dalam src/lib/konversi.ts).
// Jalankan: node --experimental-strip-types scripts/test-konversi.mjs
import assert from "node:assert/strict";
import { attrDariUrl, decodeAttr, encodeAttr, laluanCallbackGagal, laluanTanpaSesi, selepasDaftar, utmUntukPesanan } from "../src/lib/konversi.ts";

const sp = (q) => new URLSearchParams(q);
let lulus = 0;
const uji = (nama, fn) => { fn(); lulus++; console.log("ok -", nama); };

uji("utm dan fbclid ditangkap, nilai buruk diabaikan", () => {
  assert.deepEqual(attrDariUrl(sp("utm_source=fb&utm_medium=cpc&utm_campaign=mei&fbclid=ABC_1-2")), { utm_source: "fb", utm_medium: "cpc", utm_campaign: "mei", fbclid: "ABC_1-2" });
  assert.deepEqual(attrDariUrl(sp("utm_source=<script>&utm_medium=ok")), { utm_medium: "ok" });
  assert.equal(attrDariUrl(sp("ref=ABC")), null);
});

uji("cookie attr: roundtrip, rosak/palsu ditolak", () => {
  const a = { utm_source: "fb", utm_campaign: "mei" };
  assert.deepEqual(decodeAttr(encodeAttr(a)), a);
  assert.equal(decodeAttr(undefined), null);
  assert.equal(decodeAttr("%7Bbukan-json"), null);
  assert.equal(decodeAttr("123"), null);
  assert.deepEqual(decodeAttr(JSON.stringify({ utm_source: "x y<z", utm_medium: "ok" })), { utm_medium: "ok" });
});

uji("utm untuk orders: null bila tiada atribusi", () => {
  assert.deepEqual(utmUntukPesanan(null), { utm_source: null, utm_medium: null, utm_campaign: null });
  assert.deepEqual(utmUntukPesanan({ utm_source: "fb" }), { utm_source: "fb", utm_medium: null, utm_campaign: null });
});

uji("middleware: /beli tanpa sesi → /daftar?next=/beli", () => {
  assert.equal(laluanTanpaSesi("/beli"), "/daftar?next=/beli");
  assert.equal(laluanTanpaSesi("/beli/x"), "/daftar?next=/beli");
  assert.equal(laluanTanpaSesi("/dashboard"), "/log-masuk?next=%2Fdashboard");
});

uji("selepas daftar dengan sesi: ke /beli (tiada open redirect)", () => {
  assert.equal(selepasDaftar(false, "/beli"), "/beli");
  assert.equal(selepasDaftar(false, undefined), "/beli");
  assert.equal(selepasDaftar(false, "//evil.example"), "/beli");
  assert.equal(selepasDaftar(false, "/dashboard"), "/dashboard");
  assert.equal(selepasDaftar(true, "/beli"), "/affiliate/dashboard");
});

uji("callback gagal: halaman mesra, bukan ralat reset kata laluan", () => {
  assert.equal(laluanCallbackGagal("/beli"), "/log-masuk?next=%2Fbeli&notis=sah");
  assert.equal(laluanCallbackGagal(null), "/log-masuk?next=%2Fdashboard&notis=sah");
  assert.equal(laluanCallbackGagal("/kemaskini-kata-laluan"), "/lupa-kata-laluan?ralat=pautan");
});

console.log(`\n${lulus} ujian lulus`);
