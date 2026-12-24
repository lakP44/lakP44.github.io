// 락락의 아지트 공용 Supabase Auth(이메일 인증코드 OTP & 매직링크) + REST/RPC 헬퍼
(() => {
  'use strict';

  const SUPABASE_URL = 'https://emszoebqmmujselfnaak.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_tskR2q2fsn3GqrUQewEFDQ_E-9kKdJW';
  const BASE_URL = SUPABASE_URL.replace(/\/+$/, '');
  const SESSION_KEY = 'rakrak_owner_auth_session_v1';

  let session = null;
  let ownerVerified = false;
  let pendingEmail = '';
  const listeners = new Set();

  function emit() {
    for (const fn of listeners) {
      try { fn({ isOwner: ownerVerified, email: session && session.email ? session.email : '' }); } catch (_) {}
    }
  }

  function saveSession(next) {
    session = next;
    try {
      if (next) localStorage.setItem(SESSION_KEY, JSON.stringify(next));
      else localStorage.removeItem(SESSION_KEY);
    } catch (_) {}
  }

  function loadStoredSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.access_token) return parsed;
    } catch (_) {}
    return null;
  }

  async function authFetch(path, body) {
    const res = await fetch(`${BASE_URL}/auth/v1/${path}`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });
    const text = await res.text();
    let json = null;
    try { json = text ? JSON.parse(text) : null; } catch (_) {}
    if (!res.ok) {
      const msg = (json && (json.msg || json.error_description || json.message || json.error)) || `HTTP ${res.status}`;
      throw new Error(msg);
    }
    return json;
  }

  async function refreshIfNeeded() {
    if (!session || !session.access_token) return null;
    const now = Math.floor(Date.now() / 1000);
    if (!session.expires_at || session.expires_at - now > 90) {
      return session.access_token;
    }
    if (!session.refresh_token) return session.access_token;
    try {
      const refreshed = await authFetch('token?grant_type=refresh_token', {
        refresh_token: session.refresh_token
      });
      if (refreshed && refreshed.access_token) {
        saveSession({
          access_token: refreshed.access_token,
          refresh_token: refreshed.refresh_token || session.refresh_token,
          expires_at: refreshed.expires_at || (now + (refreshed.expires_in || 3600)),
          email: (refreshed.user && refreshed.user.email) || session.email || ''
        });
        return session.access_token;
      }
    } catch (_) {
      saveSession(null);
      ownerVerified = false;
      emit();
    }
    return null;
  }

  async function sbFetch(path, options = {}, useOwnerAuth = false) {
    const headers = {
      apikey: SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };
    if (useOwnerAuth) {
      const token = await refreshIfNeeded();
      if (!token) throw new Error('주인장 로그인이 필요합니다.');
      headers.Authorization = `Bearer ${token}`;
    } else if (SUPABASE_ANON_KEY.startsWith('eyJ')) {
      headers.Authorization = `Bearer ${SUPABASE_ANON_KEY}`;
    }

    const res = await fetch(`${BASE_URL}/rest/v1/${path}`, { ...options, headers });
    if (!res.ok) {
      let detail = `HTTP ${res.status}`;
      try {
        const err = await res.json();
        detail = err.message || err.hint || err.error || detail;
      } catch (_) {}
      throw new Error(detail);
    }
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  }

  async function checkOwnerOnServer() {
    if (!session || !session.access_token) {
      ownerVerified = false;
      emit();
      return false;
    }
    try {
      const ok = await sbFetch('rpc/studio_is_owner', { method: 'POST', body: '{}' }, true);
      ownerVerified = Boolean(ok);
      if (!ownerVerified) {
        saveSession(null);
      }
    } catch (_) {
      ownerVerified = false;
    }
    emit();
    return ownerVerified;
  }

  async function requestOtp(email) {
    const clean = String(email || '').trim().toLowerCase();
    if (!clean || !clean.includes('@')) {
      throw new Error('올바른 이메일 주소를 입력해 주세요.');
    }
    const redirectTo = `${location.origin}${location.pathname}`;
    await authFetch('otp', {
      email: clean,
      create_user: true,
      email_redirect_to: redirectTo
    });
    return true;
  }

  async function verifyOtp(email, token) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanToken = String(token || '').trim().replace(/\s+/g, '');
    if (!cleanEmail || !cleanToken) {
      throw new Error('이메일과 인증코드를 모두 입력해 주세요.');
    }
    let data = null;
    try {
      data = await authFetch('verify', { email: cleanEmail, token: cleanToken, type: 'email' });
    } catch (_) {
      data = await authFetch('verify', { email: cleanEmail, token: cleanToken, type: 'magiclink' });
    }
    if (!data || !data.access_token) {
      throw new Error('인증에 실패했습니다. 코드를 다시 확인해 주세요.');
    }
    const now = Math.floor(Date.now() / 1000);
    saveSession({
      access_token: data.access_token,
      refresh_token: data.refresh_token || '',
      expires_at: data.expires_at || (now + (data.expires_in || 3600)),
      email: (data.user && data.user.email) || cleanEmail
    });
    const ok = await checkOwnerOnServer();
    if (!ok) {
      saveSession(null);
      emit();
      throw new Error('등록된 주인장 이메일이 아닙니다.');
    }
    return true;
  }

  async function startTwoFactor(passcode) {
    const cleanPass = String(passcode || '');
    if (!cleanPass.trim()) {
      throw new Error('주인장 비밀번호를 입력해 주세요.');
    }
    const res = await sbFetch('rpc/studio_start_2fa', {
      method: 'POST',
      body: JSON.stringify({ p_passcode: cleanPass })
    });
    if (!res || !res.email) {
      throw new Error('1단계 인증 정보를 확인하지 못했습니다.');
    }
    pendingEmail = String(res.email).trim().toLowerCase();
    await requestOtp(pendingEmail);
    return { masked: res.masked || pendingEmail };
  }

  async function verifyPendingOtp(token) {
    if (!pendingEmail) {
      throw new Error('먼저 1단계 주인장 비밀번호를 확인해 주세요.');
    }
    const ok = await verifyOtp(pendingEmail, token);
    if (ok) pendingEmail = '';
    return ok;
  }

  function logout() {
    saveSession(null);
    ownerVerified = false;
    pendingEmail = '';
    emit();
  }

  // URL 해시로 돌아온 매직링크 세션 자동 처리
  function consumeHashSession() {
    if (!location.hash || !location.hash.includes('access_token=')) return false;
    const params = new URLSearchParams(location.hash.replace(/^#/, ''));
    const accessToken = params.get('access_token');
    if (!accessToken) return false;
    const now = Math.floor(Date.now() / 1000);
    const expiresIn = Number(params.get('expires_in') || '3600');
    let email = '';
    try {
      const b64 = accessToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      email = JSON.parse(atob(b64)).email || '';
    } catch (_) {}
    saveSession({
      access_token: accessToken,
      refresh_token: params.get('refresh_token') || '',
      expires_at: now + expiresIn,
      email
    });
    history.replaceState(null, '', location.pathname + location.search);
    return true;
  }

  const readyPromise = (async () => {
    const fromHash = consumeHashSession();
    if (!fromHash) session = loadStoredSession();
    if (session && session.access_token) {
      await checkOwnerOnServer();
    } else {
      emit();
    }
    return ownerVerified;
  })();

  window.studioAuth = {
    BASE_URL,
    SUPABASE_ANON_KEY,
    isLive: Boolean(SUPABASE_URL.trim() && SUPABASE_ANON_KEY.trim()),
    isOwner: () => ownerVerified,
    getEmail: () => (session && session.email) || '',
    ready: () => readyPromise,
    onChange(fn) {
      listeners.add(fn);
      fn({ isOwner: ownerVerified, email: (session && session.email) || '' });
      return () => listeners.delete(fn);
    },
    startTwoFactor,
    verifyPendingOtp,
    requestOtp,
    verifyOtp,
    logout,
    sbFetch
  };
})();
