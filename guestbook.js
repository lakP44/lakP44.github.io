// 락락의 아지트 벽면 방명록 (Supabase REST/RPC + 미연결 시 로컬 미리보기 지원)
(() => {
  'use strict';

  // ── Supabase 설정 ─────────────────────────────────────────────────────
  // 1. supabase-guestbook.sql을 Supabase SQL Editor에서 실행하세요.
  // 2. Project Settings → API 에서 Project URL과 anon public key를 아래에 붙여넣으세요.
  const SUPABASE_URL = 'https://emszoebqmmujselfnaak.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_tskR2q2fsn3GqrUQewEFDQ_E-9kKdJW';

  const OWNER_DEFAULT_NAME = '락락';
  const DEMO_PASSCODE = 'rakrak';
  const COOLDOWN_MS = 12000;
  const STORAGE_DEMO_KEY = 'rakrak_guestbook_demo_v1';
  const STORAGE_LAST_POST_KEY = 'rakrak_guestbook_last_post';
  const STORAGE_OWNER_KEY = 'rakrak_guestbook_owner_pass';

  const isLive = Boolean(SUPABASE_URL.trim() && SUPABASE_ANON_KEY.trim());
  const BASE_URL = SUPABASE_URL.replace(/\/+$/, '');

  const modal = document.getElementById('guestbookModal');
  const closeBtn = document.getElementById('gbCloseBtn');
  const ownerBtn = document.getElementById('gbOwnerBtn');
  const ownerPanel = document.getElementById('gbOwnerPanel');
  const ownerLoginEl = document.getElementById('gbOwnerLogin');
  const ownerActiveEl = document.getElementById('gbOwnerActive');
  const ownerMsgEl = document.getElementById('gbOwnerMsg');
  const passcodeInput = document.getElementById('gbPasscode');
  const unlockBtn = document.getElementById('gbUnlockBtn');
  const logoutBtn = document.getElementById('gbLogoutBtn');
  const demoNotice = document.getElementById('gbDemoNotice');
  const totalEl = document.getElementById('gbTotal');
  const listEl = document.getElementById('gbList');
  const form = document.getElementById('gbForm');
  const nickInput = document.getElementById('gbNickname');
  const ownerTagEl = document.getElementById('gbFormOwnerTag');
  const hpInput = document.getElementById('gbWebsite');
  const msgInput = document.getElementById('gbMessage');
  const counterEl = document.getElementById('gbCounter');
  const statusEl = document.getElementById('gbStatus');
  const submitBtn = document.getElementById('gbSubmitBtn');
  const footerLink = document.getElementById('footerGuestbookLink');
  const swatches = [...document.querySelectorAll('.gb-swatch')];

  if (!modal || !form || !listEl) return;

  let notes = [];
  let selectedColor = 'cream';
  let ownerPasscode = sessionStorage.getItem(STORAGE_OWNER_KEY) || '';
  let isOwnerMode = false;
  let isLoading = false;
  let activeReplyId = null;

  const SEED_NOTES = [
    {
      id: 'seed-1',
      nickname: '락락',
      message: '아지트에 놀러 와 주셔서 반갑습니다! 가볍게 인사나 떠오르는 생각 편하게 남겨 주세요 :)',
      color: 'cream',
      is_owner: true,
      owner_reply: null,
      replied_at: null,
      created_at: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString()
    },
    {
      id: 'seed-2',
      nickname: '지나가던 수달',
      message: '인스타 링크 타고 놀러 왔어요! 밤에 스탠드 켜지는 디테일이 너무 예뻐요.',
      color: 'sage',
      is_owner: false,
      owner_reply: '스탠드 디테일 알아봐 주셔서 감사해요! 자주 들러 주세요 ✨',
      replied_at: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
      created_at: new Date(Date.now() - 1000 * 60 * 60 * 7).toISOString()
    },
    {
      id: 'seed-3',
      nickname: '민트',
      message: '아지트 분위기 진짜 아늑하네요. 다음 작업물도 기대할게요!',
      color: 'peach',
      is_owner: false,
      owner_reply: null,
      replied_at: null,
      created_at: new Date(Date.now() - 1000 * 60 * 42).toISOString()
    }
  ];

  /* ── Supabase REST / RPC 헬퍼 ───────────────────────────────────────── */
  async function sbFetch(path, options = {}) {
    const headers = {
      apikey: SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };
    // 기존 JWT anon 키(eyJ...)는 Authorization 헤더를 함께 전달하고,
    // 최신 sb_publishable_ 키는 apikey 헤더만 전달해 PostgREST JWT 파싱 오류를 방지한다.
    if (SUPABASE_ANON_KEY.startsWith('eyJ')) {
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

  /* ── 데모 모드 로컬 저장소 헬퍼 ─────────────────────────────────────── */
  function readDemoNotes() {
    try {
      const raw = localStorage.getItem(STORAGE_DEMO_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {}
    return SEED_NOTES.map(n => ({ ...n }));
  }

  function writeDemoNotes(items) {
    try {
      localStorage.setItem(STORAGE_DEMO_KEY, JSON.stringify(items));
    } catch (_) {}
  }

  /* ── 데이터 로드 / 작성 / 주인장 액션 ────────────────────────────────── */
  async function loadNotes(silent = false) {
    if (!silent) {
      isLoading = true;
      renderList();
    }
    try {
      if (isLive) {
        const data = await sbFetch('guestbook?select=*&order=created_at.desc&limit=100');
        notes = Array.isArray(data) ? data : [];
      } else {
        notes = readDemoNotes();
      }
      updateCounts();
    } catch (err) {
      console.error('Guestbook load failed:', err);
      if (!silent) {
        listEl.innerHTML = '';
        const box = document.createElement('div');
        box.className = 'gb-empty';
        box.textContent = '방명록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.';
        listEl.append(box);
      }
      isLoading = false;
      return;
    }
    isLoading = false;
    renderList();
  }

  async function verifyOwner(code) {
    const trimmed = code.trim();
    if (!trimmed) return false;
    if (!isLive) return trimmed === DEMO_PASSCODE;
    const ok = await sbFetch('rpc/guestbook_verify_owner', {
      method: 'POST',
      body: JSON.stringify({ p_passcode: trimmed })
    });
    return Boolean(ok);
  }

  async function createNote(nickname, message, color) {
    if (isLive) {
      if (isOwnerMode && ownerPasscode) {
        const created = await sbFetch('rpc/guestbook_owner_post', {
          method: 'POST',
          body: JSON.stringify({
            p_passcode: ownerPasscode,
            p_nickname: nickname,
            p_message: message,
            p_color: color
          })
        });
        return created;
      }
      const created = await sbFetch('guestbook', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify({
          nickname,
          message,
          color,
          is_owner: false
        })
      });
      return Array.isArray(created) ? created[0] : created;
    }

    const entry = {
      id: `demo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      nickname,
      message,
      color,
      is_owner: isOwnerMode,
      owner_reply: null,
      replied_at: null,
      created_at: new Date().toISOString()
    };
    const next = [entry, ...readDemoNotes()];
    writeDemoNotes(next);
    return entry;
  }

  async function saveOwnerReply(id, replyText) {
    const trimmed = replyText.trim();
    if (isLive) {
      const updated = await sbFetch('rpc/guestbook_owner_reply', {
        method: 'POST',
        body: JSON.stringify({
          p_passcode: ownerPasscode,
          p_id: id,
          p_reply: trimmed || null
        })
      });
      return updated;
    }
    const items = readDemoNotes().map(n => n.id === id ? {
      ...n,
      owner_reply: trimmed || null,
      replied_at: trimmed ? new Date().toISOString() : null
    } : n);
    writeDemoNotes(items);
    return items.find(n => n.id === id);
  }

  async function deleteOwnerNote(id) {
    if (isLive) {
      await sbFetch('rpc/guestbook_owner_delete', {
        method: 'POST',
        body: JSON.stringify({
          p_passcode: ownerPasscode,
          p_id: id
        })
      });
      return true;
    }
    const items = readDemoNotes().filter(n => n.id !== id);
    writeDemoNotes(items);
    return true;
  }

  /* ── 날짜 포맷 & UI 렌더링 ──────────────────────────────────────────── */
  function formatDate(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const diffSec = Math.floor((Date.now() - d.getTime()) / 1000);
    if (diffSec < 60) return '방금 전';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}분 전`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}시간 전`;
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}.${mm}.${dd}`;
  }

  function updateCounts() {
    if (totalEl) totalEl.textContent = String(notes.length);
    if (typeof window.setGuestbookCount === 'function') {
      window.setGuestbookCount(notes.length);
    }
  }

  function setStatus(text, isError = false) {
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.classList.toggle('is-error', isError);
  }

  function setOwnerUi(active) {
    isOwnerMode = active;
    if (ownerBtn) ownerBtn.setAttribute('aria-pressed', String(active));
    if (ownerLoginEl) ownerLoginEl.hidden = active;
    if (ownerActiveEl) ownerActiveEl.hidden = !active;
    if (ownerTagEl) ownerTagEl.hidden = !active;
    if (active && nickInput && !nickInput.value.trim()) {
      nickInput.value = OWNER_DEFAULT_NAME;
    }
    renderList();
  }

  function renderList() {
    listEl.innerHTML = '';

    if (isLoading) {
      for (let i = 0; i < 3; i++) {
        const sk = document.createElement('div');
        sk.className = 'gb-skeleton';
        listEl.append(sk);
      }
      return;
    }

    if (!notes.length) {
      const empty = document.createElement('div');
      empty.className = 'gb-empty';
      empty.textContent = '아직 첫 번째 메모가 비어 있어요. 아지트에 첫 인사를 남겨 주세요!';
      listEl.append(empty);
      return;
    }

    for (const item of notes) {
      const card = document.createElement('article');
      const tone = ['cream', 'peach', 'sage', 'lavender'].includes(item.color) ? item.color : 'cream';
      card.className = `gb-card gb-card--${tone}`;
      if (item.is_owner) card.classList.add('is-owner-card');

      const pin = document.createElement('span');
      pin.className = 'gb-pin';
      pin.setAttribute('aria-hidden', 'true');
      card.append(pin);

      const head = document.createElement('div');
      head.className = 'gb-card-head';

      const author = document.createElement('div');
      author.className = 'gb-author';

      const nameNode = document.createElement('strong');
      nameNode.className = 'gb-name';
      nameNode.textContent = item.nickname || '익명';
      author.append(nameNode);

      if (item.is_owner) {
        const badge = document.createElement('span');
        badge.className = 'gb-owner-badge';
        badge.textContent = '✦ 주인장';
        author.append(badge);
      }

      const timeNode = document.createElement('time');
      timeNode.className = 'gb-time';
      timeNode.dateTime = item.created_at || '';
      timeNode.textContent = formatDate(item.created_at);

      head.append(author, timeNode);
      card.append(head);

      const msg = document.createElement('p');
      msg.className = 'gb-msg';
      msg.textContent = item.message || '';
      card.append(msg);

      if (item.owner_reply) {
        const replyBox = document.createElement('div');
        replyBox.className = 'gb-reply-box';

        const replyHead = document.createElement('div');
        replyHead.className = 'gb-reply-head';
        replyHead.innerHTML = '<span class="gb-owner-badge">✦ 락락의 답글</span>';
        if (item.replied_at) {
          const rt = document.createElement('span');
          rt.className = 'gb-reply-time';
          rt.textContent = formatDate(item.replied_at);
          replyHead.append(rt);
        }

        const replyBody = document.createElement('p');
        replyBody.className = 'gb-reply-text';
        replyBody.textContent = item.owner_reply;

        replyBox.append(replyHead, replyBody);
        card.append(replyBox);
      }

      if (isOwnerMode) {
        const actions = document.createElement('div');
        actions.className = 'gb-card-actions';

        if (!item.is_owner) {
          const replyBtn = document.createElement('button');
          replyBtn.type = 'button';
          replyBtn.className = 'gb-mini-btn';
          replyBtn.textContent = item.owner_reply ? '답글 수정' : '답글 달기';
          replyBtn.addEventListener('click', () => {
            activeReplyId = activeReplyId === item.id ? null : item.id;
            renderList();
          });
          actions.append(replyBtn);
        }

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'gb-mini-btn gb-mini-btn--danger';
        delBtn.textContent = '삭제';
        delBtn.addEventListener('click', async () => {
          if (!confirm('이 방명록 메모를 삭제할까요?')) return;
          delBtn.disabled = true;
          try {
            await deleteOwnerNote(item.id);
            notes = notes.filter(n => n.id !== item.id);
            updateCounts();
            renderList();
          } catch (err) {
            alert(`삭제 실패: ${err.message}`);
            delBtn.disabled = false;
          }
        });
        actions.append(delBtn);
        card.append(actions);

        if (activeReplyId === item.id) {
          const rForm = document.createElement('form');
          rForm.className = 'gb-reply-form';

          const rInput = document.createElement('textarea');
          rInput.className = 'gb-reply-input';
          rInput.rows = 2;
          rInput.maxLength = 240;
          rInput.placeholder = '주인장 답글을 입력하세요 (비우고 저장하면 답글 삭제)';
          rInput.value = item.owner_reply || '';

          const rFoot = document.createElement('div');
          rFoot.className = 'gb-reply-foot';

          const cancelBtn = document.createElement('button');
          cancelBtn.type = 'button';
          cancelBtn.className = 'gb-mini-btn';
          cancelBtn.textContent = '취소';
          cancelBtn.addEventListener('click', () => {
            activeReplyId = null;
            renderList();
          });

          const saveBtn = document.createElement('button');
          saveBtn.type = 'submit';
          saveBtn.className = 'gb-btn-secondary';
          saveBtn.textContent = '답글 저장';

          rFoot.append(cancelBtn, saveBtn);
          rForm.append(rInput, rFoot);

          rForm.addEventListener('submit', async e => {
            e.preventDefault();
            saveBtn.disabled = true;
            try {
              const updated = await saveOwnerReply(item.id, rInput.value);
              if (updated) {
                notes = notes.map(n => n.id === item.id ? updated : n);
              }
              activeReplyId = null;
              renderList();
            } catch (err) {
              alert(`답글 저장 실패: ${err.message}`);
              saveBtn.disabled = false;
            }
          });

          card.append(rForm);
          requestAnimationFrame(() => rInput.focus());
        }
      }

      listEl.append(card);
    }
  }

  /* ── 모달 열기 / 닫기 ──────────────────────────────────────────────── */
  let lastFocus = null;

  function openGuestbook() {
    lastFocus = document.activeElement;
    if (demoNotice) demoNotice.hidden = isLive;
    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('gb-open');
    requestAnimationFrame(() => modal.classList.add('is-open'));
    loadNotes(false);
    setTimeout(() => {
      if (closeBtn) closeBtn.focus();
    }, 60);
  }

  function closeGuestbook() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('gb-open');
    if (location.hash === '#guestbook') {
      history.replaceState(null, '', location.pathname + location.search);
    }
    setTimeout(() => {
      if (!modal.classList.contains('is-open')) modal.hidden = true;
    }, 240);
    if (lastFocus && typeof lastFocus.focus === 'function') {
      lastFocus.focus();
    }
  }

  window.openGuestbook = openGuestbook;

  /* ── 이벤트 바인딩 ─────────────────────────────────────────────────── */
  if (closeBtn) closeBtn.addEventListener('click', closeGuestbook);
  modal.addEventListener('click', e => {
    if (e.target === modal) closeGuestbook();
  });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && !modal.hidden) closeGuestbook();
  });

  if (footerLink) {
    footerLink.addEventListener('click', e => {
      e.preventDefault();
      openGuestbook();
    });
  }

  for (const sw of swatches) {
    sw.addEventListener('click', () => {
      selectedColor = sw.dataset.color || 'cream';
      for (const other of swatches) {
        const active = other === sw;
        other.classList.toggle('is-selected', active);
        other.setAttribute('aria-checked', String(active));
      }
    });
  }

  if (msgInput && counterEl) {
    msgInput.addEventListener('input', () => {
      counterEl.textContent = `${msgInput.value.length} / 240`;
    });
  }

  if (ownerBtn && ownerPanel) {
    ownerBtn.addEventListener('click', () => {
      ownerPanel.hidden = !ownerPanel.hidden;
      if (ownerMsgEl) ownerMsgEl.hidden = true;
      if (!ownerPanel.hidden && !isOwnerMode && passcodeInput) {
        passcodeInput.focus();
      }
    });
  }

  async function handleUnlock() {
    if (!passcodeInput) return;
    const code = passcodeInput.value.trim();
    if (!code) return;
    if (unlockBtn) unlockBtn.disabled = true;
    if (ownerMsgEl) ownerMsgEl.hidden = true;
    try {
      const ok = await verifyOwner(code);
      if (ok) {
        ownerPasscode = code;
        sessionStorage.setItem(STORAGE_OWNER_KEY, code);
        passcodeInput.value = '';
        setOwnerUi(true);
      } else if (ownerMsgEl) {
        ownerMsgEl.textContent = isLive
          ? '비밀번호가 일치하지 않습니다.'
          : `미리보기 모드 비밀번호는 "${DEMO_PASSCODE}" 입니다.`;
        ownerMsgEl.hidden = false;
      }
    } catch (err) {
      if (ownerMsgEl) {
        ownerMsgEl.textContent = `인증 오류: ${err.message}`;
        ownerMsgEl.hidden = false;
      }
    } finally {
      if (unlockBtn) unlockBtn.disabled = false;
    }
  }

  if (unlockBtn) unlockBtn.addEventListener('click', handleUnlock);
  if (passcodeInput) {
    passcodeInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleUnlock();
      }
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      ownerPasscode = '';
      sessionStorage.removeItem(STORAGE_OWNER_KEY);
      activeReplyId = null;
      setOwnerUi(false);
    });
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    setStatus('');

    if (hpInput && hpInput.value.trim()) return; // 봇 스팸 무시

    const nickname = nickInput.value.trim();
    const message = msgInput.value.trim();
    if (!nickname) {
      setStatus('닉네임을 입력해 주세요.', true);
      nickInput.focus();
      return;
    }
    if (!message) {
      setStatus('메모 내용을 입력해 주세요.', true);
      msgInput.focus();
      return;
    }

    if (!isOwnerMode) {
      const last = Number(localStorage.getItem(STORAGE_LAST_POST_KEY) || '0');
      const remain = Math.ceil((COOLDOWN_MS - (Date.now() - last)) / 1000);
      if (remain > 0) {
        setStatus(`잠시만요! ${remain}초 후에 다시 남길 수 있어요.`, true);
        return;
      }
    }

    submitBtn.disabled = true;
    const prevLabel = submitBtn.textContent;
    submitBtn.textContent = '붙이는 중...';

    try {
      const created = await createNote(nickname, message, selectedColor);
      if (created) {
        notes = [created, ...notes];
      } else {
        await loadNotes(true);
      }
      if (!isOwnerMode) {
        localStorage.setItem(STORAGE_LAST_POST_KEY, String(Date.now()));
      }
      msgInput.value = '';
      if (counterEl) counterEl.textContent = '0 / 240';
      setStatus('벽면에 메모를 붙였습니다!');
      updateCounts();
      renderList();
      setTimeout(() => setStatus(''), 2600);
    } catch (err) {
      setStatus(`등록 실패: ${err.message}`, true);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = prevLabel;
    }
  });

  // 초기 로드: 세션 주인장 복원 + 벽면 코르크보드 배지 숫자 갱신
  (async () => {
    if (ownerPasscode) {
      try {
        const ok = await verifyOwner(ownerPasscode);
        if (ok) setOwnerUi(true);
        else {
          ownerPasscode = '';
          sessionStorage.removeItem(STORAGE_OWNER_KEY);
        }
      } catch (_) {}
    }
    await loadNotes(true);
    if (location.hash === '#guestbook') openGuestbook();
  })();
})();
