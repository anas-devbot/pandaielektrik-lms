"use client";
import Link from "next/link";
import { useActionState, useRef, useState } from "react";
import { daftar } from "./actions";
import { PASSWORD_MIN, cadangKataLaluan } from "@/lib/password";
import { Button } from "@/components/button";
import { Field, FormError } from "@/components/auth";

// Medan ringkas sahaja: nama, emel, kata laluan, telefon. Maklumat tambahan dibuang (copy 12 Dis 2026, bahagian 10).
export default function DaftarForm({ tujuan, next }: { tujuan?: "affiliate"; next?: string }) {
  const [state, action, pending] = useActionState(daftar, undefined);
  const pwRef = useRef<HTMLInputElement>(null);
  const [tunjuk, setTunjuk] = useState(false);
  const cadang = () => {
    if (pwRef.current) pwRef.current.value = cadangKataLaluan();
    setTunjuk(true); // supaya pelajar boleh baca dan simpan kata laluan cadangan
  };
  return (
    <form action={action} className="flex flex-col gap-3">
      <Field id="full_name" label="Nama penuh (seperti pada sijil anda)" help="Guna nama sebenar. Nama ini akan dipaparkan pada sijil anda." name="full_name" defaultValue={state?.fullName} required autoComplete="name" />
      <Field id="email" label="Emel" name="email" type="email" defaultValue={state?.email} required autoComplete="email" />
      <Field id="password" label={`Kata laluan (sekurang-kurangnya ${PASSWORD_MIN} aksara)`} name="password" type={tunjuk ? "text" : "password"} minLength={PASSWORD_MIN} required autoComplete="new-password" inputRef={pwRef} />
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <Button type="button" variant="secondary" onClick={cadang} className="w-auto">Cadang kata laluan</Button>
        <label className="flex min-h-10 items-center gap-2">
          <input type="checkbox" checked={tunjuk} onChange={(e) => setTunjuk(e.target.checked)} className="size-5" />
          Tunjuk kata laluan
        </label>
      </div>
      <Field id="phone" label="Nombor telefon (nombor yang aktif WhatsApp)" name="phone" type="tel" placeholder="cth 012-3456789" defaultValue={state?.phone} required autoComplete="tel" />

      <label className="flex items-start gap-3 text-sm">
        <input name="privacy" type="checkbox" required className="mt-0.5 size-5 shrink-0" />
        <span>Saya telah membaca dan bersetuju dengan <Link className="font-semibold underline underline-offset-4" href="/privasi" target="_blank" rel="noopener noreferrer">Notis Privasi</Link>.</span>
      </label>
      {state?.error && <FormError>{state.error}</FormError>}
      <input type="hidden" name="tujuan" value={tujuan ?? "pelajar"} />
      <input type="hidden" name="next" value={next ?? "/beli"} />
      <Button type="submit" loading={pending}>Daftar &amp; Teruskan ke Pembayaran</Button>
      <p className="text-xs text-muted">Bayaran selamat melalui Bayarcash (FPX, kad atau e-wallet).</p>
    </form>
  );
}
