-- Ujian admin tambah affiliate secara manual (affiliate_create_manual). LOCAL sahaja. ROLLBACK di hujung.
-- Jalankan: docker exec -i supabase_db_pandaielektrik psql -U postgres -v ON_ERROR_STOP=1 -q < supabase/tests/affiliate_manual.sql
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
  ('ccccccc1-0000-0000-0000-0000000000a1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','man-adm@t.local','{"full_name":"Admin Manual","phone":"0123456789","privacy_accepted":true}'),
  ('ccccccc1-0000-0000-0000-0000000000b1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','man-stu@t.local','{"full_name":"Pelajar Manual","phone":"0123456789","privacy_accepted":true}'),
  ('ccccccc1-0000-0000-0000-0000000000b2','00000000-0000-0000-0000-000000000000','authenticated','authenticated','man-stu2@t.local','{"full_name":"Pelajar Dua","phone":"0123456789","privacy_accepted":true}'),
  ('ccccccc1-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','man-rev@t.local','{"full_name":"Penilai Manual","phone":"0123456789","privacy_accepted":true}');
update profiles set role = 'admin' where id = 'ccccccc1-0000-0000-0000-0000000000a1';
update profiles set role = 'reviewer' where id = 'ccccccc1-0000-0000-0000-0000000000c1';
update courses set config = config || '{"affiliate_rate_pct": 20}'::jsonb where not (config ? 'affiliate_rate_pct');

-- 1. Berjaya: terus approved, kadar daripada config, admin_actions direkod
select affiliate_create_manual('ccccccc1-0000-0000-0000-0000000000a1','ccccccc1-0000-0000-0000-0000000000b1','UjiManual1','Dijemput untuk pemasaran');
select pg_temp.eq('status approved', (select status from affiliates where user_id='ccccccc1-0000-0000-0000-0000000000b1'), 'approved');
select pg_temp.eq('kadar dari config', (select rate_pct::text from affiliates where user_id='ccccccc1-0000-0000-0000-0000000000b1'), '20');
select pg_temp.eq('approved_by admin', (select approved_by::text from affiliates where user_id='ccccccc1-0000-0000-0000-0000000000b1'), 'ccccccc1-0000-0000-0000-0000000000a1');
select pg_temp.eq('rekod affiliate_created', (select count(*)::text from admin_actions where action='affiliate_created' and actor_id='ccccccc1-0000-0000-0000-0000000000a1'), '1');

-- 2. Semakan ditolak
select pg_temp.fails('pelaku bukan admin', $q$select affiliate_create_manual('ccccccc1-0000-0000-0000-0000000000b2','ccccccc1-0000-0000-0000-0000000000b2','UjiManual2','nota')$q$, 'actor_not_admin');
select pg_temp.fails('nota kosong', $q$select affiliate_create_manual('ccccccc1-0000-0000-0000-0000000000a1','ccccccc1-0000-0000-0000-0000000000b2','UjiManual2','  ')$q$, 'note_required');
select pg_temp.fails('kod tidak sah', $q$select affiliate_create_manual('ccccccc1-0000-0000-0000-0000000000a1','ccccccc1-0000-0000-0000-0000000000b2','uji manual','nota')$q$, 'bad_code');
select pg_temp.fails('bukan pelajar', $q$select affiliate_create_manual('ccccccc1-0000-0000-0000-0000000000a1','ccccccc1-0000-0000-0000-0000000000c1','UjiManual3','nota')$q$, 'not_student');
select pg_temp.fails('sudah affiliate', $q$select affiliate_create_manual('ccccccc1-0000-0000-0000-0000000000a1','ccccccc1-0000-0000-0000-0000000000b1','UjiManual4','nota')$q$, 'already_affiliate');
select pg_temp.fails('kod sudah digunakan', $q$select affiliate_create_manual('ccccccc1-0000-0000-0000-0000000000a1','ccccccc1-0000-0000-0000-0000000000b2','ujimanual1','nota')$q$, 'duplicate key value violates unique constraint "affiliates_code_ci"');
select pg_temp.eq('tiada baris tambahan selepas semakan gagal', (select count(*)::text from affiliates where user_id='ccccccc1-0000-0000-0000-0000000000b2'), '0');

rollback;
