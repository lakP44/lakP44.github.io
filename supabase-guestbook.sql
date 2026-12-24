-- ============================================================================
-- 락락의 아지트 · 방명록 Supabase 초기 설정 SQL
-- 사용 방법:
--   1. Supabase 대시보드 → SQL Editor → New query 열기
--   2. 아래 32번째 줄의 '여기에_주인장_비밀번호_입력'을 원하는 비밀번호로 변경
--   3. 전체 복사 후 Run 실행
--   4. Project Settings → API 에서 Project URL과 anon public key를
--      guestbook.js 상단의 SUPABASE_URL, SUPABASE_ANON_KEY에 붙여넣기
-- ============================================================================

create extension if not exists pgcrypto;

-- 1) 방명록 테이블
create table if not exists public.guestbook (
  id uuid primary key default gen_random_uuid(),
  nickname text not null check (char_length(trim(nickname)) between 1 and 20),
  message text not null check (char_length(trim(message)) between 1 and 240),
  color text not null default 'cream' check (color in ('cream', 'peach', 'sage', 'lavender')),
  is_owner boolean not null default false,
  owner_reply text check (owner_reply is null or char_length(trim(owner_reply)) <= 240),
  replied_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists guestbook_created_at_idx on public.guestbook (created_at desc);

-- 2) 주인장 비밀번호 해시 보관 테이블 (외부에서 읽기 불가)
create table if not exists public.guestbook_settings (
  id smallint primary key default 1 check (id = 1),
  passcode_hash text not null
);

-- ★ 아래 비밀번호 문자열만 원하는 값으로 바꾼 뒤 실행하세요 ★
insert into public.guestbook_settings (id, passcode_hash)
values (1, crypt('여기에_주인장_비밀번호_입력', gen_salt('bf')))
on conflict (id) do update
set passcode_hash = excluded.passcode_hash;

-- 3) RLS(행 수준 보안) 및 최소 권한 부여
alter table public.guestbook enable row level security;
alter table public.guestbook_settings enable row level security;

grant usage on schema public to anon, authenticated;
grant select, insert on table public.guestbook to anon, authenticated;

-- 방문객: 읽기 허용
drop policy if exists "guestbook_select_public" on public.guestbook;
create policy "guestbook_select_public"
  on public.guestbook
  for select
  to anon, authenticated
  using (true);

-- 방문객: 일반 방명록 작성만 허용 (주인장 사칭·답글 조작 차단)
drop policy if exists "guestbook_insert_visitor" on public.guestbook;
create policy "guestbook_insert_visitor"
  on public.guestbook
  for insert
  to anon, authenticated
  with check (
    is_owner = false
    and owner_reply is null
    and replied_at is null
  );

-- guestbook_settings에는 공개 정책을 만들지 않아 anon 접근을 완전 차단합니다.

-- 4) 주인장 전용 RPC 함수 (비밀번호 해시 검증 후 실행)
create or replace function public.guestbook_verify_owner(p_passcode text)
returns boolean
language sql
security definer
set search_path = public, extensions
as $$
  select exists (
    select 1
    from public.guestbook_settings
    where id = 1
      and passcode_hash = crypt(coalesce(p_passcode, ''), passcode_hash)
  );
$$;

create or replace function public.guestbook_owner_post(
  p_passcode text,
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
  if not public.guestbook_verify_owner(p_passcode) then
    raise exception '주인장 비밀번호가 올바르지 않습니다.';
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

create or replace function public.guestbook_owner_reply(
  p_passcode text,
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
  if not public.guestbook_verify_owner(p_passcode) then
    raise exception '주인장 비밀번호가 올바르지 않습니다.';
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
  p_passcode text,
  p_id uuid
)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public.guestbook_verify_owner(p_passcode) then
    raise exception '주인장 비밀번호가 올바르지 않습니다.';
  end if;

  delete from public.guestbook where id = p_id;
  return found;
end;
$$;

grant execute on function public.guestbook_verify_owner(text) to anon, authenticated;
grant execute on function public.guestbook_owner_post(text, text, text, text) to anon, authenticated;
grant execute on function public.guestbook_owner_reply(text, uuid, text) to anon, authenticated;
grant execute on function public.guestbook_owner_delete(text, uuid) to anon, authenticated;
