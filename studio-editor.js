// 락락의 아지트 실시간 게임형 책장 꾸미기 모드 (PC 마우스 + 모바일 터치 드래그&드롭) + 소품 메모 팝업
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

  // ── 2) 주인장 2단계 인증 게이트 & 실시간 게임형 책장 꾸미기 모드 ──────────
  const settingsBtn = document.getElementById('studioSettingsBtn');
  const authModal = document.getElementById('studioSettingsModal');
  const authCloseBtn = document.getElementById('ssCloseBtn');
  const passInput = document.getElementById('ssPassInput');
  const sendOtpBtn = document.getElementById('ssSendOtpBtn');
  const otpRow = document.getElementById('ssOtpRow');
  const otpInput = document.getElementById('ssOtpInput');
  const verifyOtpBtn = document.getElementById('ssVerifyOtpBtn');
  const authMsgEl = document.getElementById('ssAuthMsg');

  const hudEl = document.getElementById('studioDecorHud');
  const hudStatusEl = document.getElementById('sdHudStatus');
  const resetBtn = document.getElementById('sdResetBtn');
  const logoutBtn = document.getElementById('sdLogoutBtn');
  const cancelBtn = document.getElementById('sdCancelBtn');
  const saveBtn = document.getElementById('sdSaveBtn');

  const dockEl = document.getElementById('studioDecorDock');
  const slotBadgeEl = document.getElementById('sdSlotBadge');
  const mobPrevBtn = document.getElementById('sdMobPrev');
  const mobNextBtn = document.getElementById('sdMobNext');
  const mobGroupLabelEl = document.getElementById('sdMobGroupLabel');
  const tabItemsBtn = document.getElementById('sdTabItems');
  const tabPropsBtn = document.getElementById('sdTabProps');
  const searchWrapEl = document.getElementById('sdSearchWrap');
  const invSearchInput = document.getElementById('sdInvSearch');
  const invCountEl = document.getElementById('sdInvCount');
  const clearSlotBtn = document.getElementById('sdClearSlotBtn');
  const itemsPaneEl = document.getElementById('sdItemsPane');
  const propsPaneEl = document.getElementById('sdPropsPane');
  const invCatsEl = document.getElementById('sdInvCats');
  const trayEl = document.getElementById('sdTray');
  const accentRowEl = document.getElementById('sdAccentRow');
  const nameInput = document.getElementById('sdItemName');
  const hrefInput = document.getElementById('sdItemHref');
  const noteInput = document.getElementById('sdItemNote');

  const dragGhostEl = document.getElementById('studioDragGhost');
  const dragPreviewEl = document.getElementById('sdDragPreview');
  const dragLabelEl = document.getElementById('sdDragLabel');

  if (!authModal || !hudEl || !dockEl || !desk || !auth) return;

  const ACCENTS = [
    '#d69952', '#b84a35', '#cf6a52', '#2dd4bf',
    '#538679', '#688c75', '#3d5b78', '#7c659c'
  ];

  const INV_GROUPS = ['전체', ...new Set(desk.CATALOG.map(o => o.group))];
  const previewCache = new Map();
  function getThumbSvg(obj) {
    if (!previewCache.has(obj.id)) {
      previewCache.set(obj.id, desk.renderPreviewSvg(obj.id, obj.accent));
    }
    return previewCache.get(obj.id);
  }

  let isDecorating = false;
  let draftSlots = null;
  let originalSlots = null;
  let selectedKey = 'left-1-0';
  let mobileGroup = 0;
  let activeDockTab = 'items';
  let activeInvGroup = '전체';
  let invQuery = '';
  let dirty = false;

  function setAuthMsg(text, isError = false) {
    if (!authMsgEl) return;
    authMsgEl.textContent = text;
    authMsgEl.classList.toggle('is-error', isError);
    authMsgEl.hidden = !text;
  }

  function setHudStatus(text, isError = false) {
    if (!hudStatusEl) return;
    hudStatusEl.textContent = text || '소품을 책장으로 끌어놓거나 칸을 눌러 배치하세요';
    hudStatusEl.classList.toggle('is-error', isError);
  }

  function getSlotLabel(key) {
    const meta = desk.SLOT_META.find(m => m.key === key);
    return meta ? meta.label : key;
  }

  /* ── 2단계 인증 모달 열기 / 닫기 ────────────────────────────────────── */
  function openAuthGate() {
    setAuthMsg('');
    if (otpRow) otpRow.hidden = true;
    authModal.hidden = false;
    authModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('gb-open');
    requestAnimationFrame(() => authModal.classList.add('is-open'));
    setTimeout(() => { if (passInput) passInput.focus(); }, 60);
  }

  function closeAuthGate() {
    authModal.classList.remove('is-open');
    authModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('gb-open');
    setTimeout(() => {
      if (!authModal.classList.contains('is-open')) authModal.hidden = true;
    }, 240);
  }

  /* ── 실시간 게임형 꾸미기 모드 진입 / 종료 ──────────────────────────── */
  function enterDecoratingMode() {
    if (isDecorating) return;
    closeAuthGate();
    isDecorating = true;
    dirty = false;
    originalSlots = desk.getSlots();
    draftSlots = JSON.parse(JSON.stringify(originalSlots));
    activeDockTab = 'items';
    mobileGroup = 0;
    selectedKey = desk.isWide() ? 'left-1-0' : desk.MOBILE_GROUPS[0].slots[0];

    window.scrollTo({ top: 0, behavior: 'instant' });
    document.body.classList.add('is-decorating');
    hudEl.hidden = false;
    dockEl.hidden = false;
    setHudStatus('소품을 위로 끌어놓거나 칸을 눌러 배치하세요');

    desk.setDecoratorState({
      active: true,
      selectedKey,
      hoverKey: null,
      mobileGroup
    });
    renderDockUI();
  }

  function exitDecoratingMode(revertUnsaved = true) {
    if (!isDecorating) return;
    isDecorating = false;
    endDragVisuals();
    if (revertUnsaved && originalSlots) {
      desk.applySlots(originalSlots);
    }
    document.body.classList.remove('is-decorating');
    hudEl.hidden = true;
    dockEl.hidden = true;
    desk.setDecoratorState({ active: false, hoverKey: null });
  }

  function openStudioSettings() {
    if (isDecorating) {
      exitDecoratingMode(true);
      return;
    }
    if (auth.isOwner()) {
      enterDecoratingMode();
    } else {
      openAuthGate();
    }
  }

  window.openStudioSettings = openStudioSettings;

  /* ── 하단 인벤토리 독 렌더링 ────────────────────────────────────────── */
  function syncDockTab() {
    const isItems = activeDockTab === 'items';
    if (tabItemsBtn) {
      tabItemsBtn.textContent = `소품 ${desk.CATALOG.length}`;
      tabItemsBtn.classList.toggle('is-active', isItems);
      tabItemsBtn.setAttribute('aria-selected', String(isItems));
    }
    if (tabPropsBtn) {
      tabPropsBtn.classList.toggle('is-active', !isItems);
      tabPropsBtn.setAttribute('aria-selected', String(!isItems));
    }
    if (itemsPaneEl) itemsPaneEl.hidden = !isItems;
    if (propsPaneEl) propsPaneEl.hidden = isItems;
    if (searchWrapEl) searchWrapEl.hidden = !isItems;
  }

  function renderCategoryTabs() {
    if (!invCatsEl) return;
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
        renderCategoryTabs();
        renderTray();
      });
      invCatsEl.append(tab);
    }
  }

  function renderTray() {
    if (!trayEl || !draftSlots) return;
    const cfg = draftSlots[selectedKey];
    const q = invQuery.trim().toLowerCase();
    const list = desk.CATALOG.filter(obj => {
      if (activeInvGroup !== '전체' && obj.group !== activeInvGroup) return false;
      if (!q) return true;
      return obj.label.toLowerCase().includes(q)
        || obj.group.toLowerCase().includes(q)
        || obj.id.toLowerCase().includes(q)
        || (obj.keywords && obj.keywords.toLowerCase().includes(q));
    });

    if (invCountEl) {
      invCountEl.textContent = q || activeInvGroup !== '전체'
        ? `${list.length}/${desk.CATALOG.length}`
        : `${desk.CATALOG.length}`;
    }

    trayEl.innerHTML = '';
    if (!list.length) {
      const empty = document.createElement('div');
      empty.className = 'sd-tray-empty';
      empty.textContent = '일치하는 소품이 없습니다.';
      trayEl.append(empty);
      return;
    }

    const frag = document.createDocumentFragment();
    for (const obj of list) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'sd-item-card';
      if (cfg && cfg.object === obj.id) card.classList.add('is-picked');
      card.dataset.objId = obj.id;
      card.title = `${obj.label} · 클릭 또는 책장으로 드래그`;

      const thumb = document.createElement('span');
      thumb.className = 'sd-item-thumb';
      thumb.innerHTML = getThumbSvg(obj);

      const lbl = document.createElement('span');
      lbl.className = 'sd-item-label';
      lbl.textContent = obj.label;

      card.append(thumb, lbl);
      attachTrayCardPointer(card, obj);
      frag.append(card);
    }
    trayEl.append(frag);
  }

  function renderSelectedProps() {
    if (!draftSlots) return;
    const cfg = draftSlots[selectedKey];
    if (slotBadgeEl) slotBadgeEl.textContent = getSlotLabel(selectedKey);
    if (mobGroupLabelEl) {
      const grp = desk.MOBILE_GROUPS[mobileGroup];
      mobGroupLabelEl.textContent = `${grp.label} (${mobileGroup + 1}/4)`;
    }
    if (clearSlotBtn) clearSlotBtn.disabled = !cfg;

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
          dirty = true;
          desk.applySlots(draftSlots);
          renderSelectedProps();
        });
        accentRowEl.append(sw);
      }
    }

    const disabled = !cfg;
    if (nameInput) { nameInput.value = cfg ? cfg.name : ''; nameInput.disabled = disabled; }
    if (hrefInput) { hrefInput.value = cfg ? cfg.href : ''; hrefInput.disabled = disabled; }
    if (noteInput) { noteInput.value = cfg ? cfg.note : ''; noteInput.disabled = disabled; }
  }

  function renderDockUI() {
    syncDockTab();
    renderCategoryTabs();
    renderTray();
    renderSelectedProps();
  }

  /* ── 배치 & 슬롯 조작 헬퍼 ──────────────────────────────────────────── */
  function selectSlot(slotKey) {
    selectedKey = slotKey;
    desk.setDecoratorState({ selectedKey });
    renderSelectedProps();
    // 하단 트레이의 선택 표시만 빠르게 동기화
    const curObj = draftSlots && draftSlots[selectedKey] ? draftSlots[selectedKey].object : null;
    if (trayEl) {
      for (const card of trayEl.querySelectorAll('.sd-item-card')) {
        card.classList.toggle('is-picked', card.dataset.objId === curObj);
      }
    }
  }

  function placeObjectInSlot(slotKey, obj) {
    if (!draftSlots || !slotKey || !obj) return;
    const prev = draftSlots[slotKey];
    draftSlots[slotKey] = {
      id: (prev && prev.id) || `slot-${slotKey}`,
      object: obj.id,
      name: prev ? prev.name : '',
      href: prev ? prev.href : '',
      note: prev ? prev.note : '',
      accent: obj.accent
    };
    selectedKey = slotKey;
    dirty = true;
    desk.setDecoratorState({ selectedKey, hoverKey: null });
    desk.applySlots(draftSlots);
    setHudStatus(`${getSlotLabel(slotKey)}에 '${obj.label}' 배치됨 · 저장을 눌러 확정하세요`);
    renderSelectedProps();
    if (trayEl) {
      for (const card of trayEl.querySelectorAll('.sd-item-card')) {
        card.classList.toggle('is-picked', card.dataset.objId === obj.id);
      }
    }
  }

  function moveOrSwapSlot(fromKey, toKey) {
    if (!draftSlots || !fromKey || !toKey || fromKey === toKey) return;
    const tmp = draftSlots[fromKey];
    draftSlots[fromKey] = draftSlots[toKey];
    draftSlots[toKey] = tmp;
    selectedKey = toKey;
    dirty = true;
    desk.setDecoratorState({ selectedKey, hoverKey: null });
    desk.applySlots(draftSlots);
    setHudStatus(`${getSlotLabel(fromKey)} ↔ ${getSlotLabel(toKey)} 이동됨 · 저장을 눌러 확정하세요`);
    renderSelectedProps();
  }

  function clearSlot(slotKey) {
    if (!draftSlots || !draftSlots[slotKey]) return;
    draftSlots[slotKey] = null;
    selectedKey = slotKey;
    dirty = true;
    desk.setDecoratorState({ selectedKey, hoverKey: null });
    desk.applySlots(draftSlots);
    setHudStatus(`${getSlotLabel(slotKey)} 칸을 비웠습니다 · 저장을 눌러 확정하세요`);
    renderSelectedProps();
    if (trayEl) {
      for (const card of trayEl.querySelectorAll('.sd-item-card')) {
        card.classList.remove('is-picked');
      }
    }
  }

  /* ── 실시간 드래그 & 드롭 엔진 (PC 마우스 + 모바일 터치 공용) ────────── */
  let drag = null;

  function showDragGhost(objId, accent, label, x, y, isTouch) {
    if (!dragGhostEl) return;
    if (dragPreviewEl) dragPreviewEl.innerHTML = desk.renderPreviewSvg(objId, accent);
    if (dragLabelEl) dragLabelEl.textContent = label;
    dragGhostEl.hidden = false;
    moveDragGhost(x, y, isTouch);
  }

  function moveDragGhost(x, y, isTouch) {
    if (!dragGhostEl) return;
    const offsetY = isTouch ? 48 : 16;
    dragGhostEl.style.left = `${x}px`;
    dragGhostEl.style.top = `${y - offsetY}px`;
  }

  function endDragVisuals() {
    if (dragGhostEl) {
      dragGhostEl.hidden = true;
      dragGhostEl.classList.remove('is-over-slot', 'is-over-remove');
    }
    if (dockEl) dockEl.classList.remove('is-drop-remove');
    desk.setDecoratorState({ hoverKey: null });
    drag = null;
  }

  function isPointOverDock(x, y) {
    if (!dockEl || dockEl.hidden) return false;
    const r = dockEl.getBoundingClientRect();
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  }

  function handleGlobalPointerMove(e) {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    const isTouch = e.pointerType === 'touch';

    if (!drag.active) {
      if (drag.source === 'tray') {
        if (isTouch) {
          // 모바일 터치: 좌우 스와이프는 인벤토리 가로 스크롤로 양보, 위로 끌어올리면 드래그 시작!
          if (Math.abs(dx) > 10 && Math.abs(dx) >= Math.abs(dy)) {
            drag = null;
            return;
          }
          if (dy < -14 && Math.abs(dy) > Math.abs(dx) * 1.1) {
            drag.active = true;
            showDragGhost(drag.obj.id, drag.obj.accent, drag.obj.label, e.clientX, e.clientY, true);
          } else {
            return;
          }
        } else {
          if (Math.hypot(dx, dy) > 6) {
            drag.active = true;
            showDragGhost(drag.obj.id, drag.obj.accent, drag.obj.label, e.clientX, e.clientY, false);
          } else {
            return;
          }
        }
      } else if (drag.source === 'slot') {
        if (Math.hypot(dx, dy) > 8) {
          drag.active = true;
          showDragGhost(drag.obj.id, drag.accent, drag.label, e.clientX, e.clientY, isTouch);
        } else {
          return;
        }
      }
    }

    if (drag.active) {
      e.preventDefault();
      moveDragGhost(e.clientX, e.clientY, isTouch);
      const hitY = e.clientY - (isTouch ? 34 : 0);
      const slotKey = desk.getSlotKeyAtPoint(e.clientX, hitY);
      const overDock = drag.source === 'slot' && !slotKey && isPointOverDock(e.clientX, e.clientY);

      drag.hoverKey = slotKey;
      drag.overDock = overDock;
      desk.setDecoratorState({ hoverKey: slotKey });

      if (dragGhostEl) {
        dragGhostEl.classList.toggle('is-over-slot', Boolean(slotKey));
        dragGhostEl.classList.toggle('is-over-remove', overDock);
      }
      if (dragLabelEl) {
        dragLabelEl.textContent = overDock
          ? '놓아서 비우기'
          : (slotKey ? `${getSlotLabel(slotKey)}에 놓기` : drag.label);
      }
      if (dockEl) dockEl.classList.toggle('is-drop-remove', overDock);
    }
  }

  function handleGlobalPointerUp(e) {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const current = drag;
    const wasActive = current.active;
    const hoverKey = current.hoverKey;
    const overDock = current.overDock;
    endDragVisuals();

    if (!wasActive) {
      // 드래그가 아닌 가벼운 탭/클릭 동작
      if (current.source === 'tray') {
        placeObjectInSlot(selectedKey, current.obj);
      } else if (current.source === 'slot') {
        selectSlot(current.fromKey);
      }
      return;
    }

    if (current.source === 'tray' && hoverKey) {
      placeObjectInSlot(hoverKey, current.obj);
    } else if (current.source === 'slot') {
      if (hoverKey && hoverKey !== current.fromKey) {
        moveOrSwapSlot(current.fromKey, hoverKey);
      } else if (overDock) {
        clearSlot(current.fromKey);
      }
    }
  }

  window.addEventListener('pointermove', handleGlobalPointerMove, { passive: false });
  window.addEventListener('pointerup', handleGlobalPointerUp);
  window.addEventListener('pointercancel', () => { if (drag) endDragVisuals(); });

  function attachTrayCardPointer(card, obj) {
    card.addEventListener('dragstart', e => e.preventDefault());
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        placeObjectInSlot(selectedKey, obj);
      }
    });
    card.addEventListener('pointerdown', e => {
      if (!isDecorating || (e.pointerType === 'mouse' && e.button !== 0)) return;
      drag = {
        source: 'tray',
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        active: false,
        obj,
        label: obj.label,
        hoverKey: null,
        overDock: false
      };
    });
  }

  // 실제 책장 SVG 위 슬롯 클릭(선택) 및 드래그(자리 이동 / 아래 독으로 끌어 비우기)
  const svgEl = desk.getSvg();
  if (svgEl) {
    svgEl.addEventListener('pointerdown', e => {
      if (!isDecorating || (e.pointerType === 'mouse' && e.button !== 0)) return;
      const slotEl = e.target.closest('.decor-slot[data-slot-key]');
      if (!slotEl) return;
      const slotKey = slotEl.dataset.slotKey;
      const cfg = draftSlots && draftSlots[slotKey];
      if (!cfg) {
        selectSlot(slotKey);
        return;
      }
      const cat = desk.CATALOG.find(o => o.id === cfg.object) || { id: cfg.object, label: cfg.object, accent: cfg.accent };
      drag = {
        source: 'slot',
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        active: false,
        fromKey: slotKey,
        obj: cat,
        accent: cfg.accent || cat.accent,
        label: cfg.name || cat.label,
        hoverKey: null,
        overDock: false
      };
    });
  }

  // PC 마우스 휠로 하단 가로 인벤토리 바 편하게 스크롤
  if (trayEl) {
    trayEl.addEventListener('wheel', e => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        trayEl.scrollLeft += e.deltaY;
      }
    }, { passive: false });
  }

  /* ── 컨트롤 이벤트 바인딩 ───────────────────────────────────────────── */
  if (tabItemsBtn) {
    tabItemsBtn.addEventListener('click', () => {
      activeDockTab = 'items';
      syncDockTab();
    });
  }
  if (tabPropsBtn) {
    tabPropsBtn.addEventListener('click', () => {
      activeDockTab = 'props';
      syncDockTab();
      renderSelectedProps();
    });
  }

  if (invSearchInput) {
    invSearchInput.addEventListener('input', () => {
      invQuery = invSearchInput.value;
      renderTray();
    });
  }

  function shiftMobileGroup(delta) {
    mobileGroup = (mobileGroup + delta + desk.MOBILE_GROUPS.length) % desk.MOBILE_GROUPS.length;
    const grp = desk.MOBILE_GROUPS[mobileGroup];
    if (!grp.slots.includes(selectedKey)) {
      selectedKey = grp.slots[0];
    }
    desk.setDecoratorState({ mobileGroup, selectedKey });
    renderSelectedProps();
  }
  if (mobPrevBtn) mobPrevBtn.addEventListener('click', () => shiftMobileGroup(-1));
  if (mobNextBtn) mobNextBtn.addEventListener('click', () => shiftMobileGroup(1));

  if (clearSlotBtn) clearSlotBtn.addEventListener('click', () => clearSlot(selectedKey));

  function bindPropField(el, field) {
    if (!el) return;
    el.addEventListener('input', () => {
      if (!draftSlots || !draftSlots[selectedKey]) return;
      draftSlots[selectedKey][field] = el.value;
      dirty = true;
      desk.applySlots(draftSlots);
    });
  }
  bindPropField(nameInput, 'name');
  bindPropField(hrefInput, 'href');
  bindPropField(noteInput, 'note');

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (!confirm('책장 배치를 처음 기본 구성으로 되돌릴까요?')) return;
      draftSlots = desk.getDefaultSlots();
      dirty = true;
      desk.applySlots(draftSlots);
      setHudStatus('기본 배치로 되돌렸습니다 · 저장을 눌러 확정하세요');
      renderSelectedProps();
      renderTray();
    });
  }

  if (cancelBtn) {
    cancelBtn.addEventListener('click', () => {
      if (dirty && !confirm('저장하지 않은 변경을 취소하고 나갈까요?')) return;
      exitDecoratingMode(true);
    });
  }

  if (saveBtn) {
    saveBtn.addEventListener('click', async () => {
      if (!draftSlots) return;
      saveBtn.disabled = true;
      const prev = saveBtn.textContent;
      saveBtn.textContent = '저장 중...';
      setHudStatus('책장 배치를 저장하는 중...');
      try {
        await auth.sbFetch('rpc/studio_save_shelf', {
          method: 'POST',
          body: JSON.stringify({ p_slots: draftSlots })
        }, true);
        originalSlots = JSON.parse(JSON.stringify(draftSlots));
        dirty = false;
        desk.applySlots(originalSlots);
        setHudStatus('저장 완료! 모든 방문객에게 바로 반영됩니다.');
        setTimeout(() => {
          if (isDecorating && !dirty) exitDecoratingMode(false);
        }, 700);
      } catch (err) {
        setHudStatus(`저장 실패: ${err.message}`, true);
      } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = prev;
      }
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      auth.logout();
      exitDecoratingMode(true);
    });
  }

  /* ── 1단계 비밀번호 → 2단계 이메일 OTP 로그인 ───────────────────────── */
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
      setAuthMsg(`1단계 통과! ${masked} 메일함으로 보낸 로그인 링크를 클릭하면 자동 인증됩니다.`);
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
      enterDecoratingMode();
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

  if (settingsBtn) settingsBtn.addEventListener('click', openStudioSettings);
  if (authCloseBtn) authCloseBtn.addEventListener('click', closeAuthGate);
  authModal.addEventListener('click', e => {
    if (e.target === authModal) closeAuthGate();
  });

  addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (isDecorating) {
        if (!dirty || confirm('저장하지 않은 변경을 취소하고 나갈까요?')) exitDecoratingMode(true);
      } else if (!authModal.hidden) {
        closeAuthGate();
      } else if (noteModal && !noteModal.hidden) {
        closeStudioNote();
      }
    }
  });

  auth.onChange(({ isOwner }) => {
    if (settingsBtn) settingsBtn.classList.toggle('is-owner', isOwner);
    if (!isOwner && isDecorating) exitDecoratingMode(true);
  });
})();
