-- Kinky Synapses: feedback, ideas, polls and the review desk.
-- Everything sits in a private schema the web can't reach. The only doors are the functions at the end.
-- Nothing here ever holds a map, answers, limits or notes: the app has no code path that sends them.
create schema if not exists voice;
revoke all on schema voice from public;

create table voice.owners (user_id uuid primary key);
create table voice.secrets (id int primary key check (id = 1), pepper text not null);
insert into voice.secrets values (1, gen_random_uuid()::text || gen_random_uuid()::text);

create table voice.messages (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('feedback', 'idea')),
  topic text not null default 'other' check (topic in ('bug', 'confusing', 'love', 'safety', 'tool', 'content', 'other')),
  body text not null check (char_length(body) between 3 and 2000),
  email text check (email is null or (char_length(email) <= 200 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')),
  app_version text check (char_length(app_version) <= 30),
  status text not null default 'new' check (status in ('new', 'read', 'doing', 'done')),
  note text check (char_length(note) <= 2000),
  created_at timestamptz not null default now()
);
create table voice.ideas (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 120),
  detail text check (char_length(detail) <= 500),
  state text not null default 'open' check (state in ('open', 'planned', 'doing', 'done')),
  shown boolean not null default false,
  created_at timestamptz not null default now()
);
create table voice.polls (
  id uuid primary key default gen_random_uuid(),
  question text not null check (char_length(question) between 3 and 200),
  options jsonb not null check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) between 2 and 8),
  state text not null default 'draft' check (state in ('draft', 'open', 'closed')),
  created_at timestamptz not null default now()
);
-- voter = a hash of a random code made by the browser when it votes. It is never stored next to a message.
create table voice.votes (
  target uuid not null,
  voter text not null,
  choice text not null check (char_length(choice) <= 40),
  created_at timestamptz not null default now(),
  primary key (target, voter)
);
create index on voice.messages (created_at);
create index on voice.votes (created_at);

alter table voice.owners enable row level security;
alter table voice.secrets enable row level security;
alter table voice.messages enable row level security;
alter table voice.ideas enable row level security;
alter table voice.polls enable row level security;
alter table voice.votes enable row level security;

create function voice.is_owner() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from voice.owners where user_id = auth.uid()) $$;
create function voice.must_be_owner() returns void language plpgsql stable security definer set search_path = '' as
$$ begin if not coalesce(voice.is_owner(), false) then raise exception 'not allowed' using errcode = '42501'; end if; end $$;
create function voice.voter(p_token text) returns text language sql stable security definer set search_path = '' as
$$ select encode(sha256(convert_to(p_token || pepper, 'UTF8')), 'hex') from voice.secrets where id = 1 $$;

-- ===== Doors for visitors =====
create function public.voice_send(p_kind text, p_topic text, p_body text, p_email text default null, p_version text default null, p_trap text default '', p_ms int default 0)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if coalesce(p_trap, '') <> '' then return true; end if;             -- a hidden box only robots fill in
  if coalesce(p_ms, 0) < 2500 then raise exception 'too fast'; end if;
  if (select count(*) from voice.messages where created_at > now() - interval '1 minute') >= 20
    or (select count(*) from voice.messages where created_at > now() - interval '1 day') >= 1000 then
    raise exception 'too busy'; end if;
  insert into voice.messages (kind, topic, body, email, app_version)
  values (p_kind, coalesce(p_topic, 'other'), btrim(p_body), nullif(btrim(coalesce(p_email, '')), ''), left(p_version, 30));
  return true;
end $$;

create function public.voice_board(p_token text default null) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v text := case when p_token is null then null else voice.voter(p_token) end;
begin
  return jsonb_build_object(
    'ideas', coalesce((select jsonb_agg(x order by x.votes desc, x.created_at desc) from (
      select i.id, i.title, i.detail, i.state, i.created_at,
        (select count(*) from voice.votes t where t.target = i.id) as votes,
        exists (select 1 from voice.votes t where t.target = i.id and t.voter = v) as mine
      from voice.ideas i where i.shown) x), '[]'::jsonb),
    'polls', coalesce((select jsonb_agg(y order by y.created_at desc) from (
      select p.id, p.question, p.options, p.state, p.created_at, m.choice as mine,
        -- results show after your own vote, or once the poll is closed
        case when m.choice is not null or p.state = 'closed' then
          (select coalesce(jsonb_object_agg(c.choice, c.n), '{}'::jsonb) from (select t.choice, count(*) n from voice.votes t where t.target = p.id group by 1) c) end as results
      from voice.polls p left join voice.votes m on m.target = p.id and m.voter = v where p.state <> 'draft') y), '[]'::jsonb));
