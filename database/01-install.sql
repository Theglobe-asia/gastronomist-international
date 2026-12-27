-- Run once as the database owner. Entire installation is atomic.
begin;
set local lock_timeout = '5s';
do $$
begin
 if to_regclass('public.certificates') is null or to_regclass('auth.users') is null then raise exception 'Wrong project'; end if;
 if exists(select from public.certificates where status not in ('verified','expired','revoked')) then raise exception 'Review legacy statuses before continuing'; end if;
 if exists(select from public.certificates group by upper(regexp_replace(serial_number,'[[:space:]]','','g')) having count(*)>1) then raise exception 'Resolve ambiguous serials before continuing'; end if;
end $$;
create schema gi;
revoke all on schema gi from public, anon, authenticated;
set local search_path = gi, public;
create table admins(uid uuid primary key references auth.users(id), appointed timestamptz default now());
create table members(
 id uuid primary key default gen_random_uuid(), uid uuid unique references auth.users(id),
 certificate uuid unique not null references public.certificates(id), segment text not null default '',
 state text not null default 'active' check(state in ('active','suspended','revoked')),
 prefs jsonb not null default '{}', joined timestamptz not null default now()
);
create table history(certificate uuid primary key references public.certificates(id), member uuid not null references members(id), issued timestamptz not null default now(), revoked timestamptz);
create table applications(
 id uuid primary key default gen_random_uuid(), email text not null, details jsonb not null,
 state text not null default 'pending' check(state in ('pending','paid','approved','rejected')),
 evidence text, note text, member uuid unique references members(id), created timestamptz default now() not null
);
create unique index gi_open_email on applications(email) where state <> 'rejected';
create unique index gi_payment_reference on applications(lower(btrim(evidence))) where evidence is not null;
create table claims(id uuid primary key default gen_random_uuid(), uid uuid not null references auth.users(id), certificate uuid not null references public.certificates(id), state text not null default 'pending', created timestamptz default now());
create unique index gi_claim_once on claims(uid,certificate) where state='pending';
create table works(
 id uuid primary key default gen_random_uuid(), owner uuid not null references members(id),
 kind text not null check(kind in ('profile','recipe')), data jsonb not null,
 visibility text not null check(visibility in ('private','members','public')),
 stage text not null check(stage in ('draft','review','live','archived','returned')),
 note text default '', updated timestamptz not null default now()
);
create unique index gi_profile on works(owner) where kind='profile';
create index gi_works on works(owner,updated desc);
create table media(id uuid primary key default gen_random_uuid(),owner uuid not null references members(id), image bytea not null check(octet_length(image)<=900000), created timestamptz default now());
create index gi_media on media(owner);
create table threads(id uuid primary key default gen_random_uuid(),owner uuid not null references members(id),subject text not null,category text not null, closed boolean default false, updated timestamptz default now());
create index gi_threads on threads(owner,updated desc);
create table messages(id uuid primary key default gen_random_uuid(),thread uuid references threads(id) not null,staff boolean not null,body text not null,created timestamptz default clock_timestamp(),seen timestamptz);
create index gi_messages on messages(thread,created);
create table posts(id uuid primary key default gen_random_uuid(),kind text not null check(kind in ('announcement','news','channel','feature','event')),title text not null,body text not null, ru_title text,ru_body text,url text, target text, starts timestamptz not null default now(),created timestamptz default now());
create table deliveries(post uuid references posts(id) on delete cascade, recipient uuid references members(id),seen timestamptz,primary key(post,recipient));
create index gi_delivery on deliveries(recipient,post);
create table reports(id uuid primary key default gen_random_uuid(), reporter uuid references members(id),work uuid references works(id),reason text,created timestamptz default now(),resolved timestamptz);
create table log(id bigint generated always as identity primary key,actor uuid,action text not null,subject text, reason text,created timestamptz default clock_timestamp());
create table limits(bucket text primary key,expires timestamptz not null,n int not null);
create index gi_expire on limits(expires);
create table settings(singleton boolean primary key default true check(singleton), public_sharing boolean not null default false, accepting boolean not null default true, help_en text not null default '',help_ru text not null default '',payment_en text not null default '',payment_ru text not null default '');
insert into settings default values;
insert into posts(kind,title,body,url) values
 ('channel','Instagram','','https://www.instagram.com/gastronomist_international/'),
 ('channel','Facebook','','https://www.facebook.com/share/14JXNNtLziy/?mibextid=wwXIfr'),
 ('channel','Gastronomist International','','https://www.gastronomistinternational.com/');
