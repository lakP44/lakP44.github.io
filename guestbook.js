// 락락의 아지트 벽면 방명록 (Supabase REST/RPC + 선택 비밀번호 수정/삭제 + 주인장 모드)
(() => {
  'use strict';

  // ── Supabase 설정 ─────────────────────────────────────────────────────
  const SUPABASE_URL = 'https://emszoebqmmujselfnaak.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_tskR2q2fsn3GqrUQewEFDQ_E-9kKdJW';

  const OWNER_DEFAULT_NAME = '락락';
  const DEMO_PASSCODE = 'rakrak';
  const COLORS = ['cream', 'peach', 'sage', 'lavender'];
  const COLOR_LABELS = { cream: '크림', peach: '살구', sage: '세이지', lavender: '라벤더' };
  const STORAGE_DEMO_KEY = 'rakrak_guestbook_demo_v2';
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
  const editPassInput = document.getElementById('gbEditPass');
  const ownerTagEl = document.getElementById('gbFormOwnerTag');
  const hpInput = document.getElementById('gbWebsite');
  const msgInput = document.getElementById('gbMessage');
  const counterEl = document.getElementById('gbCounter');
  const statusEl = document.getElementById('gbStatus');
  const submitBtn = document.getElementById('gbSubmitBtn');
  const noPassBox = document.getElementById('gbNoPassConfirm');
  const enterPassBtn = document.getElementById('gbEnterPassBtn');
  const postAnywayBtn = document.getElementById('gbPostAnywayBtn');
  const footerLink = document.getElementById('footerGuestbookLink');
  const swatches = [...form.querySelectorAll('.gb-swatch')];

  if (!modal || !form || !listEl) return;

  let notes = [];
  let selectedColor = 'cream';
  let ownerPasscode = sessionStorage.getItem(STORAGE_OWNER_KEY) || '';
  let isOwnerMode = false;
  let isLoading = false;
  let activeAction = null; // { id, type: 'owner-reply' | 'owner-edit' | 'visitor-edit' | 'visitor-delete' }
  let lastSubmitAt = 0;

  const SEED_NOTES = [
    {
      id: 'seed-1',
      nickname: '락락',
      message: '아지트에 놀러 와 주셔서 반갑습니다! 가볍게 인사나 떠오르는 생각 편하게 남겨 주세요 :)',
      color: 'cream',
      is_owner: true,
      has_passcode: false,
      owner_reply: null,
      replied_at: null,
      updated_at: null,
      created_at: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString()
    },
    {
      id: 'seed-2',
      nickname: '지나가던 수달',
      message: '인스타 링크 타고 놀러 왔어요! 밤에 스탠드 켜지는 디테일이 너무 예뻐요.',
      color: 'sage',
      is_owner: false,
      has_passcode: true,
      _demo_pass: '1234',
      owner_reply: '스탠드 디테일 알아봐 주셔서 감사해요! 자주 들러 주세요 ✨',
      replied_at: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
      updated_at: null,
      created_at: new Date(Date.now() - 1000 * 60 * 60 * 7).toISOString()
    }
  ];

  /* ── Supabase REST / RPC 헬퍼 ───────────────────────────────────────── */
  async function sbFetch(path, options = {}) {
    const headers = {
      apikey: SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };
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

  /* ── 데이터 로드 / 작성 / 수정 / 삭제 ────────────────────────────────── */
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

  async function createNote(nickname, message, color, editPass) {
    const cleanPass = (editPass || '').trim();
    if (isLive) {
      if (isOwnerMode && ownerPasscode) {
        return sbFetch('rpc/guestbook_owner_post', {
          method: 'POST',
          body: JSON.stringify({
            p_passcode: ownerPasscode,
            p_nickname: nickname,
            p_message: message,
            p_color: color
          })
        });
      }
      return sbFetch('rpc/guestbook_visitor_post', {
        method: 'POST',
        body: JSON.stringify({
          p_nickname: nickname,
          p_message: message,
          p_color: color,
          p_passcode: cleanPass || null
        })
      });
    }

    if (!isOwnerMode && /(https?:\/\/|www\.)/i.test(message)) {
      throw new Error('방명록에는 웹사이트 링크를 넣을 수 없어요.');
    }
    const entry = {
      id: `demo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      nickname,
      message,
      color,
      is_owner: isOwnerMode,
      has_passcode: !isOwnerMode && Boolean(cleanPass),
      _demo_pass: !isOwnerMode ? cleanPass : '',
      owner_reply: null,
      replied_at: null,
      updated_at: null,
      created_at: new Date().toISOString()
    };
    writeDemoNotes([entry, ...readDemoNotes()]);
    return entry;
  }

  async function updateOwnerNote(id, message, color) {
    const trimmed = message.trim();
    if (isLive) {
      return sbFetch('rpc/guestbook_owner_update', {
        method: 'POST',
        body: JSON.stringify({
          p_passcode: ownerPasscode,
          p_id: id,
          p_message: trimmed,
          p_color: color
        })
      });
    }
    const items = readDemoNotes().map(n => n.id === id ? {
      ...n,
      message: trimmed,
      color,
      updated_at: new Date().toISOString()
    } : n);
    writeDemoNotes(items);
    return items.find(n => n.id === id);
  }

  async function updateVisitorNote(id, passcode, nickname, message, color) {
    const trimmedNick = (nickname || '').trim();
    const trimmed = message.trim();
    if (isLive) {
      return sbFetch('rpc/guestbook_visitor_update', {
        method: 'POST',
        body: JSON.stringify({
          p_id: id,
          p_passcode: passcode,
          p_nickname: trimmedNick || null,
          p_message: trimmed,
          p_color: color
        })
      });
    }
    const all = readDemoNotes();
    const target = all.find(n => n.id === id);
    if (!target || !target.has_passcode) throw new Error('비밀번호가 설정되지 않은 메모는 수정할 수 없어요.');
    if (target._demo_pass !== passcode.trim()) throw new Error('비밀번호가 일치하지 않습니다.');
    const items = all.map(n => n.id === id ? {
      ...n,
      nickname: trimmedNick || n.nickname,
      message: trimmed,
      color,
      updated_at: new Date().toISOString()
    } : n);
    writeDemoNotes(items);
    return items.find(n => n.id === id);
  }

  async function deleteVisitorNote(id, passcode) {
    if (isLive) {
      await sbFetch('rpc/guestbook_visitor_delete', {
        method: 'POST',
        body: JSON.stringify({
          p_id: id,
          p_passcode: passcode
        })
      });
      return true;
    }
    const all = readDemoNotes();
    const target = all.find(n => n.id === id);
    if (!target || !target.has_passcode) throw new Error('비밀번호가 설정되지 않은 메모는 삭제할 수 없어요.');
    if (target._demo_pass !== passcode.trim()) throw new Error('비밀번호가 일치하지 않습니다.');
    writeDemoNotes(all.filter(n => n.id !== id));
    return true;
  }

  async function saveOwnerReply(id, replyText) {
    const trimmed = replyText.trim();
    if (isLive) {
      return sbFetch('rpc/guestbook_owner_reply', {
        method: 'POST',
        body: JSON.stringify({
          p_passcode: ownerPasscode,
          p_id: id,
          p_reply: trimmed || null
        })
      });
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
    writeDemoNotes(readDemoNotes().filter(n => n.id !== id));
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
    if (editPassInput) {
      editPassInput.hidden = active;
      if (active) editPassInput.value = '';
    }
    if (noPassBox) noPassBox.hidden = true;
    if (active && nickInput && !nickInput.value.trim()) {
      nickInput.value = OWNER_DEFAULT_NAME;
    }
    activeAction = null;
    renderList();
  }

  function toggleAction(id, type) {
    if (activeAction && activeAction.id === id && activeAction.type === type) {
      activeAction = null;
    } else {
      activeAction = { id, type };
    }
    renderList();
  }

  function buildInlineEditForm(item, isOwnerEdit) {
    const eForm = document.createElement('form');
    eForm.className = 'gb-reply-form';
    let editColor = COLORS.includes(item.color) ? item.color : 'cream';

    let nickField = null;
    if (!isOwnerEdit) {
      nickField = document.createElement('input');
      nickField.type = 'text';
      nickField.className = 'gb-inline-nick';
      nickField.maxLength = 20;
      nickField.required = true;
      nickField.placeholder = '닉네임';
      nickField.value = item.nickname || '';
      nickField.setAttribute('aria-label', '수정할 닉네임');
    }

    const eInput = document.createElement('textarea');
    eInput.className = 'gb-reply-input';
    eInput.rows = 3;
    eInput.maxLength = 240;
    eInput.required = true;
    eInput.value = item.message || '';
    eInput.setAttribute('aria-label', '수정할 메모 내용');

    const errNode = document.createElement('p');
    errNode.className = 'gb-inline-err';
    errNode.hidden = true;

    const foot = document.createElement('div');
    foot.className = 'gb-reply-foot';

    const colorGroup = document.createElement('div');
    colorGroup.className = 'gb-inline-colors';
    for (const c of COLORS) {
      const sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'gb-swatch' + (c === editColor ? ' is-selected' : '');
      sw.dataset.color = c;
      sw.setAttribute('aria-label', `${COLOR_LABELS[c]} 메모지`);
      sw.addEventListener('click', () => {
        editColor = c;
        for (const el of colorGroup.children) {
          el.classList.toggle('is-selected', el === sw);
        }
      });
      colorGroup.append(sw);
    }
    foot.append(colorGroup);

    let passField = null;
    if (!isOwnerEdit) {
      passField = document.createElement('input');
      passField.type = 'password';
      passField.className = 'gb-inline-pass';
      passField.placeholder = '작성 시 비밀번호';
      passField.maxLength = 20;
      passField.required = true;
      passField.autocomplete = 'current-password';
      foot.append(passField);
    }

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'gb-mini-btn';
    cancelBtn.textContent = '취소';
    cancelBtn.addEventListener('click', () => {
      activeAction = null;
      renderList();
    });

    const saveBtn = document.createElement('button');
    saveBtn.type = 'submit';
    saveBtn.className = 'gb-btn-secondary';
    saveBtn.textContent = '수정 저장';

    foot.append(cancelBtn, saveBtn);
    if (nickField) eForm.append(nickField);
    eForm.append(eInput, errNode, foot);

    eForm.addEventListener('submit', async e => {
      e.preventDefault();
      errNode.hidden = true;
      const nextNick = nickField ? nickField.value.trim() : '';
      const nextMsg = eInput.value.trim();
      if (!isOwnerEdit && !nextNick) {
        errNode.textContent = '닉네임을 입력해 주세요.';
        errNode.hidden = false;
        nickField.focus();
        return;
      }
      if (!nextMsg) {
        errNode.textContent = '메모 내용을 입력해 주세요.';
        errNode.hidden = false;
        eInput.focus();
        return;
      }
      if (!isOwnerEdit && (!passField || !passField.value.trim())) {
        errNode.textContent = '작성 시 설정한 비밀번호를 입력해 주세요.';
        errNode.hidden = false;
        if (passField) passField.focus();
        return;
      }
      saveBtn.disabled = true;
      try {
        const updated = isOwnerEdit
          ? await updateOwnerNote(item.id, nextMsg, editColor)
          : await updateVisitorNote(item.id, passField.value, nextNick, nextMsg, editColor);
        if (updated) {
          notes = notes.map(n => n.id === item.id ? updated : n);
        }
        activeAction = null;
        renderList();
      } catch (err) {
        errNode.textContent = err.message;
        errNode.hidden = false;
        saveBtn.disabled = false;
      }
    });

    requestAnimationFrame(() => eInput.focus());
    return eForm;
  }

  function buildVisitorDeleteForm(item) {
    const dForm = document.createElement('form');
    dForm.className = 'gb-reply-form';

    const errNode = document.createElement('p');
    errNode.className = 'gb-inline-err';
    errNode.hidden = true;

    const foot = document.createElement('div');
    foot.className = 'gb-reply-foot';

    const passField = document.createElement('input');
    passField.type = 'password';
    passField.className = 'gb-inline-pass';
    passField.placeholder = '작성 시 비밀번호 입력';
    passField.maxLength = 20;
    passField.required = true;
    passField.autocomplete = 'current-password';

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'gb-mini-btn';
    cancelBtn.textContent = '취소';
    cancelBtn.addEventListener('click', () => {
      activeAction = null;
      renderList();
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'submit';
    delBtn.className = 'gb-mini-btn gb-mini-btn--danger';
    delBtn.textContent = '삭제 확인';

    foot.append(passField, cancelBtn, delBtn);
    dForm.append(errNode, foot);

    dForm.addEventListener('submit', async e => {
      e.preventDefault();
      errNode.hidden = true;
      if (!passField.value.trim()) {
        errNode.textContent = '비밀번호를 입력해 주세요.';
        errNode.hidden = false;
        passField.focus();
        return;
      }
      delBtn.disabled = true;
      try {
        await deleteVisitorNote(item.id, passField.value);
        notes = notes.filter(n => n.id !== item.id);
        activeAction = null;
        updateCounts();
        renderList();
      } catch (err) {
        errNode.textContent = err.message;
        errNode.hidden = false;
        delBtn.disabled = false;
      }
    });

    requestAnimationFrame(() => passField.focus());
    return dForm;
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
      const tone = COLORS.includes(item.color) ? item.color : 'cream';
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
      if (item.updated_at) {
        const edited = document.createElement('span');
        edited.className = 'gb-edited';
        edited.textContent = '(수정됨)';
        timeNode.append(edited);
      }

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

      // 카드 하단 액션 버튼 (주인장 모드 또는 비밀번호가 설정된 방문객 글)
      const actions = document.createElement('div');
      actions.className = 'gb-card-actions';

      if (isOwnerMode) {
        if (item.is_owner) {
          const editBtn = document.createElement('button');
          editBtn.type = 'button';
          editBtn.className = 'gb-mini-btn';
          editBtn.textContent = '수정';
          editBtn.addEventListener('click', () => toggleAction(item.id, 'owner-edit'));
          actions.append(editBtn);
        } else {
          const replyBtn = document.createElement('button');
          replyBtn.type = 'button';
          replyBtn.className = 'gb-mini-btn';
          replyBtn.textContent = item.owner_reply ? '답글 수정' : '답글 달기';
          replyBtn.addEventListener('click', () => toggleAction(item.id, 'owner-reply'));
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
            if (activeAction && activeAction.id === item.id) activeAction = null;
            updateCounts();
            renderList();
          } catch (err) {
            alert(`삭제 실패: ${err.message}`);
            delBtn.disabled = false;
          }
        });
        actions.append(delBtn);
      } else if (!item.is_owner && item.has_passcode) {
        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'gb-mini-btn';
        editBtn.textContent = '수정';
        editBtn.addEventListener('click', () => toggleAction(item.id, 'visitor-edit'));

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'gb-mini-btn gb-mini-btn--danger';
        delBtn.textContent = '삭제';
        delBtn.addEventListener('click', () => toggleAction(item.id, 'visitor-delete'));

        actions.append(editBtn, delBtn);
      }

      if (actions.childElementCount > 0) {
        card.append(actions);
      }

      // 열려 있는 인라인 패널 렌더링
      if (activeAction && activeAction.id === item.id) {
        if (activeAction.type === 'owner-edit' && isOwnerMode && item.is_owner) {
          card.append(buildInlineEditForm(item, true));
        } else if (activeAction.type === 'visitor-edit' && !item.is_owner && item.has_passcode) {
          card.append(buildInlineEditForm(item, false));
        } else if (activeAction.type === 'visitor-delete' && !item.is_owner && item.has_passcode) {
          card.append(buildVisitorDeleteForm(item));
        } else if (activeAction.type === 'owner-reply' && isOwnerMode && !item.is_owner) {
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
            activeAction = null;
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
              activeAction = null;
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
      setOwnerUi(false);
    });
  }

  if (editPassInput) {
    editPassInput.addEventListener('input', () => {
      if (noPassBox && editPassInput.value.trim()) noPassBox.hidden = true;
    });
  }

  if (enterPassBtn) {
    enterPassBtn.addEventListener('click', () => {
      if (noPassBox) noPassBox.hidden = true;
      if (editPassInput) editPassInput.focus();
    });
  }

  async function submitGuestbookForm(allowNoPass) {
    setStatus('');

    if (hpInput && hpInput.value.trim()) return;
    if (Date.now() - lastSubmitAt < 1500) return;

    const nickname = nickInput.value.trim();
    const message = msgInput.value.trim();
    const editPass = (!isOwnerMode && editPassInput) ? editPassInput.value.trim() : '';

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

    if (!isOwnerMode && !editPass && !allowNoPass && noPassBox) {
      noPassBox.hidden = false;
      return;
    }

    if (noPassBox) noPassBox.hidden = true;
    lastSubmitAt = Date.now();
    submitBtn.disabled = true;
    if (postAnywayBtn) postAnywayBtn.disabled = true;
    const prevLabel = submitBtn.textContent;
    submitBtn.textContent = '붙이는 중...';

    try {
      const created = await createNote(nickname, message, selectedColor, editPass);
      if (created) {
        notes = [created, ...notes];
      } else {
        await loadNotes(true);
      }
      msgInput.value = '';
      if (editPassInput) editPassInput.value = '';
      if (counterEl) counterEl.textContent = '0 / 240';
      setStatus('벽면에 메모를 붙였습니다!');
      updateCounts();
      renderList();
      setTimeout(() => setStatus(''), 2600);
    } catch (err) {
      setStatus(err.message || '등록에 실패했습니다.', true);
    } finally {
      submitBtn.disabled = false;
      if (postAnywayBtn) postAnywayBtn.disabled = false;
      submitBtn.textContent = prevLabel;
    }
  }

  if (postAnywayBtn) {
    postAnywayBtn.addEventListener('click', () => submitGuestbookForm(true));
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    submitGuestbookForm(false);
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
