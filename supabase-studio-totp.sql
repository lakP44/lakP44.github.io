-- ============================================================================
-- 락락의 아지트 · 1단계 주인장 비밀번호 + 2단계 인증앱(TOTP 6자리 OTP) SQL
-- 사용 방법:
--   1. Supabase 대시보드 → SQL Editor → '+' 새 탭 → 이 파일 전체 복사 후 붙여넣기 → Run
--      ※ 기존에 설정해 둔 주인장 비밀번호(passcode_hash)는 그대로 유지됩니다!
--   2. 실행 결과(Results)에 표시되는 '구글_인증앱_설정키_복사용' 값을 복사해
--      Google Authenticator(또는 아이폰 암호 앱) → '+' → '설정 키 입력'에 붙여넣기하면 끝!
--   3. 이메일 발송이 전혀 필요 없어 시간당 2통 제한·스팸 메일 문제가 완전히 사라집니다.
-- ============================================================================

create extension if not exists pgcrypto;

-- 1) TOTP 비밀키 및 재사용 방지 컬럼 추가 (외부 읽기 완전 차단 테이블)
alter table public.guestbook_settings
  add column if not exists totp_secret text,
  add column if not exists last_totp_step bigint default 0;

-- 2) 서버 세션 저장 테이블 (토큰 원문은 저장하지 않고 SHA-256 해시만 보관)
create table if not exists public.studio_sessions (
  token_hash text primary key,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  last_used_at timestamptz not null default now()
);

create index if not exists studio_sessions_expires_idx
  on public.studio_sessions (expires_at);

alter table public.studio_sessions enable row level security;
revoke all on table public.studio_sessions from anon, authenticated;

-- 3) 실패 횟수 기록 테이블 (없으면 생성, 외부 완전 차단)
create table if not exists public.studio_auth_attempts (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  created_at timestamptz not null default now()
);

create index if not exists studio_auth_attempts_ip_idx
  on public.studio_auth_attempts (ip_hash, created_at desc);

alter table public.studio_auth_attempts enable row level security;
revoke all on table public.studio_auth_attempts from anon, authenticated;

-- 4) RFC 4648 Base32 인코딩(20바이트 -> 32자) & 디코딩 함수
create or replace function public.studio_base32_encode(p_bytes bytea)
returns text
language plpgsql
immutable
as $$
declare
  v_alpha constant text := 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  v_len integer := octet_length(p_bytes);
  v_i integer := 0;
  b0 integer; b1 integer; b2 integer; b3 integer; b4 integer;
  v_out text := '';
begin
  while v_i + 4 < v_len loop
    b0 := get_byte(p_bytes, v_i);
    b1 := get_byte(p_bytes, v_i + 1);
    b2 := get_byte(p_bytes, v_i + 2);
    b3 := get_byte(p_bytes, v_i + 3);
    b4 := get_byte(p_bytes, v_i + 4);
    v_out := v_out
      || substr(v_alpha, (b0 >> 3) + 1, 1)
      || substr(v_alpha, (((b0 & 7) << 2) | (b1 >> 6)) + 1, 1)
      || substr(v_alpha, ((b1 >> 1) & 31) + 1, 1)
      || substr(v_alpha, (((b1 & 1) << 4) | (b2 >> 4)) + 1, 1)
      || substr(v_alpha, (((b2 & 15) << 1) | (b3 >> 7)) + 1, 1)
      || substr(v_alpha, ((b3 >> 2) & 31) + 1, 1)
      || substr(v_alpha, (((b3 & 3) << 3) | (b4 >> 5)) + 1, 1)
      || substr(v_alpha, (b4 & 31) + 1, 1);
    v_i := v_i + 5;
  end loop;
  return v_out;
end;
$$;

create or replace function public.studio_base32_decode(p_input text)
returns bytea
language plpgsql
immutable
as $$
declare
  v_alpha constant text := 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  v_clean text := upper(regexp_replace(coalesce(p_input, ''), '[^A-Za-z2-7]', '', 'g'));
  v_bits integer := 0;
  v_buf integer := 0;
  v_idx integer;
  v_pos integer;
  v_out bytea := ''::bytea;
