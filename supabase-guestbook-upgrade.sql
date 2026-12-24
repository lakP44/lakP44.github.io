-- ============================================================================
-- 락락의 아지트 · 방명록 업그레이드 SQL (기존 설치된 Supabase에 바로 실행)
-- 추가 기능:
--   1. 방문객 선택 비밀번호(bcrypt 해시 비공개 테이블 분리) 기반 본인 글 수정/삭제
--   2. 서버(DB) 레벨 도배 방지:
--      - 동일 IP 해시 기준 1시간 최대 5건
--      - 5분 내 동일 내용 중복 등록 차단
--      - 광고 링크(http://, https://, www.) 포함 글 차단
--   3. 기존 주인장 비밀번호 및 기존 방명록 데이터는 그대로 유지됩니다.
-- ============================================================================

create extension if not exists pgcrypto;

-- 1) 공개 테이블에 has_passcode / updated_at 컬럼 추가
alter table public.guestbook
  add column if not exists has_passcode boolean not null default false,
  add column if not exists updated_at timestamptz;

-- 2) 비공개 메타 테이블 (작성자 비밀번호 해시 보관) & 도배 기록 테이블 (외부 읽기 완전 차단)
create table if not exists public.guestbook_meta (
  guestbook_id uuid primary key references public.guestbook(id) on delete cascade,
  edit_passcode_hash text,
  ip_hash text,
  created_at timestamptz not null default now()
);

create table if not exists public.guestbook_rate_log (
  id bigserial primary key,
  ip_hash text not null,
  created_at timestamptz not null default now()
);

create index if not exists guestbook_rate_log_ip_created_idx
  on public.guestbook_rate_log (ip_hash, created_at desc);

alter table public.guestbook_meta enable row level security;
alter table public.guestbook_rate_log enable row level security;
-- 위 두 테이블에는 anon 공개 정책을 두지 않아 외부에서 절대 조회할 수 없습니다.

-- 3) 직접 INSERT 차단 (모든 방문객 작성은 도배 방지 RPC를 통해서만 허용)
drop policy if exists "guestbook_insert_visitor" on public.guestbook;
revoke insert on table public.guestbook from anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select on table public.guestbook to anon, authenticated;

-- 4) 요청 클라이언트 IP 해시 추출 헬퍼 (원문 IP는 저장하지 않음)
create or replace function public._guestbook_client_ip_hash()
returns text
language plpgsql
stable
security definer
set search_path = public, extensions
as $$
declare
  v_headers jsonb;
  v_ip text;
begin
  begin
    v_headers := coalesce(nullif(current_setting('request.headers', true), ''), '{}')::jsonb;
  exception when others then
    v_headers := '{}'::jsonb;
  end;

  v_ip := coalesce(
    nullif(trim(v_headers->>'cf-connecting-ip'), ''),
    nullif(trim(split_part(coalesce(v_headers->>'x-forwarded-for', ''), ',', 1)), ''),
    nullif(trim(v_headers->>'x-real-ip'), ''),
    'unknown'
  );

  return encode(digest(v_ip || ':rakrak-gb-v1', 'sha256'), 'hex');
end;
$$;

-- 5) 방문객 방명록 작성 RPC (도배 방지 + 선택 비밀번호 해시 저장)
create or replace function public.guestbook_visitor_post(
  p_nickname text,
  p_message text,
  p_color text default 'cream',
  p_passcode text default null
)
returns public.guestbook
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_nick text := left(trim(coalesce(p_nickname, '')), 20);
  v_msg text := left(trim(coalesce(p_message, '')), 240);
  v_color text := case when p_color in ('cream', 'peach', 'sage', 'lavender') then p_color else 'cream' end;
  v_pass text := nullif(trim(coalesce(p_passcode, '')), '');
  v_ip_hash text := public._guestbook_client_ip_hash();
  v_recent_cnt integer;
  v_dup_exists boolean;
  v_row public.guestbook;
