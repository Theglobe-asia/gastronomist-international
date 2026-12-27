-- Gastronomist International | Fixed Super Admin
-- Run once after GI-Install.sql, instead of 02-owner.sql.
-- No password, Auth user creation, certificate edits or MFA bypass.
begin;
set local lock_timeout = '5s';
lock table gi.admins in exclusive mode;
do $check$
begin
  if to_regprocedure('gi.gi_call(uuid,boolean,text,jsonb)') is not null then
    raise exception 'Fixed owner migration already installed or function name in use';
  end if;
  if not has_function_privilege('service_role','public.gi_call(uuid,boolean,text,jsonb)','EXECUTE') then
    raise exception 'Portal access is suspended. No changes made';
  end if;
  if exists (select from gi.admins) then
    raise exception 'Administrator already exists. Review before installing. No roles changed';
  end if;
end $check$;

-- The original handler becomes private. Only the guarded entry point is exposed.
alter function public.gi_call(uuid,boolean,text,jsonb) set schema gi;
revoke all on function gi.gi_call(uuid,boolean,text,jsonb) from public,anon,authenticated,service_role;
create unique index gi_one_super_admin on gi.admins ((true));

create function public.gi_call(actor uuid, mfa boolean, op text, p jsonb)
returns jsonb language plpgsql security definer set search_path = pg_catalog
as $fixed$
declare
  owner_email constant text := 'gastronomist.intl@gmail.com';
  pinned uuid;
  verified_owner boolean;
begin
  -- Only the trusted server can supply the validated Auth UID and assurance level.
  if op = 'admin.role' then raise exception 'denied'; end if;
  if actor is not null then
    select uid into pinned from gi.admins;
    if pinned = actor or (pinned is null and op = 'session') then
      select exists(
        select from auth.users u where u.id=actor
        and lower(u.email)=owner_email and u.email_confirmed_at is not null
      ) into verified_owner;
      if pinned = actor and not verified_owner then
        raise exception 'denied';
      end if;
      if pinned is null and verified_owner then
        insert into gi.admins(uid) values(actor) on conflict do nothing;
        if found then
          insert into gi.log(actor,action) values(actor,'bootstrap');
        end if;
      end if;
    end if;
  end if;

  -- The original routine still requires MFA for every administrator action.
  return gi.gi_call(actor,mfa,op,p);
end $fixed$;
revoke all on function public.gi_call(uuid,boolean,text,jsonb) from public,anon,authenticated;
grant execute on function public.gi_call(uuid,boolean,text,jsonb) to service_role;
do $check$
declare r text;
begin
  foreach r in array array['anon','authenticated','service_role'] loop
    if has_function_privilege(r,'gi.gi_call(uuid,boolean,text,jsonb)','EXECUTE')
       or has_function_privilege(r,'public.gi_call(uuid,boolean,text,jsonb)','EXECUTE') <> (r='service_role')
    then raise exception 'Unexpected function grants. Installation cancelled.'; end if;
  end loop;
end $check$;
notify pgrst,'reload schema';
commit;
select 'ready_for_verified_sign_in' as super_admin,
       (select count(*) from public.certificates) as certificates,
       (select count(*) from gi.admins) as linked_admins;
