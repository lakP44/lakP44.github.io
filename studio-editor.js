// 락락의 아지트 책장 꾸미기 설정(주인장 이메일 인증 전용) + 소품 메모 팝업
(() => {
  'use strict';

  const auth = window.studioAuth;
  const desk = window.studioDesk;

  // ── 1) 방문객용 소품 메모 팝업 (링크 없이 이름·메모만 설정된 소품 클릭 시) ──
  const noteModal = document.getElementById('studioNoteModal');
  const noteCloseBtn = document.getElementById('snCloseBtn');
  const notePreviewEl = document.getElementById('snPreview');
  const noteTitleEl = document.getElementById('snTitle');
  const noteBodyEl = document.getElementById('snBody');

  function openStudioNote(item) {
    if (!noteModal || !item) return;
    if (notePreviewEl && desk) {
      notePreviewEl.innerHTML = desk.renderPreviewSvg(item.objectType, item.accent);
    }
    if (noteTitleEl) {
      const fallback = (desk && desk.CATALOG.find(o => o.id === item.objectType)?.label) || '아지트 소품';
      noteTitleEl.textContent = item.name || fallback;
    }
    if (noteBodyEl) {
      noteBodyEl.textContent = item.note || '';
    }
    noteModal.hidden = false;
    noteModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('gb-open');
    requestAnimationFrame(() => noteModal.classList.add('is-open'));
    setTimeout(() => { if (noteCloseBtn) noteCloseBtn.focus(); }, 60);
  }

  function closeStudioNote() {
    if (!noteModal) return;
    noteModal.classList.remove('is-open');
    noteModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('gb-open');
    setTimeout(() => {
      if (!noteModal.classList.contains('is-open')) noteModal.hidden = true;
    }, 240);
  }

  window.openStudioNote = openStudioNote;
  if (noteCloseBtn) noteCloseBtn.addEventListener('click', closeStudioNote);
  if (noteModal) {
    noteModal.addEventListener('click', e => {
      if (e.target === noteModal) closeStudioNote();
    });
  }

  // ── 2) 주인장 전용 책장 꾸미기 설정 모달 ────────────────────────────────
  const settingsBtn = document.getElementById('studioSettingsBtn');
  const modal = document.getElementById('studioSettingsModal');
  const closeBtn = document.getElementById('ssCloseBtn');
  const authGate = document.getElementById('ssAuthGate');
  const editorWrap = document.getElementById('ssEditorWrap');

  const passInput = document.getElementById('ssPassInput');
  const sendOtpBtn = document.getElementById('ssSendOtpBtn');
  const otpRow = document.getElementById('ssOtpRow');
  const otpInput = document.getElementById('ssOtpInput');
  const verifyOtpBtn = document.getElementById('ssVerifyOtpBtn');
  const authMsgEl = document.getElementById('ssAuthMsg');

  const ownerEmailBadge = document.getElementById('ssOwnerEmail');
  const logoutBtn = document.getElementById('ssLogoutBtn');
  const slotMapLeft = document.getElementById('ssSlotMapLeft');
  const slotMapRight = document.getElementById('ssSlotMapRight');
  const selectedLabelEl = document.getElementById('ssSelectedLabel');
  const swapBtn = document.getElementById('ssSwapBtn');
  const clearSlotBtn = document.getElementById('ssClearSlotBtn');
  const invSearchInput = document.getElementById('ssInvSearch');
  const invCountEl = document.getElementById('ssInvCount');
  const invCatsEl = document.getElementById('ssInvCats');
  const inventoryEl = document.getElementById('ssInventory');
  const accentRowEl = document.getElementById('ssAccentRow');
  const nameInput = document.getElementById('ssItemName');
  const hrefInput = document.getElementById('ssItemHref');
  const noteInput = document.getElementById('ssItemNote');
  const resetBtn = document.getElementById('ssResetBtn');
  const saveBtn = document.getElementById('ssSaveBtn');
  const saveStatusEl = document.getElementById('ssSaveStatus');

  if (!modal || !desk || !auth) return;

  const ACCENTS = [
    '#d69952', '#b84a35', '#cf6a52', '#538679',
    '#688c75', '#3d5b78', '#7c659c', '#d99652'
  ];

  const INV_GROUPS = ['전체', ...new Set(desk.CATALOG.map(o => o.group))];
  const previewCache = new Map();
  function getThumbSvg(obj) {
    if (!previewCache.has(obj.id)) {
      previewCache.set(obj.id, desk.renderPreviewSvg(obj.id, obj.accent));
    }
    return previewCache.get(obj.id);
  }

  let draftSlots = null;
  let originalSlots = null;
  let selectedKey = 'left-1-0';
  let swapSourceKey = null;
  let activeInvGroup = '전체';
  let invQuery = '';

  function setAuthMsg(text, isError = false) {
    if (!authMsgEl) return;
    authMsgEl.textContent = text;
    authMsgEl.classList.toggle('is-error', isError);
    authMsgEl.hidden = !text;
  }

  function setSaveStatus(text, isError = false) {
    if (!saveStatusEl) return;
    saveStatusEl.textContent = text;
    saveStatusEl.classList.toggle('is-error', isError);
  }

  function syncAuthView() {
    const ok = auth.isOwner();
    if (settingsBtn) settingsBtn.classList.toggle('is-owner', ok);
    if (authGate) authGate.hidden = ok;
    if (editorWrap) editorWrap.hidden = !ok;
    if (ownerEmailBadge) {
      ownerEmailBadge.textContent = auth.getEmail() ? `✦ ${auth.getEmail()}` : '✦ 주인장 인증됨';
    }
    if (ok && !draftSlots) {
      originalSlots = desk.getSlots();
      draftSlots = JSON.parse(JSON.stringify(originalSlots));
      renderEditor();
    }
  }

  function openStudioSettings() {
    originalSlots = desk.getSlots();
    draftSlots = JSON.parse(JSON.stringify(originalSlots));
    swapSourceKey = null;
    setSaveStatus('');
    setAuthMsg('');
    syncAuthView();
    if (auth.isOwner()) renderEditor();
    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('gb-open');
    requestAnimationFrame(() => modal.classList.add('is-open'));
    setTimeout(() => {
      if (!auth.isOwner() && passInput) passInput.focus();
      else if (closeBtn) closeBtn.focus();
    }, 60);
  }

  function closeStudioSettings(revertUnsaved = true) {
    if (revertUnsaved && originalSlots) {
      desk.applySlots(originalSlots);
    }
    swapSourceKey = null;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('gb-open');
    setTimeout(() => {
      if (!modal.classList.contains('is-open')) modal.hidden = true;
    }, 240);
  }

  window.openStudioSettings = openStudioSettings;

  /* ── 12슬롯 미니 책장 맵 렌더링 ─────────────────────────────────────── */
  function renderSlotMap() {
    if (!slotMapLeft || !slotMapRight || !draftSlots) return;
    slotMapLeft.innerHTML = '';
    slotMapRight.innerHTML = '';

    for (const meta of desk.SLOT_META) {
      const cfg = draftSlots[meta.key];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ss-slot';
      if (meta.key === selectedKey) btn.classList.add('is-selected');
      if (meta.key === swapSourceKey) btn.classList.add('is-swap-src');
      if (!cfg) btn.classList.add('is-empty');

      const preview = document.createElement('span');
      preview.className = 'ss-slot-thumb';
      if (cfg) {
        preview.innerHTML = desk.renderPreviewSvg(cfg.object, cfg.accent);
      } else {
        preview.textContent = '+';
      }

      const cap = document.createElement('span');
      cap.className = 'ss-slot-cap';
      if (cfg) {
        const cat = desk.CATALOG.find(o => o.id === cfg.object);
        cap.textContent = cfg.name || (cat ? cat.label : cfg.object);
      } else {
        cap.textContent = '빈 칸';
      }

      btn.title = meta.label;
      btn.append(preview, cap);
      btn.addEventListener('click', () => {
        if (swapSourceKey) {
          if (swapSourceKey !== meta.key) {
            const tmp = draftSlots[swapSourceKey];
            draftSlots[swapSourceKey] = draftSlots[meta.key];
            draftSlots[meta.key] = tmp;
            desk.applySlots(draftSlots);
            setSaveStatus('자리를 바꿨습니다. 저장을 눌러 반영하세요.');
          }
          selectedKey = meta.key;
          swapSourceKey = null;
          renderEditor();
          return;
        }
        selectedKey = meta.key;
        renderEditor();
      });

      if (meta.key.startsWith('left-')) slotMapLeft.append(btn);
      else slotMapRight.append(btn);
    }
  }

  /* ── 선택된 슬롯의 인벤토리 & 속성 폼 렌더링 ────────────────────────── */
  function renderSelectedControls() {
    if (!draftSlots) return;
    const meta = desk.SLOT_META.find(m => m.key === selectedKey);
    const cfg = draftSlots[selectedKey];
    if (selectedLabelEl) {
      selectedLabelEl.textContent = swapSourceKey
        ? `자리 바꿀 칸을 위 책장에서 클릭하세요 (${meta ? meta.label : ''})`
        : (meta ? meta.label : selectedKey);
    }
    if (swapBtn) {
      swapBtn.classList.toggle('is-active', Boolean(swapSourceKey));
      swapBtn.textContent = swapSourceKey ? '바꾸기 취소' : '자리 바꾸기';
    }
    if (clearSlotBtn) clearSlotBtn.disabled = !cfg;

    // 카테고리 탭 바 렌더링
    if (invCatsEl) {
      invCatsEl.innerHTML = '';
      for (const grp of INV_GROUPS) {
        const count = grp === '전체'
          ? desk.CATALOG.length
          : desk.CATALOG.filter(o => o.group === grp).length;
        const tab = document.createElement('button');
        tab.type = 'button';
        tab.role = 'tab';
        tab.className = 'ss-inv-cat' + (activeInvGroup === grp ? ' is-active' : '');
        tab.setAttribute('aria-selected', String(activeInvGroup === grp));
        tab.textContent = `${grp} ${count}`;
        tab.addEventListener('click', () => {
          activeInvGroup = grp;
          renderInventoryGrid();
          renderCategoryTabsState();
        });
        invCatsEl.append(tab);
      }
    }

    renderInventoryGrid();

    // 포인트 색상 팔레트
    if (accentRowEl) {
      accentRowEl.innerHTML = '';
      const curAccent = cfg ? cfg.accent : '';
      for (const hex of ACCENTS) {
        const sw = document.createElement('button');
        sw.type = 'button';
        sw.className = 'ss-accent-dot' + (curAccent.toLowerCase() === hex.toLowerCase() ? ' is-selected' : '');
        sw.style.background = hex;
        sw.disabled = !cfg;
        sw.setAttribute('aria-label', `포인트 색 ${hex}`);
        sw.addEventListener('click', () => {
          if (!draftSlots[selectedKey]) return;
          draftSlots[selectedKey].accent = hex;
          desk.applySlots(draftSlots);
          renderEditor();
        });
        accentRowEl.append(sw);
      }
    }

    // 이름표 · 링크 · 메모 입력값 동기화
    const disabled = !cfg;
    if (nameInput) { nameInput.value = cfg ? cfg.name : ''; nameInput.disabled = disabled; }
    if (hrefInput) { hrefInput.value = cfg ? cfg.href : ''; hrefInput.disabled = disabled; }
    if (noteInput) { noteInput.value = cfg ? cfg.note : ''; noteInput.disabled = disabled; }
  }

  function renderCategoryTabsState() {
    if (!invCatsEl) return;
    [...invCatsEl.children].forEach((btn, idx) => {
      const active = INV_GROUPS[idx] === activeInvGroup;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  }

  function renderInventoryGrid() {
    if (!inventoryEl || !draftSlots) return;
    const cfg = draftSlots[selectedKey];
    const q = invQuery.trim().toLowerCase();
    const list = desk.CATALOG.filter(obj => {
      if (activeInvGroup !== '전체' && obj.group !== activeInvGroup) return false;
      if (!q) return true;
      return obj.label.toLowerCase().includes(q)
        || obj.group.toLowerCase().includes(q)
        || obj.id.toLowerCase().includes(q);
    });

    if (invCountEl) {
      invCountEl.textContent = q || activeInvGroup !== '전체'
        ? `${list.length} / ${desk.CATALOG.length}`
        : `${desk.CATALOG.length}종`;
    }

    inventoryEl.innerHTML = '';
    if (!list.length) {
      const empty = document.createElement('div');
      empty.className = 'ss-inv-empty';
      empty.textContent = '일치하는 소품이 없습니다. 다른 검색어나 카테고리를 선택해 보세요.';
      inventoryEl.append(empty);
      return;
    }

    const frag = document.createDocumentFragment();
    for (const obj of list) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'ss-inv-item';
      if (cfg && cfg.object === obj.id) card.classList.add('is-picked');
      card.title = `${obj.label} (${obj.group})`;

      const thumb = document.createElement('span');
      thumb.className = 'ss-inv-thumb';
      thumb.innerHTML = getThumbSvg(obj);

      const lbl = document.createElement('span');
      lbl.className = 'ss-inv-label';
      lbl.textContent = obj.label;

      card.append(thumb, lbl);
      card.addEventListener('click', () => {
        const prev = draftSlots[selectedKey];
        draftSlots[selectedKey] = {
          id: (prev && prev.id) || `slot-${selectedKey}`,
          object: obj.id,
          name: prev ? prev.name : '',
          href: prev ? prev.href : '',
          note: prev ? prev.note : '',
          accent: obj.accent
        };
        desk.applySlots(draftSlots);
        setSaveStatus('미리보기 반영됨 · 저장을 눌러 확정하세요.');
        renderEditor();
      });
      frag.append(card);
    }
    inventoryEl.append(frag);
  }

  function renderEditor() {
    renderSlotMap();
    renderSelectedControls();
  }

  if (invSearchInput) {
    invSearchInput.addEventListener('input', () => {
      invQuery = invSearchInput.value;
      renderInventoryGrid();
    });
  }

  function bindField(el, field) {
    if (!el) return;
    el.addEventListener('input', () => {
      if (!draftSlots || !draftSlots[selectedKey]) return;
      draftSlots[selectedKey][field] = el.value;
      desk.applySlots(draftSlots);
      renderSlotMap();
    });
  }
  bindField(nameInput, 'name');
  bindField(hrefInput, 'href');
  bindField(noteInput, 'note');

  if (swapBtn) {
    swapBtn.addEventListener('click', () => {
      swapSourceKey = swapSourceKey ? null : selectedKey;
      renderEditor();
    });
  }

  if (clearSlotBtn) {
    clearSlotBtn.addEventListener('click', () => {
      if (!draftSlots || !draftSlots[selectedKey]) return;
      draftSlots[selectedKey] = null;
      desk.applySlots(draftSlots);
      setSaveStatus('인벤토리로 내렸습니다. 저장을 눌러 확정하세요.');
      renderEditor();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (!confirm('책장 배치를 처음 기본 구성으로 되돌릴까요?')) return;
      draftSlots = desk.getDefaultSlots();
      desk.applySlots(draftSlots);
      setSaveStatus('기본 배치로 되돌렸습니다. 저장을 눌러 확정하세요.');
      renderEditor();
    });
  }

  if (saveBtn) {
    saveBtn.addEventListener('click', async () => {
      if (!draftSlots) return;
      saveBtn.disabled = true;
      const prev = saveBtn.textContent;
      saveBtn.textContent = '저장 중...';
      setSaveStatus('');
      try {
        await auth.sbFetch('rpc/studio_save_shelf', {
          method: 'POST',
          body: JSON.stringify({ p_slots: draftSlots })
        }, true);
        originalSlots = JSON.parse(JSON.stringify(draftSlots));
        desk.applySlots(originalSlots);
        setSaveStatus('저장 완료! 모든 방문객에게 바로 반영됩니다.');
      } catch (err) {
        setSaveStatus(`저장 실패: ${err.message}`, true);
      } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = prev;
      }
    });
  }

  // 1단계 비밀번호 → 2단계 이메일 OTP 로그인 핸들러
  async function handleStart2FA() {
    if (!passInput || !sendOtpBtn) return;
    setAuthMsg('');
    sendOtpBtn.disabled = true;
    const prev = sendOtpBtn.textContent;
    sendOtpBtn.textContent = '확인 중...';
    try {
      const { masked } = await auth.startTwoFactor(passInput.value);
      passInput.value = '';
      if (otpRow) otpRow.hidden = false;
      setAuthMsg(`1단계 통과! ${masked} 메일함으로 보낸 인증코드를 입력해 주세요.`);
      if (otpInput) otpInput.focus();
    } catch (err) {
      setAuthMsg(err.message, true);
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

  async function handleVerify() {
    if (!otpInput) return;
    setAuthMsg('');
    if (verifyOtpBtn) verifyOtpBtn.disabled = true;
    try {
      await auth.verifyPendingOtp(otpInput.value);
      otpInput.value = '';
      if (otpRow) otpRow.hidden = true;
      setAuthMsg('');
      syncAuthView();
    } catch (err) {
      setAuthMsg(err.message, true);
    } finally {
      if (verifyOtpBtn) verifyOtpBtn.disabled = false;
    }
  }

  if (verifyOtpBtn) verifyOtpBtn.addEventListener('click', handleVerify);
  if (otpInput) {
    otpInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); handleVerify(); }
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      auth.logout();
      closeStudioSettings(true);
    });
  }

  if (settingsBtn) settingsBtn.addEventListener('click', openStudioSettings);
  if (closeBtn) closeBtn.addEventListener('click', () => closeStudioSettings(true));
  modal.addEventListener('click', e => {
    if (e.target === modal) closeStudioSettings(true);
  });
  addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (!modal.hidden) closeStudioSettings(true);
      else if (noteModal && !noteModal.hidden) closeStudioNote();
    }
  });

  auth.onChange(({ isOwner }) => {
    if (settingsBtn) settingsBtn.classList.toggle('is-owner', isOwner);
    if (!modal.hidden) syncAuthView();
  });
})();
