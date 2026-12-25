// 락락의 아지트 공용 주인장 인증(주인장의 구글 계정, 또는 비밀번호 + 인증앱 6자리 TOTP) + REST/RPC 헬퍼
(() => {
  'use strict';

  const SUPABASE_URL = 'https://emszoebqmmujselfnaak.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_tskR2q2fsn3GqrUQewEFDQ_E-9kKdJW';
  const BASE_URL = SUPABASE_URL.replace(/\/+$/, '');
  const SESSION_KEY = 'rakrak_owner_session_v2';

  let session = null;
  let ownerVerified = false;
  const listeners = new Set();

  // by: 방금 구글로 주인장이 되었으면 'google'
  function emit(by) {
    for (const fn of listeners) {
      try { fn({ isOwner: ownerVerified, by }); } catch (_) {}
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
      if (parsed && parsed.token) return parsed;
    } catch (_) {}
    return null;
  }

  async function sbFetch(path, options = {}, useOwnerAuth = false) {
    const headers = {
      apikey: SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };
    if (SUPABASE_ANON_KEY.startsWith('eyJ')) {
      headers.Authorization = `Bearer ${SUPABASE_ANON_KEY}`;
    }

    let body = options.body;
    if (useOwnerAuth) {
      if (!session || !session.token) {
        throw new Error('주인장 로그인이 필요합니다.');
      }
      let payload = {};
      if (typeof body === 'string' && body.trim()) {
        try { payload = JSON.parse(body); } catch (_) { payload = {}; }
      }
      payload.p_token = session.token;
      body = JSON.stringify(payload);
    }

    const res = await fetch(`${BASE_URL}/rest/v1/${path}`, { ...options, headers, body });
    if (!res.ok) {
      let detail = `HTTP ${res.status}`;
      try {
        const err = await res.json();
        detail = err.message || err.hint || err.error || detail;
      } catch (_) {}
      if (useOwnerAuth && detail.includes('주인장 인증이 필요합니다')) {
        saveSession(null);
        ownerVerified = false;
        emit();
      }
      throw new Error(detail);
    }
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  }

  async function checkOwnerOnServer() {
    if (!session || !session.token) {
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

  async function loginWithTotp(passcode, totp) {
    const cleanPass = String(passcode || '');
    const cleanTotp = String(totp || '').replace(/[^0-9]/g, '');
    if (!cleanPass.trim()) {
      throw new Error('1단계 주인장 비밀번호를 입력해 주세요.');
    }
    if (cleanTotp.length !== 6) {
      throw new Error('인증앱의 6자리 숫자를 입력해 주세요.');
    }
    const data = await sbFetch('rpc/studio_totp_login', {
      method: 'POST',
      body: JSON.stringify({ p_passcode: cleanPass, p_totp: cleanTotp })
    });
    if (!data || !data.token) {
      throw new Error('인증에 실패했습니다. 다시 확인해 주세요.');
    }
    saveSession({ token: data.token, expires_at: data.expires_at || '' });
    ownerVerified = true;
    emit();
    return true;
  }

  // 서버가 주인장의 구글 계정임을 확인하고 준 확인 값을 받는다. 비밀번호로 들어왔을 때와 똑같이 쓴다
  function adopt(data) {
    if (!data || !data.token) return;
    saveSession({ token: data.token, expires_at: data.expires_at || '' });
    ownerVerified = true;
    emit('google');
  }

  // 지금 로그인한 구글 계정을 주인장으로 연결한다. send 는 구글 로그인을 붙여 서버에 보내는 함수다
  function linkGoogle(send) {
    if (!session || !session.token) return Promise.reject(new Error('주인장 로그인이 필요합니다.'));
    return send({ p_token: session.token });
  }

  async function logout() {
    const oldToken = session && session.token;
    saveSession(null);
    ownerVerified = false;
    emit();
    if (oldToken) {
      try {
        await sbFetch('rpc/studio_logout', {
          method: 'POST',
          body: JSON.stringify({ p_token: oldToken })
        });
      } catch (_) {}
    }
  }

  const readyPromise = (async () => {
    session = loadStoredSession();
    if (session && session.token) {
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
    ready: () => readyPromise,
    onChange(fn) {
      listeners.add(fn);
      fn({ isOwner: ownerVerified });
      return () => listeners.delete(fn);
    },
    loginWithTotp,
    adopt,
    linkGoogle,
    logout,
    sbFetch
  };
})();
