-- Run once after 05-member-access. Existing photos and published links stay intact.
begin;
set local lock_timeout = '5s';
do $check$
begin
 if to_regprocedure('gi.before_photos(uuid,boolean,text,jsonb)') is not null then
    raise exception 'Photo storage already installed or name in use';
 end if;
 if to_regprocedure('gi.gi_call(uuid,boolean,text,jsonb)') is null
   or to_regprocedure('gi.before_access(uuid,boolean,text,jsonb)') is null
   or not has_function_privilege('service_role','public.gi_call(uuid,boolean,text,jsonb)','EXECUTE') then
   raise exception 'Check the existing private handler and member access installation';
 end if;
end $check$;

-- Keep the public entry point, fixed owner and active-member checks in place.
alter function gi.gi_call(uuid,boolean,text,jsonb) rename to before_photos;
revoke all on function gi.before_photos(uuid,boolean,text,jsonb) from public,anon,authenticated,service_role;
create function gi.gi_call(actor uuid, mfa boolean, op text, p jsonb)
returns jsonb language plpgsql security invoker set search_path=pg_catalog,gi as $photos$
declare
 allowance constant bigint := 80000000;
 mid uuid;
 result jsonb;
 payload bytea;
 photo_id uuid;
 work_id uuid;
begin
 if op='dashboard' then
   result:=gi.before_photos(actor,mfa,op,p);
   mid:=(result#>>'{member,id}')::uuid;
   return result || jsonb_build_object('photoStorage',jsonb_build_object(
     'capacity',allowance,'used',(select coalesce(sum(octet_length(image)),0) from gi.media where owner=mid)));
 end if;
 if op in ('media','deleteMedia','save') then
   mid:=(gi.before_photos(actor,mfa,'session','{}'::jsonb)->>'member')::uuid;
   if mid is null then raise exception 'denied'; end if;
   perform pg_advisory_xact_lock(hashtext(mid::text));
   if op='media' then
     payload:=decode(p->>'image','base64');
     if coalesce(octet_length(payload),0)=0 then raise exception 'denied'; end if;
     if (select coalesce(sum(octet_length(image)),0) from gi.media where owner=mid)
        + octet_length(payload)>allowance then raise exception 'quota'; end if;
     insert into gi.media(owner,image) values(mid,payload) returning id into photo_id;
     return to_jsonb(photo_id);
   elsif op='save' then
     work_id:=(p->>'id')::uuid;
     -- Keep existing shared attachments editable. Disallow new links to another gallery.
     if exists (
       select from jsonb_array_elements_text(p#>'{data,photos}') requested(value)
       where exists (select from gi.works w where w.owner=mid and w.id is distinct from work_id
         and (w.data->'photos') ? (requested.value::uuid)::text)
       and not exists (select from gi.works w where w.owner=mid and w.id=work_id
         and (w.data->'photos') ? (requested.value::uuid)::text)
     ) then raise exception 'conflict'; end if;
   end if;
 end if;
 return gi.before_photos(actor,mfa,op,p);
end $photos$;
revoke all on function gi.gi_call(uuid,boolean,text,jsonb) from public,anon,authenticated,service_role;
do $check$
declare r text;
begin
 foreach r in array array['anon','authenticated','service_role'] loop
   if has_function_privilege(r,'gi.gi_call(uuid,boolean,text,jsonb)','EXECUTE')
      or has_function_privilege(r,'gi.before_photos(uuid,boolean,text,jsonb)','EXECUTE')
      or has_function_privilege(r,'public.gi_call(uuid,boolean,text,jsonb)','EXECUTE') <> (r='service_role')
   then raise exception 'Unexpected grants. Photo storage installation cancelled'; end if;
 end loop;
end $check$;
commit;
select 'photo_storage_ready' as result, (select count(*) from gi.media) as photos_preserved,
       (select count(*) from public.certificates) as certificates;
