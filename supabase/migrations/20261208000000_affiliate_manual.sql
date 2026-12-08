-- Fasa 1b: admin tambah affiliate secara manual (terus diluluskan, tanpa permohonan pelajar).
-- Berjalan MANUAL di produksi: pg_dump dahulu, kemudian psql -X -1 -v ON_ERROR_STOP=1.
-- Semua melalui fungsi (satu transaksi + admin_actions). Nota wajib.

-- 1. Jenis admin_actions baharu (senarai penuh disalin, ditambah 'affiliate_created').
alter table public.admin_actions drop constraint admin_actions_action_check;
alter table public.admin_actions add constraint admin_actions_action_check check (action in
  ('manual_grant','extend_access','refund','refund_override','energize_approval','manual_submission','extra_attempts',
   'identity_verified','certificate_revoked','energize_cancelled','practical_result','telegram_link_set','config_changed','session_saved','phone_changed',
   'catalog_changed','staff_added','staff_role_changed','staff_deactivated',
   'affiliate_approved','affiliate_rejected','affiliate_suspended','affiliate_payout_paid','affiliate_adjustment','affiliate_bank_changed',
   'affiliate_created'));

-- 2. Cipta affiliate untuk pelajar sedia ada, terus 'approved', kadar disalin dari config semasa.
create or replace function public.affiliate_create_manual(p_actor uuid, p_user uuid, p_code text, p_note text)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  rate integer;
  new_id uuid;
  note text := nullif(trim(coalesce(p_note, '')), '');
begin
  if not exists (select 1 from profiles where id = p_actor and role = 'admin') then raise exception 'actor_not_admin'; end if;
  if note is null then raise exception 'note_required'; end if;
  if coalesce(p_code, '') !~ '^[A-Za-z0-9]{4,20}$' then raise exception 'bad_code'; end if;
  if not exists (select 1 from profiles where id = p_user) then raise exception 'not_found'; end if;
  if not exists (select 1 from profiles where id = p_user and role = 'student') then raise exception 'not_student'; end if;
  if exists (select 1 from affiliates where user_id = p_user) then raise exception 'already_affiliate'; end if;
  select (config->>'affiliate_rate_pct')::int into rate from courses where config ? 'affiliate_rate_pct' order by created_at limit 1;
  if rate is null then raise exception 'config_affiliate_tiada'; end if;

  insert into affiliates (user_id, code, status, rate_pct, approved_by, approved_at)
  values (p_user, p_code, 'approved', rate, p_actor, now())
  returning id into new_id;

  insert into admin_actions (actor_id, action, reason, detail)
  values (p_actor, 'affiliate_created', note, jsonb_build_object('affiliate_id', new_id, 'user_id', p_user, 'rate_pct', rate));
  return new_id;
end $$;

revoke all on function public.affiliate_create_manual(uuid, uuid, text, text) from public, anon, authenticated;
grant execute on function public.affiliate_create_manual(uuid, uuid, text, text) to service_role;