begin
  for v_idx in 1..length(v_clean) loop
    v_pos := strpos(v_alpha, substr(v_clean, v_idx, 1)) - 1;
    if v_pos < 0 then
      raise exception 'Invalid base32 character';
    end if;
    v_buf := (v_buf << 5) | v_pos;
    v_bits := v_bits + 5;
    if v_bits >= 8 then
      v_bits := v_bits - 8;
      v_out := v_out || set_byte(E'\\x00'::bytea, 0, (v_buf >> v_bits) & 255);
      if v_bits > 0 then
        v_buf := v_buf & ((1 << v_bits) - 1);
      else
        v_buf := 0;
      end if;
    end if;
  end loop;
  return v_out;
end;
$$;

-- 5) RFC 6238 6자리 TOTP 생성 함수 (HMAC-SHA1, 30초 간격)
create or replace function public.studio_totp_code(p_secret_b32 text, p_step bigint)
returns text
language plpgsql
immutable
set search_path = public, extensions
as $$
declare
  v_key bytea := public.studio_base32_decode(p_secret_b32);
  v_msg bytea := decode(lpad(to_hex(p_step), 16, '0'), 'hex');
  v_hmac bytea := hmac(v_msg, v_key, 'sha1');
  v_offset integer := get_byte(v_hmac, 19) & 15;
  v_bin bigint;
begin
  v_bin := ((get_byte(v_hmac, v_offset) & 127)::bigint << 24)
         | (get_byte(v_hmac, v_offset + 1)::bigint << 16)
         | (get_byte(v_hmac, v_offset + 2)::bigint << 8)
         | get_byte(v_hmac, v_offset + 3)::bigint;
  return lpad((v_bin % 1000000)::text, 6, '0');
end;
$$;

-- 6) TOTP 비밀키가 아직 없으면 안전한 160비트 랜덤 키 자동 생성 (이미 있으면 유지)
update public.guestbook_settings
set totp_secret = public.studio_base32_encode(gen_random_bytes(20))
where id = 1
  and (totp_secret is null or trim(totp_secret) = '');

-- 7) 기존 이메일 JWT 기반 주인장 RPC 정리
drop function if exists public.studio_start_2fa(text);
drop function if exists public.studio_is_owner();
drop function if exists public.studio_save_shelf(jsonb);
drop function if exists public.guestbook_owner_post(text, text, text);
drop function if exists public.guestbook_owner_update(uuid, text, text);
drop function if exists public.guestbook_owner_reply(uuid, text);
drop function if exists public.guestbook_owner_delete(uuid);

-- 8) 세션 토큰 검증 & 30일 슬라이딩 연장 헬퍼
create or replace function public.studio_valid_session(p_token text)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_hash text;
  v_found boolean := false;
begin
  if p_token is null or length(trim(p_token)) < 32 then
    return false;
  end if;

  delete from public.studio_sessions where expires_at < now();

  v_hash := encode(digest(trim(p_token), 'sha256'), 'hex');

  update public.studio_sessions
  set last_used_at = now(),
      expires_at = now() + interval '30 days'
  where token_hash = v_hash
    and expires_at > now()
  returning true into v_found;

  return coalesce(v_found, false);
end;
$$;

-- 9) 주인장 세션 유효 여부 확인 RPC
create or replace function public.studio_is_owner(p_token text default null)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  return public.studio_valid_session(p_token);
end;
$$;

