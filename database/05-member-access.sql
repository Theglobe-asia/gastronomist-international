-- Run once on top of 01-install and 04-fixed-owner. No certificate values change.
begin;
set local lock_timeout='5s';
do $$
begin
 if to_regprocedure('gi.gi_call(uuid,boolean,text,jsonb)') is null or
    to_regprocedure('gi.before_access(uuid,boolean,text,jsonb)') is not null or
    to_regclass('auth.sessions') is null or
    not has_function_privilege('service_role','public.gi_call(uuid,boolean,text,jsonb)','execute')
 then raise exception 'Check fixed owner installation, session schema or prior migration'; end if;
 if exists(select from public.certificates group by upper(regexp_replace(serial_number,'[[:space:]]','','g')) having count(*)>1)
 then raise exception 'Duplicate membership codes'; end if;
end $$;

-- Once bound, the verified Auth account owns the link. Issued applications
-- keep their address, including after a replacement. Never trust claim emails.
create view gi.access_list as
 select c.id, c.holder_name as name, c.serial_number as serial, c.certificate_type as kind,
   upper(regexp_replace(c.serial_number,'[[:space:]]','','g')) as code,
   m.id as member, m.uid,
   case when m.uid is not null then lower(u.email)
        when a.id is not null then lower(a.email) end as email,
   case when m.uid is not null then 'linked'
        when a.id is not null then 'issued'
        else 'unlinked' end as state
 from public.certificates c
 left join gi.members m on m.certificate=c.id
 left join auth.users u on u.id=m.uid and u.email_confirmed_at is not null
 left join gi.applications a on a.member=m.id and a.state='approved'
 where c.status='verified' and (m.id is null or m.state='active')
 and not exists(select from gi.history h where h.certificate=c.id and (h.revoked is not null or h.member is distinct from m.id));
revoke all on gi.access_list from public,anon,authenticated,service_role;

alter function public.gi_call(uuid,boolean,text,jsonb) rename to before_access;
alter function public.before_access(uuid,boolean,text,jsonb) set schema gi;
revoke all on function gi.before_access(uuid,boolean,text,jsonb) from public,anon,authenticated,service_role;

create function public.gi_call(actor uuid,mfa boolean,op text,p jsonb)
returns jsonb language plpgsql security definer set search_path=pg_catalog,gi as $$
declare
  original jsonb; entry gi.access_list; target uuid; mid uuid;
  mail text; serial_key text:=upper(regexp_replace(p->>'serial','[[:space:]]','','g'));
begin
 if op='access.version' then return to_jsonb('access-05'::text); end if;
 if op in ('claim','admin.claim','admin.role') then raise exception 'denied'; end if;
 if op='session.live' then
   return to_jsonb(exists(select from auth.sessions s where s.id=(p->>'sid')::uuid and s.user_id=actor));
 end if;
 if op='member.address' then
   -- Internal OTP destination only. Never expose this value in an HTTP response.
   select * into strict entry from gi.access_list where code=serial_key;
   if entry.state<>'unlinked' and entry.email is null then return null; end if;
   return jsonb_build_object('email',entry.email);
 end if;
 if op='member.activate' then
   select id into strict target from public.certificates
     where upper(regexp_replace(serial_number,'[[:space:]]','','g'))=serial_key for update;
   perform 1 from gi.members where certificate=target for update;
   select lower(email) into strict mail from auth.users
     where id=actor and email_confirmed_at is not null for share;
   select * into strict entry from gi.access_list where id=target;
   if mail is null or (entry.state<>'unlinked' and mail is distinct from entry.email) or
     (entry.uid is not null and entry.uid<>actor) or
     exists(select from gi.members where uid=actor and certificate<>target)
     then raise exception 'denied'; end if;
   if entry.uid is null then
     if entry.member is null then
       insert into gi.members(uid,certificate) values(actor,target) returning id into mid;
       insert into gi.history(certificate,member) values(target,mid);
     else
       update gi.members set uid=actor where id=entry.member and uid is null and state='active'
        returning id into strict mid;
     end if;
     update gi.claims set state=case when uid=actor and certificate=target then 'approved' else 'rejected' end
       where state='pending' and (uid=actor or certificate=target);
     insert into gi.log(actor,action,subject) values(actor,'member.activate',mid::text);
   end if;
   return jsonb_build_object('name',entry.name,'activated',entry.uid is null);
 end if;
 original:=gi.before_access(actor,mfa,op,p);
 if op='admin.dashboard' then
   return (original-'claims') || jsonb_build_object('claims',coalesce(
     (select jsonb_agg(to_jsonb(r)-'code'-'uid' order by r.state='unlinked' desc,r.name) from gi.access_list r),'[]'::jsonb));
 end if;
 return original;
exception when no_data_found or too_many_rows then
 if op='member.address' then return null; end if;
 raise exception 'denied';
end $$;
revoke all on function public.gi_call(uuid,boolean,text,jsonb) from public,anon,authenticated;
grant execute on function public.gi_call(uuid,boolean,text,jsonb) to service_role;
do $$ declare r text;
begin
 foreach r in array array['anon','authenticated','service_role'] loop
  if has_function_privilege(r,'gi.before_access(uuid,boolean,text,jsonb)','EXECUTE')
    or has_function_privilege(r,'gi.gi_call(uuid,boolean,text,jsonb)','EXECUTE')
    or has_function_privilege(r,'public.gi_call(uuid,boolean,text,jsonb)','EXECUTE') <> (r='service_role')
  then raise exception 'Unexpected function grants'; end if;
 end loop;
end $$;
notify pgrst,'reload schema';
commit;
select 'automatic_activation_ready' as result, count(*) as certificates,
 (select count(*) from gi.access_list where state='unlinked') as self_registration_available from public.certificates;
