-- Restores the previous upload policy without deleting any attachments.
begin;
set local lock_timeout='5s';
do $check$
begin
 if to_regprocedure('gi.before_photos(uuid,boolean,text,jsonb)') is null
    or position('gi.before_photos(' in pg_get_functiondef('gi.gi_call(uuid,boolean,text,jsonb)'::regprocedure))=0
 then raise exception 'Unexpected handler. Nothing changed'; end if;
end $check$;
drop function gi.gi_call(uuid,boolean,text,jsonb);
alter function gi.before_photos(uuid,boolean,text,jsonb) rename to gi_call;
commit;
