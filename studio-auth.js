// 락락의 아지트 공용 주인장 인증(서버에 정해 둔 구글 계정) + REST/RPC 헬퍼
(() => {
  'use strict';

  const SUPABASE_URL = 'https://emszoebqmmujselfnaak.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_tskR2q2fsn3GqrUQewEFDQ_E-9kKdJW';
  const BASE_URL = SUPABASE_URL.replace(/\/+$/, '');
  const SESSION_KEY = 'rakrak_owner_session_v2';

  let session = null;
  let ownerVerified = false;
  const listeners = new Set();

  function emit() {
    for (const fn of listeners) {
      try { fn({ isOwner: ownerVerified }); } catch (_) {}
    }
  }

  function saveSession(next) {
    session = next;
    try {
      if (next) sessionStorage.setItem(SESSION_KEY, JSON.stringify(next));
      else sessionStorage.removeItem(SESSION_KEY);
    } catch (_) {}
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch (_) {}
  }

  function loadStoredSession() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.token) {
        if (parsed.expires_at) {
          const exp = Date.parse(parsed.expires_at);
          if (Number.isFinite(exp) && exp <= Date.now()) {
            sessionStorage.removeItem(SESSION_KEY);
            return null;
          }
        }
        return parsed;
      }
    } catch (_) {}
    return null;
  }

  function clearLegacyLocalSession() {
    let legacyToken = null;
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      localStorage.removeItem(SESSION_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.token === 'string' && parsed.token) {
          legacyToken = parsed.token;
        }
      }
    } catch (_) {}
    if (legacyToken) {
      sbFetch('rpc/studio_logout', {
        method: 'POST',
        body: JSON.stringify({ p_token: legacyToken })
      }).catch(() => {});
    }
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

  // 서버가 주인장의 구글 계정임을 확인하고 준 확인 값을 받는다. 주인장 기능을 부를 때마다 함께 보낸다
  function adopt(data) {
    if (!data || !data.token) return;
    saveSession({ token: data.token, expires_at: data.expires_at || '' });
    ownerVerified = true;
    emit();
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
    clearLegacyLocalSession();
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
    adopt,
    logout,
    sbFetch
  };
})();
