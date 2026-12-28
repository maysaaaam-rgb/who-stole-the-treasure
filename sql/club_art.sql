-- Mender Clubhouse museum: pupils' own drawings. The teacher sees every drawing first.
-- NOT switched on yet. Nothing here changes an existing table or function. To undo everything: see the last lines.
begin;

create table if not exists public.club_art (
  id uuid primary key default gen_random_uuid(),
  student_id text not null,
  class_id text not null,
  unit text not null default '',
  sentence text not null default '' check (length(sentence) <= 160),
  photo text check (photo is null or length(photo) <= 450000),
  lines text[] not null default '{}',                        -- what the guide says, chosen by the teacher
  status text not null default 'pending' check (status in ('pending', 'approved', 'kept')), -- kept = it stays on the child's fridge
  req text not null,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  unique (student_id, req),
  check (status = 'kept' or photo is not null)
);
create index if not exists club_art_class on public.club_art (class_id, status, reviewed_at desc);

alter table public.club_art enable row level security;
drop policy if exists teacher_only on public.club_art;
create policy teacher_only on public.club_art for all to authenticated using (public.is_teacher()) with check (public.is_teacher());
revoke all on public.club_art from public, anon, authenticated;
grant select, update, delete on public.club_art to authenticated; -- the policy above lets only the teacher in

-- WHO CAN SEE A DRAWING. One place only. For all four classes: change the line to  select true
create or replace function public.club_art_seen(p_viewer_class text, p_art_class text)
returns boolean language sql immutable set search_path to '' as $$ select p_viewer_class = p_art_class $$;

-- a child sends a drawing. The phone never says who the child is or which class: the code does.
create or replace function public.club_art_send(p_code text, p_photo text, p_sentence text, p_unit text, p_req text)
returns jsonb language plpgsql security definer set search_path to '' as $$
declare v text; e text; v_class text;
begin
  select w.sid, w.err into v, e from public.club_who(p_code) w; if e is not null then return jsonb_build_object('ok', false, 'error', e); end if;
  if coalesce(length(p_req), 0) not between 8 and 60 then return '{"ok":false,"error":"item"}'; end if;
  if p_photo is null or length(p_photo) > 450000 or p_photo !~ '^data:image/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$' then return '{"ok":false,"error":"photo"}'; end if;
  select s.class_id into v_class from public.students s where s.id = v for update;
  if v_class is null then return '{"ok":false,"error":"class"}'; end if;
  if exists (select 1 from public.club_art a where a.student_id = v and a.req = p_req) then return '{"ok":true,"again":true}'; end if;
  if exists (select 1 from public.club_art a where a.student_id = v and a.status = 'pending') then return '{"ok":false,"error":"wait"}'; end if;
  if (select count(*) from public.club_art a where a.student_id = v and a.created_at > now() - interval '1 day') >= 3 then return '{"ok":false,"error":"limit"}'; end if;
  insert into public.club_art (student_id, class_id, unit, sentence, photo, req)
  values (v, v_class, left(coalesce(p_unit, ''), 12), left(trim(coalesce(p_sentence, '')), 160), p_photo, p_req);
  return '{"ok":true}';
end $$;

-- the approved drawings of my class (newest first, without the photos), and how my own last drawing is doing
create or replace function public.club_art_list(p_code text)
returns jsonb language plpgsql security definer set search_path to '' as $$
declare v text; e text; v_class text;
begin
  select w.sid, w.err into v, e from public.club_who(p_code) w; if e is not null then return jsonb_build_object('ok', false, 'error', e); end if;
  select s.class_id into v_class from public.students s where s.id = v;
  return jsonb_build_object('ok', true,
    'art', coalesce((select jsonb_agg(jsonb_build_object('id', q.id, 'name', q.name, 'cls', q.cls, 'sentence', q.sentence, 'lines', to_jsonb(q.lines)) order by q.at desc) from (
        select a.id, split_part(trim(coalesce(s.first_name, 'Friend')), ' ', 1) as name, upper(replace(a.class_id, 'class-', '')) as cls, a.sentence, a.lines, a.reviewed_at as at
        from public.club_art a join public.students s on s.id = a.student_id and not coalesce(s.archived, false)
        where a.status = 'approved' and public.club_art_seen(v_class, a.class_id) order by a.reviewed_at desc limit 60) q), '[]'),
    'mine', (select jsonb_build_object('id', a.id, 'status', a.status) from public.club_art a where a.student_id = v order by a.created_at desc limit 1));
end $$;

-- one photo: approved and in a class I can see, or my own
create or replace function public.club_art_photo(p_code text, p_id uuid)
returns text language plpgsql security definer set search_path to '' as $$
declare v text; e text; v_class text;
begin
  select w.sid, w.err into v, e from public.club_who(p_code) w; if e is not null then return null; end if;
  select s.class_id into v_class from public.students s where s.id = v;
  return (select a.photo from public.club_art a join public.students s on s.id = a.student_id
    where a.id = p_id and (a.student_id = v or (a.status = 'approved' and not coalesce(s.archived, false) and public.club_art_seen(v_class, a.class_id))));
end $$;

-- a child takes the drawing back
create or replace function public.club_art_remove(p_code text, p_id uuid)
returns jsonb language plpgsql security definer set search_path to '' as $$
declare v text; e text;
begin
  select w.sid, w.err into v, e from public.club_who(p_code) w; if e is not null then return jsonb_build_object('ok', false, 'error', e); end if;
  delete from public.club_art a where a.id = p_id and a.student_id = v;
  return '{"ok":true}';
end $$;

revoke all on function public.club_art_seen(text, text), public.club_art_send(text, text, text, text, text), public.club_art_list(text), public.club_art_photo(text, uuid), public.club_art_remove(text, uuid) from public, anon, authenticated;
grant execute on function public.club_art_send(text, text, text, text, text), public.club_art_list(text), public.club_art_photo(text, uuid), public.club_art_remove(text, uuid) to anon, authenticated;

commit;

-- TO UNDO (this deletes every drawing sent):
-- drop function if exists public.club_art_send(text, text, text, text, text), public.club_art_list(text), public.club_art_photo(text, uuid), public.club_art_remove(text, uuid), public.club_art_seen(text, text);
-- drop table if exists public.club_art;
