-- ============================================================================
-- 락락의 아지트 · 이메일 인증(OTP) 주인장 전환 & 책장 커스텀 배치 SQL
-- 사용 방법:
--   1. 아래 17번째 줄의 '여기에_주인장_이메일_입력'을 본인 이메일로 변경
--      (공개 GitHub 저장소에는 이 파일에 실제 이메일을 저장하지 마세요!)
--   2. Supabase 대시보드 → SQL Editor → '+' 새 탭 → 붙여넣기 → Run
--   3. (선택 · 6자리 숫자 코드 표시용)
--      Supabase → Authentication → Email Templates → Magic Link 본문에
--      인증코드: {{ .Token }} 한 줄을 추가하면 6자리 숫자 코드와 매직링크 둘 다 사용 가능합니다.
--      Authentication → URL Configuration → Site URL 을 https://lakp44.github.io 로 설정하세요.
-- ============================================================================

-- 1) 주인장 이메일 저장 (비공개 테이블, 외부 읽기 완전 차단)
alter table public.guestbook_settings
  add column if not exists owner_email text;

-- ★ 아래 이메일 문자열만 본인 이메일로 바꾼 뒤 실행하세요 ★
insert into public.guestbook_settings (id, passcode_hash, owner_email)
values (1, 'email-otp-only', '여기에_주인장_이메일_입력')
on conflict (id) do update
set owner_email = excluded.owner_email,
    passcode_hash = 'email-otp-only';

-- 2) 기존 비밀번호 기반 주인장 함수 완전 제거 (무작위 대입 공격면 제거)
drop function if exists public.guestbook_verify_owner(text);
drop function if exists public.guestbook_owner_post(text, text, text, text);
drop function if exists public.guestbook_owner_update(text, uuid, text, text);
drop function if exists public.guestbook_owner_update(text, uuid, text, text, text);
drop function if exists public.guestbook_owner_reply(text, uuid, text);
drop function if exists public.guestbook_owner_delete(text, uuid);

-- 3) Supabase Auth JWT 이메일 기반 주인장 확인 함수
create or replace function public.studio_is_owner()
returns boolean
language sql
stable
security definer
set search_path = public, extensions
as $$
  select auth.role() = 'authenticated'
    and exists (
      select 1
      from public.guestbook_settings
      where id = 1
        and owner_email is not null
        and lower(trim(owner_email)) = lower(trim(coalesce(auth.jwt()->>'email', '')))
    );
$$;

-- 4) 방명록 주인장 전용 RPC (이메일 인증 JWT 검증)
create or replace function public.guestbook_owner_post(
  p_nickname text,
  p_message text,
  p_color text default 'cream'
)
returns public.guestbook
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_row public.guestbook;
begin
  if not public.studio_is_owner() then
    raise exception '주인장 인증이 필요합니다.';
  end if;

  insert into public.guestbook (nickname, message, color, is_owner)
  values (
    left(trim(coalesce(nullif(p_nickname, ''), '락락')), 20),
    left(trim(p_message), 240),
    case when p_color in ('cream', 'peach', 'sage', 'lavender') then p_color else 'cream' end,
    true
  )
  returning * into v_row;

  return v_row;
end;
$$;

create or replace function public.guestbook_owner_update(
  p_id uuid,
  p_message text,
  p_color text default null
)
returns public.guestbook
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_msg text := left(trim(coalesce(p_message, '')), 240);
  v_row public.guestbook;
begin
  if not public.studio_is_owner() then
    raise exception '주인장 인증이 필요합니다.';
  end if;
  if char_length(v_msg) < 1 then
    raise exception '메모 내용을 입력해 주세요.';
  end if;

  update public.guestbook
  set message = v_msg,
      color = case when p_color in ('cream', 'peach', 'sage', 'lavender') then p_color else color end,
      updated_at = now()
  where id = p_id
    and is_owner = true
  returning * into v_row;

  if v_row.id is null then
    raise exception '해당 주인장 메모를 찾을 수 없습니다.';
  end if;

  return v_row;
end;
$$;

create or replace function public.guestbook_owner_reply(
  p_id uuid,
  p_reply text
)
returns public.guestbook
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_row public.guestbook;
  v_clean text := nullif(trim(coalesce(p_reply, '')), '');
begin
  if not public.studio_is_owner() then
    raise exception '주인장 인증이 필요합니다.';
  end if;

  update public.guestbook
  set owner_reply = case when v_clean is null then null else left(v_clean, 240) end,
      replied_at = case when v_clean is null then null else now() end
  where id = p_id
  returning * into v_row;

  if v_row.id is null then
    raise exception '해당 방명록을 찾을 수 없습니다.';
  end if;

  return v_row;
end;
$$;

create or replace function public.guestbook_owner_delete(
  p_id uuid
)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public.studio_is_owner() then
    raise exception '주인장 인증이 필요합니다.';
  end if;

  delete from public.guestbook where id = p_id;
  return found;
end;
$$;

-- 5) 아지트 책장 커스텀 배치 테이블 & 주인장 저장 RPC
create table if not exists public.studio_shelf (
  id smallint primary key default 1 check (id = 1),
  slots jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.studio_shelf enable row level security;

grant usage on schema public to anon, authenticated;
grant select on table public.studio_shelf to anon, authenticated;
revoke insert, update, delete on table public.studio_shelf from anon, authenticated;

drop policy if exists "studio_shelf_select_public" on public.studio_shelf;
create policy "studio_shelf_select_public"
  on public.studio_shelf
  for select
  to anon, authenticated
  using (true);

drop function if exists public.studio_save_shelf(text, jsonb);
drop function if exists public.studio_save_shelf(jsonb);
create or replace function public.studio_save_shelf(
  p_slots jsonb
)
returns public.studio_shelf
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_row public.studio_shelf;
begin
  if not public.studio_is_owner() then
    raise exception '주인장 인증이 필요합니다.';
  end if;

  if p_slots is null or jsonb_typeof(p_slots) <> 'object' then
    raise exception '올바른 책장 배치 데이터가 아닙니다.';
  end if;

  insert into public.studio_shelf (id, slots, updated_at)
  values (1, p_slots, now())
  on conflict (id) do update
  set slots = excluded.slots,
      updated_at = now()
  returning * into v_row;

  return v_row;
end;
$$;

grant execute on function public.studio_is_owner() to anon, authenticated;
grant execute on function public.guestbook_owner_post(text, text, text) to anon, authenticated;
grant execute on function public.guestbook_owner_update(uuid, text, text) to anon, authenticated;
grant execute on function public.guestbook_owner_reply(uuid, text) to anon, authenticated;
grant execute on function public.guestbook_owner_delete(uuid) to anon, authenticated;
grant execute on function public.studio_save_shelf(jsonb) to anon, authenticated;
