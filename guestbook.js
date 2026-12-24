// 락락의 아지트 벽면 방명록 (Supabase REST/RPC + 이메일 OTP 주인장 인증 + 선택 비밀번호 수정/삭제)
(() => {
  'use strict';

  const auth = window.studioAuth;
  const OWNER_DEFAULT_NAME = '락락';
  const COLORS = ['cream', 'peach', 'sage', 'lavender'];
  const COLOR_LABELS = { cream: '크림', peach: '살구', sage: '세이지', lavender: '라벤더' };

  const modal = document.getElementById('guestbookModal');
  const closeBtn = document.getElementById('gbCloseBtn');
  const ownerBtn = document.getElementById('gbOwnerBtn');
  const ownerPanel = document.getElementById('gbOwnerPanel');
  const ownerLoginEl = document.getElementById('gbOwnerLogin');
  const ownerActiveEl = document.getElementById('gbOwnerActive');
  const ownerMsgEl = document.getElementById('gbOwnerMsg');
  const passInput = document.getElementById('gbOwnerPass');
  const sendOtpBtn = document.getElementById('gbSendOtpBtn');
  const otpRow = document.getElementById('gbOtpRow');
  const otpInput = document.getElementById('gbOtpInput');
  const verifyOtpBtn = document.getElementById('gbVerifyOtpBtn');
  const openShelfBtn = document.getElementById('gbOpenShelfBtn');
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

  if (!modal || !form || !listEl || !auth) return;

  let notes = [];
  let selectedColor = 'cream';
  let isOwnerMode = false;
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
      notes = Array.isArray(data) ? data : [];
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
    if (isOwnerMode) {
      return auth.sbFetch('rpc/guestbook_owner_post', {
        method: 'POST',
        body: JSON.stringify({
          p_nickname: nickname,
          p_message: message,
          p_color: color
        })
      }, true);
    }
    return auth.sbFetch('rpc/guestbook_visitor_post', {
      method: 'POST',
      body: JSON.stringify({
        p_nickname: nickname,
        p_message: message,
        p_color: color,
        p_passcode: cleanPass || null
      })
    });
  }

  async function updateOwnerNote(id, message, color) {
    return auth.sbFetch('rpc/guestbook_owner_update', {
      method: 'POST',
      body: JSON.stringify({
        p_id: id,
        p_message: message.trim(),
        p_color: color
      })
    }, true);
  }

  async function updateVisitorNote(id, passcode, nickname, message, color) {
    return auth.sbFetch('rpc/guestbook_visitor_update', {
      method: 'POST',
      body: JSON.stringify({
        p_id: id,
        p_passcode: passcode,
        p_nickname: (nickname || '').trim() || null,
        p_message: message.trim(),
        p_color: color
      })
    });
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
    return auth.sbFetch('rpc/guestbook_owner_reply', {
      method: 'POST',
      body: JSON.stringify({ p_id: id, p_reply: trimmed || null })
    }, true);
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

  function setOwnerMsg(text, isError = false) {
    if (!ownerMsgEl) return;
    ownerMsgEl.textContent = text;
    ownerMsgEl.classList.toggle('is-error', isError);
    ownerMsgEl.hidden = !text;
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
        for (const el of colorGroup.children) el.classList.toggle('is-selected', el === sw);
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

      if (actions.childElementCount > 0) card.append(actions);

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
    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('gb-open');
    requestAnimationFrame(() => modal.classList.add('is-open'));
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
  addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeGuestbook(); });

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

  if (ownerBtn && ownerPanel) {
    ownerBtn.addEventListener('click', () => {
      ownerPanel.hidden = !ownerPanel.hidden;
      setOwnerMsg('');
      if (!ownerPanel.hidden && !isOwnerMode && passInput) passInput.focus();
    });
  }

  async function handleStart2FA() {
    if (!passInput || !sendOtpBtn) return;
    setOwnerMsg('');
    sendOtpBtn.disabled = true;
    const prev = sendOtpBtn.textContent;
    sendOtpBtn.textContent = '확인 중...';
    try {
      const { masked } = await auth.startTwoFactor(passInput.value);
      passInput.value = '';
      if (otpRow) otpRow.hidden = false;
      setOwnerMsg(`1단계 통과! ${masked} 메일함으로 보낸 로그인 링크를 클릭하면 자동 인증됩니다.`);
      if (otpInput) otpInput.focus();
    } catch (err) {
      setOwnerMsg(err.message, true);
    } finally {
      sendOtpBtn.disabled = false;
      sendOtpBtn.textContent = prev;
    }
  }

  if (sendOtpBtn) sendOtpBtn.addEventListener('click', handleStart2FA);
  if (passInput) {
    passInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); handleStart2FA(); }
    });
  }

  async function handleVerifyOtp() {
    if (!otpInput) return;
    setOwnerMsg('');
    if (verifyOtpBtn) verifyOtpBtn.disabled = true;
    try {
      await auth.verifyPendingOtp(otpInput.value);
      otpInput.value = '';
      if (otpRow) otpRow.hidden = true;
      setOwnerMsg('');
    } catch (err) {
      setOwnerMsg(err.message, true);
    } finally {
      if (verifyOtpBtn) verifyOtpBtn.disabled = false;
    }
  }

  if (verifyOtpBtn) verifyOtpBtn.addEventListener('click', handleVerifyOtp);
  if (otpInput) {
    otpInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); handleVerifyOtp(); }
    });
  }

  if (openShelfBtn) {
    openShelfBtn.addEventListener('click', () => {
      closeGuestbook();
      setTimeout(() => {
        if (typeof window.openStudioSettings === 'function') window.openStudioSettings();
      }, 260);
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => { auth.logout(); });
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

    if (!nickname) { setStatus('닉네임을 입력해 주세요.', true); nickInput.focus(); return; }
    if (!message) { setStatus('메모 내용을 입력해 주세요.', true); msgInput.focus(); return; }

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
      if (created) notes = [created, ...notes];
      else await loadNotes(true);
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

  (async () => {
    await auth.ready();
    await loadNotes(true);
    if (location.hash === '#guestbook') openGuestbook();
  })();
})();