-- 10) 1단계 비밀번호 + 2단계 인증앱 6자리 OTP 통합 로그인 RPC
create or replace function public.studio_totp_login(p_passcode text, p_totp text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_headers jsonb;
  v_ip text;
  v_ip_hash text;
  v_fails integer;
  v_hash text;
  v_secret text;
  v_last_step bigint;
  v_now_step bigint;
  v_step bigint;
  v_clean_totp text;
  v_matched_step bigint := null;
  v_token text;
  v_token_hash text;
  v_exp timestamptz;
begin
  begin
    v_headers := coalesce(nullif(current_setting('request.headers', true), '')::jsonb, '{}'::jsonb);
  exception when others then
    v_headers := '{}'::jsonb;
  end;

  v_ip := coalesce(
    nullif(split_part(coalesce(v_headers->>'cf-connecting-ip', ''), ',', 1), ''),
    nullif(split_part(coalesce(v_headers->>'x-forwarded-for', ''), ',', 1), ''),
    nullif(v_headers->>'x-real-ip', ''),
    'unknown'
  );
  v_ip_hash := encode(digest(trim(v_ip) || ':studio-totp', 'sha256'), 'hex');

  delete from public.studio_auth_attempts where created_at < now() - interval '1 day';

  select count(*) into v_fails
  from public.studio_auth_attempts
  where ip_hash = v_ip_hash
    and created_at > now() - interval '15 minutes';

  if v_fails >= 5 then
    raise exception '인증에 여러 번 실패해 15분간 잠겼습니다. 잠시 후 다시 시도해 주세요.';
  end if;

  select passcode_hash, totp_secret, coalesce(last_totp_step, 0)
    into v_hash, v_secret, v_last_step
  from public.guestbook_settings
  where id = 1;

  if v_hash is null or v_hash = '' or v_hash = 'email-otp-only' then
    raise exception '주인장 비밀번호가 설정되지 않았습니다.';
  end if;

  if v_secret is null or trim(v_secret) = '' then
    raise exception '인증앱(TOTP) 비밀키가 설정되지 않았습니다.';
  end if;

  -- 1단계: 비밀번호(bcrypt) 검증
  if coalesce(p_passcode, '') = '' or crypt(p_passcode, v_hash) <> v_hash then
    insert into public.studio_auth_attempts (ip_hash) values (v_ip_hash);
    raise exception '비밀번호 또는 인증코드가 일치하지 않습니다. (남은 시도: %회)', greatest(0, 4 - v_fails);
  end if;

  -- 2단계: 인증앱 6자리 TOTP 검증 (±30초 오차 허용 + 동일 코드 재사용 차단)
  v_clean_totp := regexp_replace(coalesce(p_totp, ''), '[^0-9]', '', 'g');
  if length(v_clean_totp) <> 6 then
    insert into public.studio_auth_attempts (ip_hash) values (v_ip_hash);
    raise exception '인증앱의 6자리 숫자를 정확히 입력해 주세요. (남은 시도: %회)', greatest(0, 4 - v_fails);
  end if;

  v_now_step := floor(extract(epoch from now()) / 30)::bigint;
  for v_step in (v_now_step - 1)..(v_now_step + 1) loop
    if public.studio_totp_code(v_secret, v_step) = v_clean_totp then
      v_matched_step := v_step;
      exit;
    end if;
  end loop;

  if v_matched_step is null then
    insert into public.studio_auth_attempts (ip_hash) values (v_ip_hash);
    raise exception '비밀번호 또는 인증코드가 일치하지 않습니다. (남은 시도: %회)', greatest(0, 4 - v_fails);
  end if;

  if v_matched_step <= v_last_step then
    raise exception '이미 사용된 인증코드입니다. 다음 6자리 숫자로 바뀐 뒤 다시 입력해 주세요.';
  end if;

  -- 1·2단계 모두 통과! 실패 기록 초기화 + 256비트 세션 토큰 발급 (30일 슬라이딩 유지)
  delete from public.studio_auth_attempts where ip_hash = v_ip_hash;

  update public.guestbook_settings
  set last_totp_step = v_matched_step
  where id = 1;

  v_token := encode(gen_random_bytes(32), 'hex');
  v_token_hash := encode(digest(v_token, 'sha256'), 'hex');
  v_exp := now() + interval '30 days';

  insert into public.studio_sessions (token_hash, expires_at)
  values (v_token_hash, v_exp);

  return jsonb_build_object(
    'token', v_token,
    'expires_at', v_exp
  );
end;
$$;

-- 11) 서버 세션 즉시 폐기 (로그아웃)
create or replace function public.studio_logout(p_token text)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if p_token is null or trim(p_token) = '' then
    return true;
  end if;
  delete from public.studio_sessions
  where token_hash = encode(digest(trim(p_token), 'sha256'), 'hex');
  return true;
end;
$$;

