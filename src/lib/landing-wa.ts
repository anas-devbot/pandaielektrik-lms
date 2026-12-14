// Pautan WhatsApp ADMIN untuk landing (bukan kumpulan pelajar). Sumber iklan dari UTM bila ada.
export const WA_ADMIN_NOMBOR = "60139132763";

export function waLink(sumber?: string | null): string {
  const s = sumber && /^[\w.\-]{1,40}$/.test(sumber) ? ` (dari ${sumber})` : "";
  const mesej = `Salam, saya berminat dengan kursus Pandai Elektrik${s}. Boleh saya tahu lebih lanjut?`;
  return `https://wa.me/${WA_ADMIN_NOMBOR}?text=${encodeURIComponent(mesej)}`;
}
