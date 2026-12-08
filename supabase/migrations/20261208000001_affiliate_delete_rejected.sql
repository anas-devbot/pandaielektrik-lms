-- Fasa 1b: admin padam rekod affiliate yang DITOLAK (tiada komisen, payout atau penyesuaian).
-- Selepas dipadam, pemohon boleh mohon semula. Direkod dalam admin_actions (append-only).
-- Berjalan MANUAL di produksi: pg_dump dahulu, kemudian psql -X -1 -v ON_ERROR_STOP=1.

-- 1. Jenis admin_actions baharu. Senarai ialah senarai produksi semasa + 'affiliate_deleted'.
alter table public.admin_actions drop constraint admin_actions_action_check;
alter table public.admin_actions add constraint admin_actions_action_check check (action in
  ('manual_grant','extend_access','refund','refund_override','energize_approval','manual_submission','extra_attempts',
   'identity_verified','certificate_revoked','energize_cancelled','practical_result','telegram_link_set','config_changed','session_saved','phone_changed',
   'catalog_changed','staff_added','staff_role_changed','staff_deactivated',
   'affiliate_approved','affiliate_rejected','affiliate_suspended','affiliate_payout_paid','affiliate_adjustment','affiliate_bank_changed',
   'affiliate_created','affiliate_deleted'));

-- 2. Padam rekod affiliate ditolak. Gagal jika ada sejarah kewangan.
create or replace function public.affiliate_delete_rejected(p_actor uuid, p_affiliate uuid, p_note text)
returns void language plpgsql security definer set search_path = public as $$
declare
  a public.affiliates;
  note text := nullif(trim(coalesce(p_note, '')), '');
begin
  if not exists (select 1 from profiles where id = p_actor and role = 'admin') then raise exception 'actor_not_admin'; end if;
  if note is null then raise exception 'note_required'; end if;
  select * into a from affiliates where id = p_affiliate for update;
  if a.id is null then raise exception 'not_found'; end if;
  if a.status <> 'rejected' then raise exception 'bad_transition'; end if;
  if exists (select 1 from affiliate_commissions where affiliate_id = a.id)
     or exists (select 1 from payouts where affiliate_id = a.id)
     or exists (select 1 from affiliate_adjustments where affiliate_id = a.id) then
    raise exception 'has_history';
  end if;

  insert into admin_actions (actor_id, action, reason, detail)
  values (p_actor, 'affiliate_deleted', note, jsonb_build_object('affiliate_id', a.id, 'user_id', a.user_id, 'code', a.code));
  delete from affiliates where id = a.id;
end $$;

revoke all on function public.affiliate_delete_rejected(uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.affiliate_delete_rejected(uuid, uuid, text) to service_role;
