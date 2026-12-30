-- The Board PIN, so the teacher types it once and every signed-in device gets it (js/ai-pass.js).
-- Only the signed-in teacher (public.is_teacher()) can read or change it. No PIN is written in this file.
create table if not exists public.teacher_ai_pass (
  id integer primary key check (id = 1),
  pin text not null check (char_length(pin) between 4 and 64 and pin !~ '^(AIza|AQ\.)')
);
alter table public.teacher_ai_pass enable row level security;
revoke all on public.teacher_ai_pass from anon, authenticated;
grant select, insert, update, delete on public.teacher_ai_pass to authenticated;
drop policy if exists teacher_only on public.teacher_ai_pass;
create policy teacher_only on public.teacher_ai_pass for all to authenticated
  using (public.is_teacher()) with check (public.is_teacher());
