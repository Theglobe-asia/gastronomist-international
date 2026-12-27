-- Containment rollback. Preserve all portal records and the certificate registry.
begin;
revoke execute on function public.gi_call(uuid,boolean,text,jsonb), public.gi_limit(text,integer,integer) from service_role;
notify pgrst,'reload schema';
commit;
