-- Read-only checks after installing the migration and assigning the owner.
select
 exists(select from gi.admins) as owner_present,
 (select count(*) from public.certificates) as certificates,
 (select count(*) from gi.members) as linked_or_issued,
 (select count(*) from gi.members m left join public.certificates c on m.certificate=c.id where c.id is null) as broken_links,
 not has_function_privilege('anon','public.gi_call(uuid,boolean,text,jsonb)','EXECUTE') as anonymous_blocked,
 not has_function_privilege('authenticated','public.gi_call(uuid,boolean,text,jsonb)','EXECUTE') as direct_user_blocked,
 has_function_privilege('service_role','public.gi_call(uuid,boolean,text,jsonb)','EXECUTE') as service_available,
 not exists(select from pg_tables where schemaname='gi' and not rowsecurity) as rls_enabled,
 not has_table_privilege('anon','public.certificates','TRUNCATE') as broad_grants_removed;