do $$ declare t record; begin
 for t in select tablename from pg_tables where schemaname='gi' loop
  execute format('alter table gi.%I enable row level security',t.tablename);
 end loop;
end $$;
revoke all on all tables in schema gi from public,anon,authenticated;
revoke all on public.certificates from anon, authenticated;
alter table public.certificates enable row level security;
-- No row or column in the original registry is modified by installation.
create view gi.active as
 select m.id,m.uid,m.segment,c.holder_name,m.certificate,m.joined from members m
 join public.certificates c on c.id=m.certificate
 where m.state='active' and c.status='verified' and m.uid is not null;
create view gi.shared as select w.id,w.kind,w.owner,w.data,w.updated,w.visibility,a.holder_name
 from works w join active a on w.owner=a.id where w.stage='live' and w.visibility<>'private';
create function gi.notice(who uuid,en text,ru text) returns void language plpgsql set search_path=pg_catalog,gi as $$
declare nid uuid;
begin
 insert into posts(kind,title,body,ru_title,ru_body) values('event','Gastronomist International',en,'Gastronomist International',ru) returning id into nid;
 insert into deliveries values(nid,who,null);
end $$;
create function public.gi_limit(k text,maximum integer,seconds integer) returns boolean
language plpgsql security definer set search_path=pg_catalog,gi as $$
declare count_now int;
begin
 delete from limits where expires<now();
 insert into limits values(k,now()+make_interval(secs=>seconds),1)
 on conflict(bucket) do update set n=limits.n+1 returning n into count_now;
 return count_now<=maximum;
end $$;
-- Only the server may supply the verified actor and authenticator level.
create function public.gi_call(actor uuid,mfa boolean,op text,p jsonb)
returns jsonb language plpgsql security definer set search_path=pg_catalog,gi as $$
declare
 mail text; staff boolean:=false; me uuid; member_id uuid; cid uuid; item uuid:=nullif(p->>'id','')::uuid;
 reason text:=btrim(p->>'reason'); serial text:=upper(regexp_replace(p->>'serial','[[:space:]]','','g'));
 cfg settings; req applications; claim claims; who members; work works; certificate_row public.certificates;
 recipient_id uuid; target text; extra jsonb; choice text; entry record; local_at timestamptz;