end $$;

create function public.voice_vote(p_target uuid, p_choice text, p_token text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v text; ok boolean;
begin
  if p_token is null or char_length(p_token) not between 30 and 80 then raise exception 'bad token'; end if;
  if (select count(*) from voice.votes where created_at > now() - interval '1 minute') >= 120 then raise exception 'too busy'; end if;
  v := voice.voter(p_token);
  select exists (select 1 from voice.ideas where id = p_target and shown and state <> 'done' and p_choice in ('up', 'none'))
      or exists (select 1 from voice.polls p, jsonb_array_elements(p.options) o where p.id = p_target and p.state = 'open' and (o->>'id' = p_choice or p_choice = 'none')) into ok;
  if not ok then raise exception 'not open'; end if;
  if p_choice = 'none' then delete from voice.votes where target = p_target and voter = v;
  else insert into voice.votes (target, voter, choice) values (p_target, v, p_choice)
    on conflict (target, voter) do update set choice = excluded.choice, created_at = now(); end if;
  return public.voice_board(p_token);
end $$;

-- ===== Doors for the owner =====
create function public.desk_all() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform voice.must_be_owner();
  return jsonb_build_object(
    'messages', coalesce((select jsonb_agg(m order by m.created_at desc) from (select * from voice.messages order by created_at desc limit 500) m), '[]'::jsonb),
    'ideas', coalesce((select jsonb_agg(x order by x.created_at desc) from (select i.*, (select count(*) from voice.votes t where t.target = i.id) as votes from voice.ideas i) x), '[]'::jsonb),
    'polls', coalesce((select jsonb_agg(y order by y.created_at desc) from (select p.*, (select coalesce(jsonb_object_agg(c.choice, c.n), '{}'::jsonb) from (select t.choice, count(*) n from voice.votes t where t.target = p.id group by 1) c) as results from voice.polls p) y), '[]'::jsonb));
end $$;
create function public.desk_message(p_id uuid, p_status text, p_note text default null) returns void language plpgsql security definer set search_path = '' as $$
begin perform voice.must_be_owner(); update voice.messages set status = p_status, note = p_note where id = p_id; end $$;
create function public.desk_delete(p_what text, p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform voice.must_be_owner();
  if p_what = 'message' then delete from voice.messages where id = p_id;
  elsif p_what = 'idea' then delete from voice.votes where target = p_id; delete from voice.ideas where id = p_id;
  elsif p_what = 'poll' then delete from voice.votes where target = p_id; delete from voice.polls where id = p_id;
  else raise exception 'unknown'; end if;
end $$;
create function public.desk_idea(p_id uuid, p_title text, p_detail text, p_state text, p_shown boolean) returns uuid language plpgsql security definer set search_path = '' as $$
declare r uuid;
begin
  perform voice.must_be_owner();
  if p_id is null then insert into voice.ideas (title, detail, state, shown) values (btrim(p_title), p_detail, p_state, p_shown) returning id into r;
  else update voice.ideas set title = btrim(p_title), detail = p_detail, state = p_state, shown = p_shown where id = p_id returning id into r; end if;
  return r;
end $$;
-- The options of a poll can't change once it has votes: a vote must keep meaning what it meant.
create function public.desk_poll(p_id uuid, p_question text, p_options jsonb, p_state text) returns uuid language plpgsql security definer set search_path = '' as $$
declare r uuid;
begin
  perform voice.must_be_owner();
  if p_id is null then insert into voice.polls (question, options, state) values (btrim(p_question), p_options, p_state) returning id into r;
  elsif exists (select 1 from voice.votes where target = p_id) then update voice.polls set state = p_state where id = p_id returning id into r;
  else update voice.polls set question = btrim(p_question), options = p_options, state = p_state where id = p_id returning id into r; end if;
  return r;
end $$;

revoke all on all tables in schema voice from public, anon, authenticated;
revoke all on all functions in schema voice from public, anon, authenticated;
revoke all on function public.voice_send, public.voice_board, public.voice_vote, public.desk_all, public.desk_message, public.desk_delete, public.desk_idea, public.desk_poll from public, anon, authenticated;
grant execute on function public.voice_send, public.voice_board, public.voice_vote to anon, authenticated;
grant execute on function public.desk_all, public.desk_message, public.desk_delete, public.desk_idea, public.desk_poll to authenticated;
