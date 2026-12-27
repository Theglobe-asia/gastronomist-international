-- Run once after migration 06. Existing posts, messages and certificates remain intact.
begin;
set local lock_timeout='5s';
do $$ begin
 if to_regprocedure('gi.before_photos(uuid,boolean,text,jsonb)') is null or to_regprocedure('gi.before_campaigns(uuid,boolean,text,jsonb)') is not null then raise exception 'Check migration 06 or existing migration 07'; end if;
end $$;
alter table gi.posts add column has_banner boolean not null default false, add column link_label text not null default '', add column ru_link_label text not null default '';
alter table gi.messages add column has_banner boolean not null default false, add column url text not null default '', add column link_label text not null default '';
create table gi.campaign_banners(id uuid primary key, post uuid unique references gi.posts(id) on delete cascade, message uuid unique references gi.messages(id) on delete cascade, image bytea not null check(octet_length(image) between 1 and 160000), check((post is null) <> (message is null)));
alter table gi.campaign_banners enable row level security;
revoke all on gi.campaign_banners from public,anon,authenticated,service_role;
-- Attach metadata only during the original, authorized publication transaction.
create function gi.campaign_metadata() returns trigger language plpgsql set search_path=pg_catalog,gi as $$
declare meta jsonb:=nullif(current_setting('gi.campaign_payload',true),'')::jsonb;
begin
 if meta is null then return new; end if;
 if TG_TABLE_NAME='posts' then
   if meta->>'op'<>'admin.post' or new.kind='event' then return new; end if;
   new.ru_link_label:=coalesce(meta->>'ru_link_label','');
 else
   if meta->>'op' not in ('admin.reply','admin.thread') or not new.staff then return new; end if;
   new.url:=coalesce(meta->>'url','');
 end if;
 new.link_label:=coalesce(meta->>'link_label','');
 new.has_banner:=coalesce(meta->>'banner','')<>'';
 return new;
end $$;
create function gi.campaign_image_insert() returns trigger language plpgsql set search_path=pg_catalog,gi as $$
declare payload bytea;
begin
 if not new.has_banner then return new; end if;
 payload:=decode(current_setting('gi.campaign_payload')::jsonb->>'banner','base64');
 if (select coalesce(sum(octet_length(image)),0) from gi.campaign_banners)+octet_length(payload)>80000000 then raise exception 'quota'; end if;
 if TG_TABLE_NAME='posts' then insert into gi.campaign_banners(id,post,image) values(new.id,new.id,payload);
 else insert into gi.campaign_banners(id,message,image) values(new.id,new.id,payload); end if;
 return new;
end $$;
create trigger campaign_metadata before insert on gi.posts for each row execute function gi.campaign_metadata();
create trigger campaign_metadata before insert on gi.messages for each row execute function gi.campaign_metadata();
create trigger campaign_image after insert on gi.posts for each row execute function gi.campaign_image_insert();
create trigger campaign_image after insert on gi.messages for each row execute function gi.campaign_image_insert();
alter function gi.gi_call(uuid,boolean,text,jsonb) rename to before_campaigns;
create function gi.gi_call(actor uuid,mfa boolean,op text,p jsonb) returns jsonb language plpgsql security invoker set search_path=pg_catalog,gi as $$
declare s jsonb; mid uuid; result jsonb; item uuid; payload bytea; recipient uuid;
begin
 if op='campaign.image' then
   s:=gi.before_campaigns(actor,mfa,'session','{}'::jsonb);
   mid:=(s->>'member')::uuid; item:=(p->>'id')::uuid;
   select b.image into payload from gi.campaign_banners b where b.id=item and (
     (coalesce((s->>'admin')::boolean,false) and mfa is true) or
     (mid is not null and (exists(select from gi.posts n where n.id=b.post and n.starts<=now() and (n.kind in ('channel','news','feature') or exists(select from gi.deliveries d where d.post=n.id and d.recipient=mid))) or
       exists(select from gi.messages msg join gi.threads th on th.id=msg.thread where msg.id=b.message and th.owner=mid))));
   return to_jsonb(encode(payload,'base64'));
 end if;
 if op='admin.thread' then
   s:=gi.before_campaigns(actor,mfa,'session','{}'::jsonb);
   if not coalesce((s->>'admin')::boolean,false) or mfa is not true then raise exception 'denied'; end if;
   perform pg_advisory_xact_lock(7242106);
   if not exists(select from gi.admins where uid=actor) then raise exception 'denied'; end if;
   select id into recipient from gi.active where id=(p->>'recipient')::uuid;
   if recipient is null then raise exception 'denied'; end if;
   perform set_config('gi.campaign_payload',(p||jsonb_build_object('op',op))::text,true);
   insert into gi.threads(owner,subject,category) values(recipient,p->>'subject','general') returning id into item;
   insert into gi.messages(thread,staff,body) values(item,true,p->>'body');
   perform set_config('gi.campaign_payload','',true);
   perform gi.notice(recipient,'You have a new message from administration.','Новое сообщение от администрации.');
   insert into gi.log(actor,action,subject) values(actor,op,item::text);
   return 'true'::jsonb;
 end if;
 if op in ('admin.post','admin.reply') then
   -- The original handler still enforces administrator MFA, recipient rules and audit logging.
   perform set_config('gi.campaign_payload',(p||jsonb_build_object('op',op))::text,true);
   result:=gi.before_campaigns(actor,mfa,op,p-'banner'-'link_label'-'ru_link_label');
   perform set_config('gi.campaign_payload','',true);
   return result;
 end if;
 return gi.before_campaigns(actor,mfa,op,p);
end $$;
revoke all on function gi.gi_call(uuid,boolean,text,jsonb),gi.before_campaigns(uuid,boolean,text,jsonb),gi.campaign_metadata(),gi.campaign_image_insert() from public,anon,authenticated,service_role;
do $$ declare r text; begin
 foreach r in array array['anon','authenticated','service_role'] loop
 if has_function_privilege(r,'gi.gi_call(uuid,boolean,text,jsonb)','EXECUTE') or has_function_privilege(r,'gi.before_campaigns(uuid,boolean,text,jsonb)','EXECUTE') or has_function_privilege(r,'public.gi_call(uuid,boolean,text,jsonb)','EXECUTE')<>(r='service_role') then raise exception 'Unexpected grants'; end if;
 end loop;
end $$;
notify pgrst,'reload schema';
commit;
select 'campaigns_ready' as result, (select count(*) from gi.posts) as posts_preserved, (select count(*) from gi.messages) as messages_preserved;
