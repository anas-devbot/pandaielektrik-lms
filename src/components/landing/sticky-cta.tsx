"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

// Bar bawah telefon. Muncul selepas hero, hilang bila blok CTA akhir (#cta-akhir) kelihatan. Guna IntersectionObserver.
export function StickyCta({ href, label, priceText }: { href: string; label: string; priceText: string }) {
  const [heroKelihatan, setHeroKelihatan] = useState(true);
  const [akhirKelihatan, setAkhirKelihatan] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("hero");
    const akhir = document.getElementById("cta-akhir");
    if (!hero || !akhir || typeof IntersectionObserver === "undefined") return;
    const o1 = new IntersectionObserver(([e]) => setHeroKelihatan(e.isIntersecting));
    const o2 = new IntersectionObserver(([e]) => setAkhirKelihatan(e.isIntersecting));
    o1.observe(hero);
    o2.observe(akhir);
    return () => { o1.disconnect(); o2.disconnect(); };
  }, []);

  const tunjuk = !heroKelihatan && !akhirKelihatan; // awal: hero kelihatan, jadi bar tersembunyi
  return (
    <div aria-hidden={!tunjuk} className={`fixed inset-x-0 bottom-0 z-20 border-t border-lgaris bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur md:hidden ${tunjuk ? "" : "hidden"}`}>
      <div className="mx-auto flex max-w-2xl items-center gap-3">
        <div className="shrink-0 leading-tight">
          <p className="text-lg font-bold">{priceText}</p>
          <Link href="/terma" className="text-xs text-lkelabu underline underline-offset-2">Terma</Link>
        </div>
        <Link href={href} tabIndex={tunjuk ? 0 : -1} className="inline-flex min-h-[52px] flex-1 items-center justify-center rounded-md bg-kuning px-4 text-base font-bold text-kuning-teks focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy">{label}</Link>
      </div>
    </div>
  );
}