-- 12) 주인장 전용 방명록 RPC (세션 토큰 검증)
create or replace function public.guestbook_owner_post(
  p_token text,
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
  v_nick text;
  v_msg text;
  v_col text;
  v_row public.guestbook;
begin
  if not public.studio_valid_session(p_token) then
    raise exception '주인장 인증이 필요합니다.';
  end if;

  v_nick := coalesce(nullif(trim(p_nickname), ''), '락락');
  v_msg := trim(coalesce(p_message, ''));
  v_col := case when p_color in ('cream', 'peach', 'sage', 'lavender') then p_color else 'cream' end;

  if char_length(v_nick) > 20 then raise exception '닉네임은 20자 이내로 입력해 주세요.'; end if;
  if char_length(v_msg) < 1 or char_length(v_msg) > 240 then raise exception '메모는 1~240자 사이로 입력해 주세요.'; end if;

  insert into public.guestbook (nickname, message, color, is_owner)
  values (v_nick, v_msg, v_col, true)
  returning * into v_row;

  return v_row;
end;
$$;

create or replace function public.guestbook_owner_update(
  p_token text,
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
  v_msg text;
  v_row public.guestbook;
begin
  if not public.studio_valid_session(p_token) then
    raise exception '주인장 인증이 필요합니다.';
  end if;

  v_msg := trim(coalesce(p_message, ''));
  if char_length(v_msg) < 1 or char_length(v_msg) > 240 then
    raise exception '메모는 1~240자 사이로 입력해 주세요.';
  end if;

  update public.guestbook
  set message = v_msg,
      color = case when p_color in ('cream', 'peach', 'sage', 'lavender') then p_color else color end
  where id = p_id
    and is_owner = true
  returning * into v_row;

  if v_row.id is null then
    raise exception '수정할 주인장 메모를 찾지 못했습니다.';
  end if;

  return v_row;
end;
$$;

create or replace function public.guestbook_owner_reply(
  p_token text,
  p_id uuid,
  p_reply text
)
returns public.guestbook
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_reply text;
  v_row public.guestbook;
begin
  if not public.studio_valid_session(p_token) then
    raise exception '주인장 인증이 필요합니다.';
  end if;

  v_reply := nullif(trim(coalesce(p_reply, '')), '');
  if v_reply is not null and char_length(v_reply) > 240 then
    raise exception '답글은 240자 이내로 입력해 주세요.';
  end if;

  update public.guestbook
  set owner_reply = v_reply,
      replied_at = case when v_reply is null then null else now() end
  where id = p_id
  returning * into v_row;

  return v_row;
end;
$$;

create or replace function public.guestbook_owner_delete(
  p_token text,
  p_id uuid
)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public.studio_valid_session(p_token) then
    raise exception '주인장 인증이 필요합니다.';
  end if;

  delete from public.guestbook where id = p_id;
  return true;
end;
$$;

-- 13) 주인장 전용 책장 배치 저장 RPC (세션 토큰 검증)
create or replace function public.studio_save_shelf(
  p_token text,
  p_slots jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public.studio_valid_session(p_token) then
    raise exception '주인장 인증이 필요합니다.';
  end if;

  if p_slots is null or jsonb_typeof(p_slots) <> 'object' then
    raise exception '잘못된 책장 데이터입니다.';
  end if;

  if length(p_slots::text) > 32000 then
    raise exception '책장 데이터가 너무 큽니다.';
  end if;

  insert into public.studio_shelf (id, slots, updated_at)
  values (1, p_slots, now())
  on conflict (id) do update
  set slots = excluded.slots,
      updated_at = now();

  return p_slots;
end;
$$;

-- 내부 함수는 외부 실행 차단, 공개 RPC만 실행 허용
revoke all on function public.studio_base32_encode(bytea) from anon, authenticated;
revoke all on function public.studio_base32_decode(text) from anon, authenticated;
revoke all on function public.studio_totp_code(text, bigint) from anon, authenticated;
revoke all on function public.studio_valid_session(text) from anon, authenticated;

grant execute on function public.studio_is_owner(text) to anon, authenticated;
grant execute on function public.studio_totp_login(text, text) to anon, authenticated;
grant execute on function public.studio_logout(text) to anon, authenticated;
grant execute on function public.studio_save_shelf(text, jsonb) to anon, authenticated;
grant execute on function public.guestbook_owner_post(text, text, text, text) to anon, authenticated;
grant execute on function public.guestbook_owner_update(text, uuid, text, text) to anon, authenticated;
grant execute on function public.guestbook_owner_reply(text, uuid, text) to anon, authenticated;
grant execute on function public.guestbook_owner_delete(text, uuid) to anon, authenticated;

-- ★ 아래 결과창에 나오는 '구글_인증앱_설정키_복사용' 값을 Google Authenticator에 등록하세요! ★
select
  totp_secret as "구글_인증앱_설정키_복사용",
  trim(regexp_replace(totp_secret, '(.{4})', '\1 ', 'g')) as "읽기용_4자리_구분"
from public.guestbook_settings
where id = 1;
