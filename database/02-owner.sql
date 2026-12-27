-- Replace with the UUID of YOUR verified Supabase Auth account, after email sign-in.
do $$
declare first_admin uuid:='REPLACE_WITH_VERIFIED_AUTH_UUID';
begin
 lock table gi.admins in exclusive mode;
 if exists(select from gi.admins) then raise exception 'Already initialized'; end if;
 if not exists(select from auth.users where id=first_admin and email_confirmed_at is not null) then raise exception 'Verified user required'; end if;
 insert into gi.admins(uid) values(first_admin);
 insert into gi.log(actor,action) values(first_admin,'bootstrap');
end $$;
