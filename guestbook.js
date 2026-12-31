// 락락의 아지트 벽면 방명록 (Supabase REST/RPC + 설정 통합 주인장 인증 + 일반/관리자 작성 전환)
(() => {
  'use strict';

  const auth = window.studioAuth;
  const OWNER_DEFAULT_NAME = '락락';
  const COLORS = ['cream', 'peach', 'sage', 'lavender', 'sky'];
  const COLOR_LABELS = { cream: '크림', peach: '살구', sage: '세이지', lavender: '라벤더', sky: '하늘' };
  // Supabase RPC가 허용된 4색 외에는 cream으로 바꿔 저장하므로,
  // sky는 메시지 끝의 보이지 않는 구분자로 함께 보존한다.
  const SKY_MESSAGE_MARK = '\u2063';
  function normalizeNote(item) {
    if (!item || typeof item !== 'object') return item;
    let message = String(item.message || '');
    let color = COLORS.includes(item.color) ? item.color : 'cream';
    if (message.endsWith(SKY_MESSAGE_MARK)) {
      message = message.slice(0, -SKY_MESSAGE_MARK.length);
      color = 'sky';
    }
    return { ...item, message, color };
  }
  function encodeGuestbookMessage(message, color) {
    const clean = String(message || '');
    if (color !== 'sky') return clean;
    return clean.slice(0, 240 - SKY_MESSAGE_MARK.length) + SKY_MESSAGE_MARK;
  }
  function wireGuestbookColor(color) {
    return color === 'sky' ? 'cream' : color;
  }

  const modal = document.getElementById('guestbookModal');
  const closeBtn = document.getElementById('gbCloseBtn');
  const ownerPanel = document.getElementById('gbOwnerPanel');
  const postAsOwnerBtn = document.getElementById('gbPostAsOwnerBtn');
  const postAsVisitorBtn = document.getElementById('gbPostAsVisitorBtn');
  const logoutBtn = document.getElementById('gbLogoutBtn');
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
  const accountEl = document.getElementById('gbAccount');
  // 구글 로그인(studio-account.js). 없으면 예전처럼 비밀번호로만 쓴다
  const account = window.studioAccount || null;
  const isMember = () => Boolean(account && account.signedIn()) && !(isOwnerMode && postAsOwner);
  const isMyNote = item => Boolean(account && !item.is_owner && account.isMine(item.id));

  // 주인장 전용 헤더 알림 종 & 팝오버 DOM
  const notifyBtn = document.getElementById('ownerNotifyBtn');
  const notifyBadge = document.getElementById('ownerNotifyBadge');
  const notifyPopover = document.getElementById('ownerNotifyPopover');
  const onStatusEl = document.getElementById('onStatus');
  const onMarkReadBtn = document.getElementById('onMarkReadBtn');
  const onListEl = document.getElementById('onList');
  const onOpenGbBtn = document.getElementById('onOpenGbBtn');
  const OWNER_SEEN_KEY = 'rakrak_owner_gb_seen_at';
  let notifyOpen = false;

  if (!modal || !form || !listEl || !auth) return;

  function readLastSeenMs() {
    try {
      const raw = localStorage.getItem(OWNER_SEEN_KEY);
      if (!raw) return null;
      const n = Number(raw);
      return Number.isFinite(n) && n > 0 ? n : null;
    } catch (_) {
      return null;
    }
  }

  function writeLastSeenMs(ms) {
    try {
      localStorage.setItem(OWNER_SEEN_KEY, String(Math.max(Date.now(), Number(ms) || 0)));
    } catch (_) {}
  }

  function getUnreadVisitorNotes() {
    const visitorNotes = notes.filter(n => n && !n.is_owner);
    const seenMs = readLastSeenMs();
    if (seenMs === null) {
      // 이 기기에서 첫 확인 전에는 답글이 아직 없는 방문객 글만 미확인으로 표시
      return visitorNotes.filter(n => !String(n.owner_reply || '').trim());
    }
    return visitorNotes.filter(n => {
      const t = Date.parse(n.created_at || '');
      return Number.isFinite(t) && t > seenMs;
    });
  }

  function markNotificationsRead() {
    let newest = Date.now();
    for (const n of notes) {
      const t = Date.parse((n && n.created_at) || '');
      if (Number.isFinite(t) && t > newest) newest = t;
    }
    writeLastSeenMs(newest);
    renderOwnerNotifications();
  }

  function closeNotifyPopover() {
    if (!notifyPopover || !notifyOpen) return;
    notifyOpen = false;
    if (notifyBtn) notifyBtn.setAttribute('aria-expanded', 'false');
    notifyPopover.classList.remove('is-open');
    setTimeout(() => {
      if (!notifyOpen && !notifyPopover.classList.contains('is-open')) {
        notifyPopover.hidden = true;
      }
    }, 180);
  }

  function openNotifyPopover() {
    if (!notifyPopover || !isOwnerMode) return;
    const audioPop = document.getElementById('studioAudioPopover');
    if (audioPop && !audioPop.hidden) {
      audioPop.classList.remove('is-open');
      audioPop.hidden = true;
      const audioBtn = document.getElementById('audioToggle');
      if (audioBtn) audioBtn.setAttribute('aria-expanded', 'false');
    }
    notifyOpen = true;
    if (notifyBtn) notifyBtn.setAttribute('aria-expanded', 'true');
    notifyPopover.hidden = false;
    renderOwnerNotifications();
    requestAnimationFrame(() => notifyPopover.classList.add('is-open'));
    loadNotes(true);
  }

  function renderOwnerNotifications() {
    if (!notifyBtn) return;
    notifyBtn.hidden = !isOwnerMode;
    if (!isOwnerMode) {
      closeNotifyPopover();
      return;
    }
    const unread = getUnreadVisitorNotes();
    const unreadCount = unread.length;
    notifyBtn.classList.toggle('has-unread', unreadCount > 0);
    if (notifyBadge) {
      notifyBadge.hidden = unreadCount === 0;
      notifyBadge.textContent = unreadCount > 9 ? '9+' : String(unreadCount);
    }
    if (onStatusEl) {
      onStatusEl.textContent = unreadCount > 0
        ? `읽지 않은 방명록 ${unreadCount}개`
        : '모든 방명록을 확인했어요';
    }
    if (onMarkReadBtn) onMarkReadBtn.hidden = unreadCount === 0;

    if (!onListEl) return;
    onListEl.innerHTML = '';
    const visitorNotes = notes.filter(n => n && !n.is_owner);
    const displayList = unreadCount > 0 ? unread.slice(0, 6) : visitorNotes.slice(0, 3);
    const unreadIds = new Set(unread.map(n => n.id));

    if (!displayList.length) {
      const empty = document.createElement('div');
      empty.className = 'on-empty';
      empty.textContent = '아직 방문객이 남긴 방명록이 없습니다.';
      onListEl.append(empty);
      return;
    }

    for (const item of displayList) {
      const isUnread = unreadIds.has(item.id);
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'on-item' + (isUnread ? ' is-unread' : '');

      const top = document.createElement('div');
      top.className = 'on-item-top';

      const who = document.createElement('strong');
      who.className = 'on-item-nick';
      who.textContent = item.nickname || '방문객';

      const right = document.createElement('span');
      right.className = 'on-item-meta';
      const hasReply = Boolean(String(item.owner_reply || '').trim());
      if (isUnread) {
        const tag = document.createElement('span');
        tag.className = 'on-pill is-new';
        tag.textContent = 'NEW';
        right.append(tag);
      } else if (!hasReply) {
        const tag = document.createElement('span');
        tag.className = 'on-pill';
        tag.textContent = '답글 대기';
        right.append(tag);
      }
      const tm = document.createElement('span');
      tm.textContent = formatDate(item.created_at);
      right.append(tm);

      top.append(who, right);

      const snippet = document.createElement('p');
      snippet.className = 'on-item-msg';
      const txt = String(item.message || '').trim();
      snippet.textContent = txt.length > 56 ? txt.slice(0, 55).trimEnd() + '…' : txt;

      row.append(top, snippet);
      row.addEventListener('click', () => {
        closeNotifyPopover();
        markNotificationsRead();
        openGuestbook();
      });
      onListEl.append(row);
    }
  }

  let notes = [];
  let selectedColor = 'cream';
  let isOwnerMode = false;
  let postAsOwner = true;
  let isLoading = false;
  let activeAction = null;
  let lastSubmitAt = 0;

  /* ── 데이터 로드 / 작성 / 수정 / 삭제 ────────────────────────────────── */
  async function loadNotes(silent = false) {
    if (!silent) {
      isLoading = true;
      renderList();
    }
    try {
      const data = await auth.sbFetch('guestbook?select=*&order=created_at.desc&limit=100');
      notes = Array.isArray(data) ? data.map(normalizeNote) : [];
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

  async function createNote(nickname, message, color, editPass) {
    const cleanPass = (editPass || '').trim();
    const wireMessage = encodeGuestbookMessage(message, color);
    const wireColor = wireGuestbookColor(color);
    if (isOwnerMode && postAsOwner) {
      const created = await auth.sbFetch('rpc/guestbook_owner_post', {
        method: 'POST',
        body: JSON.stringify({
          p_nickname: nickname,
          p_message: wireMessage,
          p_color: wireColor
        })
      }, true);
      return normalizeNote(created);
    }
    if (isMember()) {
      return normalizeNote(await account.post({ p_nickname: nickname, p_message: wireMessage, p_color: wireColor }));
    }
    const created = await auth.sbFetch('rpc/guestbook_visitor_post', {
      method: 'POST',
      body: JSON.stringify({
        p_nickname: nickname,
        p_message: wireMessage,
        p_color: wireColor,
        p_passcode: cleanPass || null
      })
    });
    return normalizeNote(created);
  }

  async function updateOwnerNote(id, message, color) {
    const updated = await auth.sbFetch('rpc/guestbook_owner_update', {
      method: 'POST',
      body: JSON.stringify({
        p_id: id,
        p_message: encodeGuestbookMessage(message.trim(), color),
        p_color: wireGuestbookColor(color)
      })
    }, true);
    return normalizeNote(updated);
  }

  async function updateVisitorNote(id, passcode, nickname, message, color) {
    const updated = await auth.sbFetch('rpc/guestbook_visitor_update', {
      method: 'POST',
      body: JSON.stringify({
        p_id: id,
        p_passcode: passcode,
        p_nickname: (nickname || '').trim() || null,
        p_message: encodeGuestbookMessage(message.trim(), color),
        p_color: wireGuestbookColor(color)
      })
    });
    return normalizeNote(updated);
  }

  async function updateMyNote(id, nickname, message, color) {
    return normalizeNote(await account.update({
      p_id: id,
      p_nickname: nickname,
      p_message: encodeGuestbookMessage(message, color),
      p_color: wireGuestbookColor(color)
    }));
  }

  async function deleteVisitorNote(id, passcode) {
    await auth.sbFetch('rpc/guestbook_visitor_delete', {
      method: 'POST',
      body: JSON.stringify({ p_id: id, p_passcode: passcode })
    });
    return true;
  }

  async function saveOwnerReply(id, replyText) {
    const trimmed = replyText.trim();
    const updated = await auth.sbFetch('rpc/guestbook_owner_reply', {
      method: 'POST',
      body: JSON.stringify({ p_id: id, p_reply: trimmed || null })
    }, true);
    return normalizeNote(updated);
  }

  async function deleteOwnerNote(id) {
    await auth.sbFetch('rpc/guestbook_owner_delete', {
      method: 'POST',
      body: JSON.stringify({ p_id: id })
    }, true);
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
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
  }

  function updateCounts() {
    if (account) account.sync(notes);
    if (totalEl) totalEl.textContent = String(notes.length);
    if (typeof window.setGuestbookCount === 'function') {
      window.setGuestbookCount(notes.length);
    }
    if (isOwnerMode && !modal.hidden) {
      markNotificationsRead();
    } else {
      renderOwnerNotifications();
    }
  }

  function setStatus(text, isError = false) {
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.classList.toggle('is-error', isError);
  }

  function syncPostRoleUi() {
    const writingAsOwner = isOwnerMode && postAsOwner;
    if (postAsOwnerBtn) {
      postAsOwnerBtn.classList.toggle('is-active', postAsOwner);
      postAsOwnerBtn.setAttribute('aria-checked', String(postAsOwner));
    }
    if (postAsVisitorBtn) {
      postAsVisitorBtn.classList.toggle('is-active', !postAsOwner);
      postAsVisitorBtn.setAttribute('aria-checked', String(!postAsOwner));
    }
    if (ownerTagEl) ownerTagEl.hidden = !writingAsOwner;
    const member = isMember();
    if (editPassInput) {
      editPassInput.hidden = writingAsOwner || member;
      if (editPassInput.hidden) editPassInput.value = '';
    }
    if (accountEl) {
      accountEl.hidden = !(member || (account && !writingAsOwner && account.canSignIn()));
      accountEl.classList.toggle('is-on', member);
      accountEl.innerHTML = member
        ? '<b>로그인됨</b>비밀번호 없이 고칠 수 있어요. 별명만 보여요.'
        : '<button type="button" class="gb-link-btn">구글로 로그인</button>하면 비밀번호 없이 쓰고 고쳐요. 별명만 보여요.';
    }
    if (noPassBox) noPassBox.hidden = true;
    if (nickInput) {
      if (writingAsOwner && !nickInput.value.trim()) {
        nickInput.value = OWNER_DEFAULT_NAME;
      } else if (!writingAsOwner && nickInput.value.trim() === OWNER_DEFAULT_NAME) {
        nickInput.value = '';
      }
      if (member && !nickInput.value.trim()) nickInput.value = account.nick();
    }
  }

  function setOwnerUi(active) {
    isOwnerMode = active;
    if (ownerPanel) ownerPanel.hidden = !active;
    if (active) postAsOwner = true;
    syncPostRoleUi();
    activeAction = null;
    renderOwnerNotifications();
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

  // mine: 로그인하고 쓴 내 글이라 비밀번호를 묻지 않는다
  function buildInlineEditForm(item, isOwnerEdit, mine = false) {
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
      sw.setAttribute('role', 'radio');
      sw.setAttribute('aria-checked', String(c === editColor));
      sw.addEventListener('click', () => {
        editColor = c;
        for (const el of colorGroup.children) {
          el.classList.toggle('is-selected', el === sw);
          el.setAttribute('aria-checked', String(el === sw));
        }
        // 편집 중인 메모 카드에도 고른 종이색을 바로 반영한다.
        const cardEl = eForm.closest('.gb-card');
        if (cardEl) {
          for (const color of COLORS) cardEl.classList.toggle(`gb-card--${color}`, color === c);
        }
      });
      colorGroup.append(sw);
    }
    foot.append(colorGroup);

    let passField = null;
    if (!isOwnerEdit && !mine) {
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
    cancelBtn.addEventListener('click', () => { activeAction = null; renderList(); });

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
      if (!isOwnerEdit && !mine && (!passField || !passField.value.trim())) {
        errNode.textContent = '작성 시 설정한 비밀번호를 입력해 주세요.';
        errNode.hidden = false;
        if (passField) passField.focus();
        return;
      }
      saveBtn.disabled = true;
      try {
        const updated = isOwnerEdit
          ? await updateOwnerNote(item.id, nextMsg, editColor)
          : mine ? await updateMyNote(item.id, nextNick, nextMsg, editColor)
          : await updateVisitorNote(item.id, passField.value, nextNick, nextMsg, editColor);
        if (updated) notes = notes.map(n => n.id === item.id ? updated : n);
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
    cancelBtn.addEventListener('click', () => { activeAction = null; renderList(); });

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
    if (modal.hidden) return;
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
      } else if (!item.is_owner && (item.has_passcode || isMyNote(item))) {
        const mine = isMyNote(item);
        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'gb-mini-btn';
        editBtn.textContent = '수정';
        editBtn.addEventListener('click', () => toggleAction(item.id, 'visitor-edit'));

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'gb-mini-btn gb-mini-btn--danger';
        delBtn.textContent = '삭제';
        delBtn.addEventListener('click', async () => {
          if (!mine) return toggleAction(item.id, 'visitor-delete');
          if (!confirm('이 메모를 지울까요?')) return;
          delBtn.disabled = true;
          try {
            await account.remove(item.id);
            notes = notes.filter(n => n.id !== item.id);
            activeAction = null;
            updateCounts();
            renderList();
          } catch (err) {
            alert(err.message);
            delBtn.disabled = false;
          }
        });

        actions.append(editBtn, delBtn);
      }

      if (actions.childElementCount > 0) card.append(actions);

      if (activeAction && activeAction.id === item.id) {
        if (activeAction.type === 'owner-edit' && isOwnerMode && item.is_owner) {
          card.append(buildInlineEditForm(item, true));
        } else if (activeAction.type === 'visitor-edit' && !item.is_owner && (item.has_passcode || isMyNote(item))) {
          card.append(buildInlineEditForm(item, false, isMyNote(item)));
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
          cancelBtn.addEventListener('click', () => { activeAction = null; renderList(); });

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
              if (updated) notes = notes.map(n => n.id === item.id ? updated : n);
              activeAction = null;
              updateCounts();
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

  // draft: 구글에 로그인하러 가기 전에 쓰던 글. error: 로그인을 마치지 못한 이유
  function openGuestbook(draft, error) {
    closeNotifyPopover();
    lastFocus = document.activeElement;
    if (draft && typeof draft.message === 'string') {
      nickInput.value = draft.nickname || nickInput.value;
      msgInput.value = draft.message;
      msgInput.dispatchEvent(new Event('input'));
      const sw = swatches.find(s => s.dataset.color === draft.color);
      if (sw) sw.click();
    }
    if (typeof error === 'string') setStatus(error, true);
    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('gb-open');
    requestAnimationFrame(() => modal.classList.add('is-open'));
    if (isOwnerMode) markNotificationsRead();
    loadNotes(false);
    setTimeout(() => { if (closeBtn) closeBtn.focus(); }, 60);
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
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  window.openGuestbook = openGuestbook;

  if (closeBtn) closeBtn.addEventListener('click', closeGuestbook);
  modal.addEventListener('click', e => { if (e.target === modal) closeGuestbook(); });
  addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (notifyOpen) closeNotifyPopover();
      else if (!modal.hidden) closeGuestbook();
    }
  });
  if (notifyBtn) {
    notifyBtn.addEventListener('click', e => {
      e.stopPropagation();
      if (notifyOpen) closeNotifyPopover();
      else openNotifyPopover();
    });
  }
  if (onMarkReadBtn) {
    onMarkReadBtn.addEventListener('click', () => markNotificationsRead());
  }
  if (onOpenGbBtn) {
    onOpenGbBtn.addEventListener('click', () => {
      closeNotifyPopover();
      markNotificationsRead();
      openGuestbook();
    });
  }
  document.addEventListener('click', e => {
    if (!notifyOpen || !notifyPopover) return;
    if (notifyPopover.contains(e.target) || (notifyBtn && notifyBtn.contains(e.target))) return;
    closeNotifyPopover();
  });

  if (footerLink) {
    footerLink.addEventListener('click', e => { e.preventDefault(); openGuestbook(); });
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

  if (postAsOwnerBtn) {
    postAsOwnerBtn.addEventListener('click', () => {
      postAsOwner = true;
      syncPostRoleUi();
    });
  }

  if (postAsVisitorBtn) {
    postAsVisitorBtn.addEventListener('click', () => {
      postAsOwner = false;
      syncPostRoleUi();
      if (nickInput) nickInput.focus();
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => { (account || auth).logout(); });
  }

  if (accountEl) {
    accountEl.addEventListener('click', async e => {
      const b = e.target.closest('button');
      if (!b) return;
      b.disabled = true;
      setStatus('');
      try {
        // 쓰던 글은 맡겨 두었다가 돌아오면 그대로 되살린다
        await account.signIn({ nickname: nickInput.value.trim(), message: msgInput.value, color: selectedColor });
      } catch (err) {
        b.disabled = false;
        setStatus(err.message, true);
      }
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

    const writingAsOwner = isOwnerMode && postAsOwner;
    const nickname = nickInput.value.trim();
    const message = msgInput.value.trim();
    const editPass = (!writingAsOwner && editPassInput) ? editPassInput.value.trim() : '';

    if (!nickname) { setStatus('닉네임을 입력해 주세요.', true); nickInput.focus(); return; }
    if (!message) { setStatus('메모 내용을 입력해 주세요.', true); msgInput.focus(); return; }

    if (!writingAsOwner && !isMember() && !editPass && !allowNoPass && noPassBox) {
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
      if (created) notes = [created, ...notes];
      else await loadNotes(true);
      if (account && !writingAsOwner) account.nick(nickname);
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

  if (postAnywayBtn) postAnywayBtn.addEventListener('click', () => submitGuestbookForm(true));
  form.addEventListener('submit', e => { e.preventDefault(); submitGuestbookForm(false); });

  auth.onChange(({ isOwner }) => setOwnerUi(isOwner));
  if (account) {
    account.onChange(() => {
      syncPostRoleUi();
      if (!activeAction) renderList(); // 고치던 글이 있으면 지워지지 않게 그대로 둔다
    });
  }

  (async () => {
    const initialLoad = loadNotes(true);
    await auth.ready();
    await initialLoad;
    if (location.hash === '#guestbook') openGuestbook();
  })();
})();
