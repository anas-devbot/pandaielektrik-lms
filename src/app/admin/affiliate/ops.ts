"use server";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { adminClient } from "@/lib/supabase/admin";

export type OpState = { error?: string; ok?: string } | undefined;

const RALAT: Record<string, string> = {
  bad_transition: "Tukar status ini tidak dibenarkan dari keadaan semasa.",
  note_required: "Nota wajib diisi untuk tindakan ini.",
  ref_required: "Rujukan transfer bank wajib diisi.",
  bad_status: "Payout ini tidak lagi berstatus menunggu bayaran.",
  payout_non_positive: "Jumlah payout tidak positif, tidak boleh dibayar.",
  not_found: "Rekod tidak dijumpai.",
  config_affiliate_tiada: "Kadar affiliate belum ditetapkan dalam config kursus.",
  actor_not_admin: "Hanya admin boleh melakukan tindakan ini.",
  bad_code: "Kod mesti 4 hingga 20 huruf atau nombor, tanpa simbol atau ruang.",
  not_student: "Hanya akaun pelajar boleh dijadikan affiliate.",
  already_affiliate: "Akaun ini sudah ada rekod affiliate.",
  has_history: "Rekod ini ada sejarah komisen, payout atau pelarasan dan tidak boleh dipadam.",
  "duplicate key value violates unique constraint \"affiliates_code_ci\"": "Kod ini sudah digunakan. Pilih kod lain.",
};
const mesej = (e: { message: string }) => RALAT[e.message] ?? "Tindakan gagal. Cuba lagi.";

// Luluskan / tolak / gantung affiliate. Peraturan transisi dan nota wajib ada dalam fungsi SQL.
export async function tukarStatus(_: OpState, form: FormData): Promise<OpState> {
  const me = await requireRole(["admin"]);
  const { error } = await adminClient().rpc("affiliate_set_status", {
    p_actor: me.id,
    p_affiliate: String(form.get("affiliate") ?? ""),
    p_to: String(form.get("to") ?? ""),
    p_note: String(form.get("note") ?? ""),
  });
  if (error) return { error: mesej(error) };
  revalidatePath("/admin/affiliate");
  revalidatePath("/affiliate/dashboard");
  return { ok: "Status dikemas kini." };
}

// Admin padam rekod affiliate yang DITOLAK (tiada sejarah kewangan). Nota wajib. Pemohon boleh mohon semula.
export async function padamAffiliate(_: OpState, form: FormData): Promise<OpState> {
  const me = await requireRole(["admin"]);
  const { error } = await adminClient().rpc("affiliate_delete_rejected", {
    p_actor: me.id,
    p_affiliate: String(form.get("affiliate") ?? ""),
    p_note: String(form.get("note") ?? ""),
  });
  if (error) return { error: RALAT[error.message] ?? mesej(error) };
  revalidatePath("/admin/affiliate");
  revalidatePath("/admin");
  return { ok: "Rekod dipadam. Direkod dalam admin_actions. Pemohon boleh mohon semula." };
}

// Admin tambah affiliate untuk pelajar sedia ada. Terus 'approved'. Nota wajib. Emel dicari melalui find_user_by_email.
export async function tambahAffiliate(_: OpState, form: FormData): Promise<OpState> {
  const me = await requireRole(["admin"]);
  const db = adminClient();
  const email = String(form.get("email") ?? "").trim();
  const code = String(form.get("code") ?? "").trim();
  const note = String(form.get("note") ?? "");
  const { data: uid } = await db.rpc("find_user_by_email", { p_email: email });
  if (!uid) return { error: "Akaun dengan emel ini tidak dijumpai. Pelajar mesti daftar dahulu." };
  const { error } = await db.rpc("affiliate_create_manual", { p_actor: me.id, p_user: uid as string, p_code: code, p_note: note });
  if (error) return { error: RALAT[error.message] ?? mesej(error) };
  revalidatePath("/admin/affiliate");
  revalidatePath("/admin");
  revalidatePath("/affiliate/dashboard");
  return { ok: "Affiliate ditambah dan diluluskan. Direkod dalam admin_actions." };
}

// Tandakan payout 'due' sudah dibayar. Rujukan transfer disimpan; nombor akaun TIDAK dilibatkan.
export async function tandaiBayar(_: OpState, form: FormData): Promise<OpState> {
  const me = await requireRole(["admin"]);
  const { data, error } = await adminClient().rpc("affiliate_mark_payout_paid", {
    p_actor: me.id,
    p_payout: String(form.get("payout") ?? ""),
    p_ref: String(form.get("ref") ?? ""),
  });
  if (error) return { error: mesej(error) };
  revalidatePath("/admin/affiliate");
  revalidatePath("/affiliate/dashboard");
  return { ok: `Ditandakan dibayar. ${data ?? 0} komisen ditukar kepada dibayar.` };
}