begin
 select * into cfg from settings;
 if op='instructions' then
  return jsonb_build_object('en',cfg.payment_en,'ru',cfg.payment_ru);
 end if;
 if op='apply' then
  if not cfg.accepting then raise exception 'paused'; end if;
  insert into applications(email,details) values(lower(btrim(p->>'email')),p) on conflict do nothing returning id into item;
  return jsonb_build_object('created',item is not null,'id',item);
 elsif op='public' then
  if not cfg.public_sharing then return null; end if;
  select * into entry from shared where id=item and visibility='public';
  if not found then return null; end if;
  return jsonb_build_object('work',to_jsonb(entry),'recipes',case when entry.kind='profile' then
   (select jsonb_agg(to_jsonb(s)) from shared s where s.owner=entry.owner and s.kind='recipe' and s.visibility='public') end);
 end if;
 if actor is not null then
  select lower(email) into mail from auth.users where id=actor and email_confirmed_at is not null;
  if mail is null then raise exception 'denied'; end if;
  staff:=exists(select from admins where uid=actor);
  select id into me from active where uid=actor;
 end if;
 if op='session' then
  return jsonb_build_object('admin',staff,'active',me is not null,'member',me,'email',mail,
   'state',(select state from members where uid=actor),
   'application',(select state from applications where email=mail order by created desc limit 1),
   'claim',null);
 end if;
 if op='image' then
  select encode(m.image,'base64') into choice from media m where m.id=item and (
   (staff and mfa) or m.owner=me or exists(
    select from shared s where s.owner=m.owner and (me is not null or (cfg.public_sharing and s.visibility='public'))
    and (s.data->'photos') ? (item::text)));
  return to_jsonb(choice);
 end if;
 if actor is null then raise exception 'denied'; end if;
 if op='claim' then
  if not exists(select from members where uid=actor) then
   insert into claims(uid,certificate)
   select actor,c.id from public.certificates c where upper(regexp_replace(c.serial_number,'[[:space:]]','','g'))=serial
    and c.status='verified' and not exists(select from members m where m.certificate=c.id and m.uid is not null)
   on conflict do nothing;
  end if;
  return 'true';
 end if;
 if op like 'admin.%' then
  if not staff or mfa is not true then raise exception 'denied'; end if;
  perform pg_advisory_xact_lock(7242106);
  if not exists(select from admins where uid=actor) then raise exception 'denied'; end if;
  if op='admin.dashboard' then
   return jsonb_build_object(
    'members',(select jsonb_agg(to_jsonb(m)||jsonb_build_object('name',c.holder_name,'email',coalesce(u.email,a.email),'status',c.status,'type',c.certificate_type,'date',c.issue_date,'serial',c.serial_number) order by m.joined desc) from members m join public.certificates c on c.id=m.certificate left join auth.users u on u.id=m.uid left join applications a on a.member=m.id),
    'certificates',(select jsonb_agg(to_jsonb(c)||jsonb_build_object('member',h.member) order by c.created_at desc) from public.certificates c left join history h on h.certificate=c.id),
    'applications',(select jsonb_agg(to_jsonb(a) order by created desc) from applications a),
    'claims',(select jsonb_agg(to_jsonb(q)||jsonb_build_object('name',c.holder_name,'type',c.certificate_type,'email',u.email,'status',c.status,'serial',c.serial_number,'expected',a.email) order by q.created desc) from claims q join auth.users u on u.id=q.uid join public.certificates c on c.id=q.certificate left join members m on m.certificate=c.id left join applications a on a.member=m.id),
    'works',(select jsonb_agg(to_jsonb(w)||jsonb_build_object('name',c.holder_name) order by w.updated desc) from works w join members m on m.id=w.owner join public.certificates c on c.id=m.certificate where w.stage in ('review','live','returned')),
    'reports',(select jsonb_agg(to_jsonb(r) order by created desc) from reports r),
    'admins',(select jsonb_agg(jsonb_build_object('id',a.uid,'email',u.email)) from admins a join auth.users u on u.id=a.uid),
    'log',(select jsonb_agg(to_jsonb(l) order by id desc) from (select * from log order by id desc limit 500) l),
    'settings',to_jsonb(cfg),
    'posts',(select jsonb_agg(to_jsonb(n)||jsonb_build_object('receipts',(select jsonb_agg(jsonb_build_object('name',c.holder_name,'read',d.seen)) from deliveries d join members m on m.id=d.recipient join public.certificates c on c.id=m.certificate where d.post=n.id),'assigned',(select count(*) from deliveries d where d.post=n.id),'seen',(select count(*) from deliveries d where d.post=n.id and seen is not null)) order by n.created desc) from posts n where n.kind<>'event')
   );
  elsif op='admin.pay' then
   update applications set state='paid',evidence=p->>'evidence',note=reason where id=item and state='pending' and nullif(btrim(p->>'evidence'),'') is not null;
   if not found then raise exception 'conflict'; end if;
  elsif op='admin.reject' then
   update applications set state='rejected',note=reason where id=item and state in ('pending','paid');
   if not found then raise exception 'conflict'; end if;
  elsif op in ('admin.issue','admin.replace') then
   if serial is null or serial !~ '^[A-Z0-9-]{3,40}$' or exists(select from public.certificates where upper(regexp_replace(serial_number,'[[:space:]]','','g'))=serial) then raise exception 'conflict'; end if;
   if op='admin.issue' then
    select * into strict req from applications where id=item and state='paid' and evidence is not null for update;
    if exists(select from members m join auth.users u on u.id=m.uid where lower(u.email)=req.email) then raise exception 'conflict'; end if;
    choice:=req.details->>'name';
   else
    select * into strict who from members where id=item for update;
    update public.certificates set status='revoked',updated_at=now() where id=who.certificate returning holder_name into choice;
    update history set revoked=now() where certificate=who.certificate;
   end if;
   insert into public.certificates(holder_name,serial_number,certificate_type,issue_date,status) values(choice,serial,p->>'type',current_date,'verified') returning id into cid;
   if op='admin.issue' then
    insert into members(certificate) values(cid) returning id into member_id;
    update applications set state='approved',member=member_id,note=reason where id=item;
   else
    update members set certificate=cid,state=case when state='suspended' then 'suspended' else 'active' end where id=item returning id into member_id;
    perform notice(member_id,'Your certificate has been replaced.','Ваш сертификат заменён.');
   end if;
   insert into history(certificate,member) values(cid,member_id);
  elsif op='admin.revoke' then
   update public.certificates set status='revoked',updated_at=now() where id=item and status<>'revoked';
   if not found then raise exception 'conflict'; end if;
   update history set revoked=now() where certificate=item;
   update members set state='revoked' where certificate=item;
  elsif op='admin.claim' then
   select * into strict claim from claims where id=item and state='pending' for update;
   if (p->>'approve')::boolean then
    select * into strict certificate_row from public.certificates where id=claim.certificate and status='verified' for update;
    if exists(select from members where uid=claim.uid) then raise exception 'conflict'; end if;
    select * into who from members where certificate=claim.certificate for update;
    if found then
     if who.uid is not null or who.state<>'active' or exists(select from applications a join auth.users u on u.id=claim.uid where a.member=who.id and a.email<>lower(u.email)) then raise exception 'conflict'; end if;
     update members set uid=claim.uid where id=who.id returning id into member_id;
    else
     insert into members(uid,certificate) values(claim.uid,claim.certificate) returning id into member_id;
     insert into history(certificate,member) values(claim.certificate,member_id);
    end if;
    update claims set state='rejected' where (certificate=claim.certificate or uid=claim.uid) and state='pending';
    perform notice(member_id,'Your lifetime access is active.','Ваше бессрочное членство активировано.');
   end if;
   update claims set state=case when (p->>'approve')::boolean then 'approved' else 'rejected' end where id=item;
  elsif op='admin.member' then
   update members set state=p->>'state',segment=p->>'segment' where id=item and state<>'revoked' and p->>'state' in ('active','suspended');
   if not found then raise exception 'conflict'; end if;
   perform notice(item,'Your membership settings changed.','Настройки членства изменены.');
  elsif op='admin.moderate' then
   update works set stage=case when (p->>'approve')::boolean then 'live' else 'returned' end,note=reason where id=item and updated=(p->>'version')::timestamptz and stage in ('live','review') returning owner into member_id;
   if not found then raise exception 'conflict'; end if;
   perform notice(member_id,'Your submission was reviewed.','Ваша публикация проверена.');
  elsif op='admin.resolve' then
   update reports set resolved=now() where id=item;
  elsif op='admin.role' then
   select id into strict recipient_id from auth.users where lower(email)=lower(p->>'email') and email_confirmed_at is not null;
   if actor=recipient_id then raise exception 'denied'; end if;
   if (p->>'approve')::boolean then insert into admins(uid) values(recipient_id);
   else delete from admins where uid=recipient_id; end if;
   item:=recipient_id;
  elsif op='admin.settings' then
   update settings set accepting=(p->>'accepting')::boolean,public_sharing=(p->>'public_sharing')::boolean,help_en=p->>'help_en', help_ru=p->>'help_ru',payment_en=coalesce(p->>'payment_en',''),payment_ru=coalesce(p->>'payment_ru','');
  elsif op='admin.post' then
   target:=p->>'target';
   insert into posts(kind,title,body,ru_title,ru_body,url,target,starts)
    values(p->>'kind',p->>'title',p->>'body',p->>'ru_title',p->>'ru_body',p->>'url',target,coalesce(nullif(p->>'starts','')::timestamptz,now())) returning id into item;
   if p->>'kind' in ('announcement','news','feature') then
    insert into deliveries(post,recipient)
     select item,a.id from active a where target='all' or target='group:'||a.segment or target='member:'||a.id::text;
    if not found and p->>'kind'='announcement' then raise exception 'empty'; end if;
   end if;
  elsif op='admin.remove' then
   delete from posts where id=item and kind<>'event';
  elsif op='admin.export' then null;
  elsif op not in ('admin.inbox','admin.reply','admin.seen','admin.close') then raise exception 'denied';
  end if;
  if op not in ('admin.inbox','admin.seen') then
   insert into log(actor,action,subject,reason) values(actor,op,item::text,reason);
  end if;
  if op not in ('admin.inbox','admin.reply','admin.seen','admin.close') then return 'true'; end if;
 elsif me is null then raise exception 'denied';
 end if;
 if op='dashboard' then
  return jsonb_build_object(
   'member',(select to_jsonb(m)||jsonb_build_object('name',c.holder_name,'type',c.certificate_type,'date',c.issue_date,'serial',c.serial_number) from members m join public.certificates c on c.id=m.certificate where m.id=me),
   'directory',(select jsonb_agg(jsonb_build_object('id',a.id,'name',a.holder_name,'profile',s.id) order by a.holder_name) from active a left join shared s on s.owner=a.id and s.kind='profile'),
   'works',(select jsonb_agg(to_jsonb(w) order by updated desc) from works w where owner=me),
   'shared',(select jsonb_agg(to_jsonb(s) order by updated desc) from shared s),
   'media',(select jsonb_agg(id order by created desc) from media where owner=me),
   'settings',to_jsonb(cfg),
   'posts',(select jsonb_agg(to_jsonb(n)-'target'||jsonb_build_object('seen',d.seen,'assigned',d.post is not null) order by n.starts desc) from posts n left join deliveries d on n.id=d.post and d.recipient=me where n.starts<=now() and (d.post is not null or n.kind in ('channel','news','feature')))
  );
 elsif op='prefs' then
  update members set prefs=p where id=me;
 elsif op='media' then
  perform pg_advisory_xact_lock(hashtext(me::text));
  if (select count(*) from media where owner=me)>=60 then raise exception 'quota'; end if;
  insert into media(owner,image) values(me,decode(p->>'image','base64')) returning id into item;
  return to_jsonb(item);
 elsif op='deleteMedia' then
  delete from media where id=item and owner=me and not exists(select from works w where w.owner=me and (w.data->'photos') ? (item::text));
  if not found then raise exception 'conflict'; end if;
 elsif op='save' then
  if p->>'visibility'='public' and not cfg.public_sharing then raise exception 'denied'; end if;
  extra:=p->'data';
  if exists(select from jsonb_array_elements_text(extra->'photos') e where not exists(select from media where owner=me and id=e.value::uuid)) then raise exception 'denied'; end if;
  choice:=case when p->>'stage'='review' and p->>'visibility'<>'private' then 'review' when p->>'stage'='archived' then 'archived' else 'draft' end;
  if item is null then
   insert into works(owner,kind,data,stage,visibility) values(me,p->>'kind',extra,choice,p->>'visibility') returning id into item;
  else
   update works set data=extra,stage=choice,visibility=p->>'visibility',note='',updated=clock_timestamp()
    where id=item and owner=me and kind=p->>'kind' and updated=(p->>'version')::timestamptz;
   if not found then raise exception 'conflict'; end if;
  end if;
  return to_jsonb(item);
 elsif op='report' then
  insert into reports(reporter,work,reason) select me,id,reason from shared where id=item;
  if not found then raise exception 'denied'; end if;
 elsif op='read' then
  update deliveries set seen=now() where recipient=me and post=item and exists(select from posts where id=item and starts<=now());
 elsif op in ('admin.inbox','inbox') then
  return coalesce((select jsonb_agg(to_jsonb(t)||jsonb_build_object('name',c.holder_name,'messages',
   (select jsonb_agg(to_jsonb(msg) order by msg.created) from messages msg where msg.thread=t.id))
    order by t.updated desc) from threads t join members m on m.id=t.owner join public.certificates c on c.id=m.certificate
   where op='admin.inbox' or t.owner=me),'[]'::jsonb);
 elsif op='thread' then
  insert into threads(owner,subject,category) values(me,p->>'subject',p->>'category') returning id into item;
  insert into messages(thread,staff,body) values(item,false,p->>'body');
 elsif op in ('seen','admin.seen','reply','admin.reply','admin.close') then
  select owner into strict member_id from threads where id=item and (op like 'admin.%' or owner=me) for update;
  if op='admin.close' then update threads set closed=not closed,updated=now() where id=item;
  elsif op in ('seen','admin.seen') then
   update messages set seen=now() where thread=item and seen is null and messages.staff=(op='seen');
  else
   update threads set updated=now() where id=item and closed=false;
   if not found then raise exception 'conflict'; end if;
   insert into messages(thread,staff,body) values(item,op='admin.reply',p->>'body');
   if op='admin.reply' then perform notice(member_id,'You have a new support reply.','Получен ответ службы поддержки.'); end if;
  end if;
 else raise exception 'denied';
 end if;
 return 'true';
end $$;
revoke all on function public.gi_call(uuid,boolean,text,jsonb),public.gi_limit(text,integer,integer) from public,anon,authenticated;
grant execute on function public.gi_call(uuid,boolean,text,jsonb),public.gi_limit(text,integer,integer) to service_role;
revoke all on all functions in schema gi from public,anon,authenticated;
notify pgrst,'reload schema';
commit;
