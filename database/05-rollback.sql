-- Restore the previous entry point without deleting activated accounts.
begin;
set local lock_timeout='5s';
do $$ begin
 if to_regprocedure('gi.before_access(uuid,boolean,text,jsonb)') is null
 or not has_function_privilege('service_role','public.gi_call(uuid,boolean,text,jsonb)','execute')
 then raise exception 'Check installation and service status'; end if;
end $$;
drop function public.gi_call(uuid,boolean,text,jsonb);
alter function gi.before_access(uuid,boolean,text,jsonb) set schema public;
alter function public.before_access(uuid,boolean,text,jsonb) rename to gi_call;
revoke all on function public.gi_call(uuid,boolean,text,jsonb) from public,anon,authenticated;
grant execute on function public.gi_call(uuid,boolean,text,jsonb) to service_role;
drop view gi.access_list;
notify pgrst,'reload schema';
commit;
