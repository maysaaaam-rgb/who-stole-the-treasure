-- ============================================================================
-- ENGLISH ADVENTURE ACADEMY — SMARTBOARD 6-DIGIT PHONE VERIFICATION CODES
-- Run once in Supabase Dashboard -> SQL Editor
-- ============================================================================
-- Security invariants:
--  1. Only the authenticated teacher (public.is_teacher()) can insert/check/delete codes.
--  2. Public/anon callers have ZERO direct SELECT/INSERT/UPDATE/DELETE access.
--  3. Payloads are AES-256-GCM encrypted client-side with PBKDF2-SHA256 (300,000 rounds)
--     keyed by the 6-digit code, containing ONLY a short-lived access_token (never refresh_token).
--  4. Codes expire in 90 seconds, are atomically deleted on first valid claim (single-use),
--     and a scoped claim-attempt guard throttles brute-force after 5 failed guesses per 90s window
--     without mutating or wiping unrelated active pairing rows.

create table if not exists public.smartboard_pairings (
  code_hash text primary key,
  salt text not null,
  iv text not null,
  ciphertext text not null,
  failed_attempts int not null default 0,
  expires_at timestamptz not null default (now() + interval '90 seconds'),
  created_at timestamptz not null default now()
);

create table if not exists public.smartboard_claim_guard (
  id int primary key check (id = 1),
  failed_attempts int not null default 0,
  window_started_at timestamptz not null default now(),
  locked_until timestamptz
);

insert into public.smartboard_claim_guard (id, failed_attempts, window_started_at, locked_until)
values (1, 0, now(), null)
on conflict (id) do nothing;

alter table public.smartboard_pairings enable row level security;
alter table public.smartboard_claim_guard enable row level security;

drop policy if exists "teacher select pairing" on public.smartboard_pairings;
drop policy if exists "teacher insert pairing" on public.smartboard_pairings;
drop policy if exists "teacher delete pairing" on public.smartboard_pairings;

create policy "teacher select pairing" on public.smartboard_pairings
  for select to authenticated
  using (public.is_teacher());

create policy "teacher insert pairing" on public.smartboard_pairings
  for insert to authenticated
  with check (public.is_teacher());

create policy "teacher delete pairing" on public.smartboard_pairings
  for delete to authenticated
  using (public.is_teacher());

create or replace function public.claim_smartboard_pairing(p_code_hash text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.smartboard_pairings%rowtype;
  v_guard public.smartboard_claim_guard%rowtype;
  v_next_attempts int;
begin
  if p_code_hash is null or length(p_code_hash) < 16 then
    return jsonb_build_object('ok', false);
  end if;

  -- Bounded cleanup of genuinely expired codes only (never touch active rows on miss)
  delete from public.smartboard_pairings where expires_at <= now();

  -- Lock guard row for atomic rate-limit check
  select * into v_guard
  from public.smartboard_claim_guard
  where id = 1
  for update;

  if found and v_guard.locked_until is not null and v_guard.locked_until > now() then
    return jsonb_build_object('ok', false, 'rate_limited', true);
  end if;

  delete from public.smartboard_pairings
  where code_hash = p_code_hash
    and expires_at > now()
    and failed_attempts < 5
  returning * into v_row;

  if found then
    update public.smartboard_claim_guard
    set failed_attempts = 0,
        window_started_at = now(),
        locked_until = null
    where id = 1;

    return jsonb_build_object(
      'ok', true,
      'salt', v_row.salt,
      'iv', v_row.iv,
      'ciphertext', v_row.ciphertext
    );
  end if;

  -- Scope failure tracking to the guard window so unrelated active pairings remain untouched
  if v_guard.window_started_at is null or v_guard.window_started_at <= (now() - interval '90 seconds') then
    v_next_attempts := 1;
  else
    v_next_attempts := coalesce(v_guard.failed_attempts, 0) + 1;
  end if;

  update public.smartboard_claim_guard
  set failed_attempts = v_next_attempts,
      window_started_at = case
        when v_guard.window_started_at is null or v_guard.window_started_at <= (now() - interval '90 seconds')
        then now()
        else v_guard.window_started_at
      end,
      locked_until = case
        when v_next_attempts >= 5 then now() + interval '90 seconds'
        else null
      end
  where id = 1;

  return jsonb_build_object('ok', false);
end;
$$;

grant execute on function public.claim_smartboard_pairing(text) to anon, authenticated;
