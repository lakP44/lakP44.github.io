-- ============================================================================
-- 락락의 아지트 · 2단계 인증(1단계 주인장 비밀번호 + 2단계 이메일 인증코드) SQL
-- 사용 방법:
--   1. 아래 16번째 줄의 '여기에_주인장_비밀번호_입력'만 원하는 주인장 비밀번호로 변경
--      (공개 GitHub 저장소에는 이 파일에 실제 비밀번호를 저장하지 마세요!)
--   2. Supabase 대시보드 → SQL Editor → '+' 새 탭 → 붙여넣기 → Run
--   ※ 기존에 등록해 둔 주인장 이메일(owner_email)은 그대로 유지됩니다.
-- ============================================================================

create extension if not exists pgcrypto;

-- 1) 주인장 비밀번호를 bcrypt 해시로 안전하게 저장 (기존 owner_email 유지)
update public.guestbook_settings
set passcode_hash = crypt('여기에_주인장_비밀번호_입력', gen_salt('bf'))
where id = 1;

-- 2) 비밀번호 무작위 대입(브루트포스) 차단용 실패 기록 테이블 (외부 완전 차단)
create table if not exists public.studio_auth_attempts (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  created_at timestamptz not null default now()
);

create index if not exists studio_auth_attempts_ip_idx
  on public.studio_auth_attempts (ip_hash, created_at desc);

alter table public.studio_auth_attempts enable row level security;
revoke all on table public.studio_auth_attempts from anon, authenticated;

-- 3) 1단계 비밀번호 검증 RPC (15분 내 5회 실패 시 IP 해시 잠금 → 통과 시 2단계 이메일 발송 정보 반환)
create or replace function public.studio_start_2fa(p_passcode text)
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
  v_email text;
  v_local text;
  v_domain text;
  v_masked text;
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
  v_ip_hash := encode(digest(trim(v_ip) || ':studio-2fa', 'sha256'), 'hex');

  delete from public.studio_auth_attempts
  where created_at < now() - interval '1 day';

  select count(*) into v_fails
  from public.studio_auth_attempts
  where ip_hash = v_ip_hash
    and created_at > now() - interval '15 minutes';

  if v_fails >= 5 then
    raise exception '비밀번호를 여러 번 틀려 15분간 잠겼습니다. 잠시 후 다시 시도해 주세요.';
  end if;

  select passcode_hash, owner_email
    into v_hash, v_email
  from public.guestbook_settings
  where id = 1;

  if v_hash is null or v_hash = '' or v_hash = 'email-otp-only' then
    raise exception '주인장 비밀번호가 아직 설정되지 않았습니다.';
  end if;

  if v_email is null or trim(v_email) = '' or v_email = '여기에_주인장_이메일_입력' then
    raise exception '주인장 이메일이 설정되지 않았습니다.';
  end if;

  if coalesce(p_passcode, '') = '' or crypt(p_passcode, v_hash) <> v_hash then
    insert into public.studio_auth_attempts (ip_hash) values (v_ip_hash);
    raise exception '비밀번호가 일치하지 않습니다. (남은 시도: %회)', greatest(0, 4 - v_fails);
  end if;

  -- 1단계 통과! 해당 IP 실패 기록 초기화
  delete from public.studio_auth_attempts where ip_hash = v_ip_hash;

  v_local := split_part(trim(v_email), '@', 1);
  v_domain := split_part(trim(v_email), '@', 2);
  v_masked := left(v_local, 2) || repeat('*', greatest(2, length(v_local) - 2)) || '@' || v_domain;

  return jsonb_build_object(
    'email', lower(trim(v_email)),
    'masked', v_masked
  );
end;
$$;

grant execute on function public.studio_start_2fa(text) to anon, authenticated;
