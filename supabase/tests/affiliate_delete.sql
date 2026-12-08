-- Ujian admin padam rekod affiliate ditolak (affiliate_delete_rejected). LOCAL sahaja. ROLLBACK di hujung.
-- Jalankan: docker exec -i supabase_db_pandaielektrik psql -U postgres -v ON_ERROR_STOP=1 -q < supabase/tests/affiliate_delete.sql
begin;
create function pg_temp.eq(label text, got text, want text) returns void language plpgsql as $$
begin if got is distinct from want then raise exception 'GAGAL %: dapat %, mahu %', label, got, want; end if; raise notice 'lulus: %', label; end $$;
create function pg_temp.fails(label text, sql text, want text) returns void language plpgsql as $$
begin
  begin execute sql; raise exception 'GAGAL %: tidak ditolak', label;
  exception when others then
    if sqlerrm like 'GAGAL%' then raise; end if;
    if sqlerrm <> want then raise exception 'GAGAL %: ralat % (mahu %)', label, sqlerrm, want; end if;
    raise notice 'lulus: %', label;
  end;
end $$;

insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data) values
  ('ddddddd1-0000-0000-0000-0000000000a1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','del-adm@t.local','{"full_name":"Admin Padam","phone":"0123456789","privacy_accepted":true}'),
  ('ddddddd1-0000-0000-0000-0000000000b1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','del-stu@t.local','{"full_name":"Pelajar Padam","phone":"0123456789","privacy_accepted":true}');
update profiles set role = 'admin' where id = 'ddddddd1-0000-0000-0000-0000000000a1';
update courses set config = config || '{"affiliate_rate_pct": 20}'::jsonb where not (config ? 'affiliate_rate_pct');

-- Cipta affiliate, kemudian tolak (sebagai superuser ujian)
select affiliate_create_manual('ddddddd1-0000-0000-0000-0000000000a1','ddddddd1-0000-0000-0000-0000000000b1','UjiPadam1','cipta untuk ujian');
select pg_temp.fails('padam approved ditolak', $q$select affiliate_delete_rejected('ddddddd1-0000-0000-0000-0000000000a1',(select id from affiliates where user_id='ddddddd1-0000-0000-0000-0000000000b1'),'nota')$q$, 'bad_transition');
update affiliates set status = 'rejected' where user_id = 'ddddddd1-0000-0000-0000-0000000000b1';

select pg_temp.fails('pelaku bukan admin', $q$select affiliate_delete_rejected('ddddddd1-0000-0000-0000-0000000000b1',(select id from affiliates where user_id='ddddddd1-0000-0000-0000-0000000000b1'),'nota')$q$, 'actor_not_admin');
select pg_temp.fails('nota kosong', $q$select affiliate_delete_rejected('ddddddd1-0000-0000-0000-0000000000a1',(select id from affiliates where user_id='ddddddd1-0000-0000-0000-0000000000b1'),' ')$q$, 'note_required');

-- Berjaya: rekod dipadam, admin_actions direkod tanpa emel
select affiliate_delete_rejected('ddddddd1-0000-0000-0000-0000000000a1',(select id from affiliates where user_id='ddddddd1-0000-0000-0000-0000000000b1'),'Permohonan salah');
select pg_temp.eq('rekod affiliate hilang', (select count(*)::text from affiliates where user_id='ddddddd1-0000-0000-0000-0000000000b1'), '0');
select pg_temp.eq('rekod affiliate_deleted', (select count(*)::text from admin_actions where action='affiliate_deleted' and actor_id='ddddddd1-0000-0000-0000-0000000000a1'), '1');

-- Pemohon boleh didaftar semula selepas dipadam
select affiliate_create_manual('ddddddd1-0000-0000-0000-0000000000a1','ddddddd1-0000-0000-0000-0000000000b1','UjiPadam2','daftar semula');
select pg_temp.eq('daftar semula berjaya', (select status from affiliates where user_id='ddddddd1-0000-0000-0000-0000000000b1'), 'approved');

rollback;
