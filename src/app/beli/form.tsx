"use client";
import Link from "next/link";
import { useActionState } from "react";
import { buatPesanan } from "./actions";
import { Button } from "@/components/button";

export default function BeliForm({ sla, refundDays, priceLabel }: { sla?: number; refundDays?: number; priceLabel: string }) {
  const [state, action, pending] = useActionState(buatPesanan, undefined);
  return (
    <form action={action} className="mt-4 flex flex-col gap-3">
      {refundDays && <p className="text-sm">Bayaran balik dalam {refundDays} hari selepas bayar dan sebelum menyertai kelas live.</p>}
      {sla && <p className="text-sm">Semakan subjektif, skematik dan praktikal dilakukan dalam tempoh {sla} hari bekerja.</p>}
      <label className="flex items-start gap-2 text-sm">
        <input name="terms" type="checkbox" required className="mt-1 size-5 shrink-0" />
        <span>Saya telah membaca dan bersetuju dengan <Link className="underline" href="/terma" target="_blank">Terma &amp; Syarat</Link>, termasuk dasar bayaran balik.</span>
      </label>
      {state?.error && <p role="alert" className="text-sm text-error">{state.error}</p>}
      <Button type="submit" loading={pending}>Bayar {priceLabel}</Button>
      <p className="text-xs text-muted">Anda akan dibawa ke halaman Bayarcash untuk membayar.</p>
    </form>
  );
}