begin
  if char_length(v_nick) < 1 then
    raise exception '닉네임을 입력해 주세요.';
  end if;
  if char_length(v_msg) < 1 then
    raise exception '메모 내용을 입력해 주세요.';
  end if;

  -- 광고성 URL 링크 차단
  if v_msg ~* '(https?://|www\.)' then
    raise exception '방명록에는 웹사이트 링크를 넣을 수 없어요.';
  end if;

  -- 동일 IP 해시 기준 1시간 최대 5건 제한 (삭제 후 재등록 우회도 차단)
  if v_ip_hash <> encode(digest('unknown:rakrak-gb-v1', 'sha256'), 'hex') then
    select count(*) into v_recent_cnt
    from public.guestbook_rate_log
    where ip_hash = v_ip_hash
      and created_at > now() - interval '1 hour';

    if v_recent_cnt >= 5 then
      raise exception '1시간에 최대 5개까지 남길 수 있어요. 잠시 후 다시 들러 주세요!';
    end if;
  end if;

  -- 5분 내 완전 동일한 내용 중복 도배 차단
  select exists (
    select 1
    from public.guestbook
    where is_owner = false
      and created_at > now() - interval '5 minutes'
      and message = v_msg
  ) into v_dup_exists;

  if v_dup_exists then
    raise exception '방금 전과 같은 내용이 이미 등록되어 있어요.';
  end if;

  insert into public.guestbook (nickname, message, color, is_owner, has_passcode)
  values (v_nick, v_msg, v_color, false, v_pass is not null)
  returning * into v_row;

  insert into public.guestbook_meta (guestbook_id, edit_passcode_hash, ip_hash)
  values (
    v_row.id,
    case when v_pass is not null then crypt(left(v_pass, 32), gen_salt('bf')) else null end,
    v_ip_hash
  );

  insert into public.guestbook_rate_log (ip_hash) values (v_ip_hash);
  delete from public.guestbook_rate_log where created_at < now() - interval '1 day';

  return v_row;
end;
$$;

-- 6) 방문객 본인 글 수정 RPC (비밀번호 설정된 글만 가능 · 닉네임/내용/색상 수정)
drop function if exists public.guestbook_visitor_update(uuid, text, text, text);
drop function if exists public.guestbook_visitor_update(uuid, text, text, text, text);
create or replace function public.guestbook_visitor_update(
  p_id uuid,
  p_passcode text,
  p_message text,
  p_color text default null,
  p_nickname text default null
)
returns public.guestbook
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_nick text := nullif(left(trim(coalesce(p_nickname, '')), 20), '');
  v_msg text := left(trim(coalesce(p_message, '')), 240);
  v_hash text;
  v_row public.guestbook;
begin
  if char_length(v_msg) < 1 then
    raise exception '메모 내용을 입력해 주세요.';
  end if;
  if v_msg ~* '(https?://|www\.)' then
    raise exception '방명록에는 웹사이트 링크를 넣을 수 없어요.';
  end if;

  select edit_passcode_hash into v_hash
  from public.guestbook_meta
  where guestbook_id = p_id;

  if v_hash is null then
    raise exception '비밀번호가 설정되지 않은 메모는 수정할 수 없어요.';
  end if;
  if v_hash <> crypt(left(trim(coalesce(p_passcode, '')), 32), v_hash) then
    raise exception '비밀번호가 일치하지 않습니다.';
  end if;

  update public.guestbook
  set nickname = coalesce(v_nick, nickname),
      message = v_msg,
      color = case when p_color in ('cream', 'peach', 'sage', 'lavender') then p_color else color end,
      updated_at = now()
  where id = p_id
    and is_owner = false
  returning * into v_row;

  if v_row.id is null then
    raise exception '해당 방명록을 찾을 수 없습니다.';
  end if;

  return v_row;
end;
$$;

-- 7) 방문객 본인 글 삭제 RPC (비밀번호 설정된 글만 가능)
create or replace function public.guestbook_visitor_delete(
  p_id uuid,
  p_passcode text
)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_hash text;
begin
  select edit_passcode_hash into v_hash
  from public.guestbook_meta
  where guestbook_id = p_id;

  if v_hash is null then
    raise exception '비밀번호가 설정되지 않은 메모는 삭제할 수 없어요.';
  end if;
  if v_hash <> crypt(left(trim(coalesce(p_passcode, '')), 32), v_hash) then
    raise exception '비밀번호가 일치하지 않습니다.';
  end if;

  delete from public.guestbook
  where id = p_id
    and is_owner = false;

  return found;
end;
$$;

-- 8) 주인장 본인 글 수정 RPC (비밀번호 재입력 없이 주인장 세션으로 내용/색상 즉시 수정)
drop function if exists public.guestbook_owner_update(text, uuid, text, text);
drop function if exists public.guestbook_owner_update(text, uuid, text, text, text);
create or replace function public.guestbook_owner_update(
  p_passcode text,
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
  if not public.guestbook_verify_owner(p_passcode) then
    raise exception '주인장 비밀번호가 올바르지 않습니다.';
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

grant execute on function public.guestbook_visitor_post(text, text, text, text) to anon, authenticated;
grant execute on function public.guestbook_visitor_update(uuid, text, text, text, text) to anon, authenticated;
grant execute on function public.guestbook_visitor_delete(uuid, text) to anon, authenticated;
grant execute on function public.guestbook_owner_update(text, uuid, text, text) to anon, authenticated;
