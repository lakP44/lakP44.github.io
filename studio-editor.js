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

  // ── 1-B) 방문객용 전용 「내 서재 책 리스트」 모달 ────────────────────────
  const booksModal = document.getElementById('studioBooksModal');
  const sbCloseBtn = document.getElementById('sbCloseBtn');
  const sbEditBtn = document.getElementById('sbEditBtn');
  const sbTitleEl = document.getElementById('sbTitle');
  const sbCountEl = document.getElementById('sbCount');
  const sbIntroEl = document.getElementById('sbIntro');
  const sbShelfBoxEl = document.getElementById('sbShelfBox');
  const sbShelfVisualEl = document.getElementById('sbShelfVisual');
  const sbBookListEl = document.getElementById('sbBookList');
  let activeBookshelfItem = null;

  function spineInkColor(hex) {
    const clean = String(hex || '#8f3d32').replace('#', '');
    if (clean.length !== 6) return '#fff8ec';
    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return lum > 0.56 ? '#1f1712' : '#fff8ec';
  }

  function safeBookLink(url) {
    const u = String(url || '').trim();
    if (/^(https?:\/\/|\/)/i.test(u)) return u;
    return '';
  }

  function openStudioBookshelf(item, initialIdx = null) {
    if (!booksModal || !item) return;
    activeBookshelfItem = item;
    if (sbEditBtn) sbEditBtn.hidden = !(auth && auth.isOwner());
    const books = Array.isArray(item.books) ? item.books : [];
    if (sbTitleEl) sbTitleEl.textContent = item.name || '내 서재 책꽂이';
    if (sbCountEl) sbCountEl.textContent = `${books.length}권`;
    if (sbIntroEl) {
      const intro = String(item.note || '').trim();
      sbIntroEl.textContent = intro;
      sbIntroEl.hidden = !intro;
    }

    if (sbShelfBoxEl) sbShelfBoxEl.hidden = books.length === 0;
    if (sbShelfVisualEl) sbShelfVisualEl.innerHTML = '';
    if (sbBookListEl) sbBookListEl.innerHTML = '';

    const spines = [];
    const cards = [];

    function highlightBook(idx, scrollCard) {
      spines.forEach((sp, i) => sp.classList.toggle('is-active', i === idx));
      cards.forEach((cd, i) => cd.classList.toggle('is-highlighted', i === idx));
      if (scrollCard && cards[idx]) {
        cards[idx].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      if (!scrollCard && spines[idx]) {
        spines[idx].scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
      }
    }

    if (!books.length) {
      if (sbBookListEl) {
        const empty = document.createElement('div');
        empty.className = 'gb-empty';
        empty.textContent = '아직 꽂아둔 책이 없습니다. 주인장이 곧 좋아하는 책들을 채워둘 예정이에요!';
        sbBookListEl.append(empty);
      }
    } else {
      books.forEach((b, idx) => {
        // 상단 큰 책꽂이 세로 책등
        if (sbShelfVisualEl) {
          const sp = document.createElement('button');
          sp.type = 'button';
          sp.className = 'sb-spine';
          const titleLen = String(b.title || '').trim().length;
          const baseH = 132 + ((idx * 17 + titleLen * 7) % 24);
          const extraH = Math.min(34, Math.max(0, (titleLen - 6) * 2.8));
          const h = Math.round(baseH + extraH);
          sp.style.height = `${h}px`;
          sp.style.background = b.color || '#8f3d32';
          sp.style.color = spineInkColor(b.color);
          sp.title = b.author ? `${b.title} — ${b.author}` : b.title;

          const st = document.createElement('span');
          st.className = 'sb-spine-title';
          st.textContent = b.title;
          sp.append(st);

          sp.addEventListener('click', () => highlightBook(idx, true));
          spines.push(sp);
          sbShelfVisualEl.append(sp);
        }

        // 하단 책 리스트 카드
        if (sbBookListEl) {
          const card = document.createElement('article');
          card.className = 'sb-card';

          const bar = document.createElement('span');
          bar.className = 'sb-card-bar';
          bar.style.background = b.color || '#8f3d32';

          const main = document.createElement('div');
          main.className = 'sb-card-main';

          const head = document.createElement('div');
          head.className = 'sb-card-head';

          const title = document.createElement('strong');
          title.className = 'sb-card-title';
          title.textContent = `${String(idx + 1).padStart(2, '0')}. ${b.title}`;
          head.append(title);

          if (b.author) {
            const author = document.createElement('span');
            author.className = 'sb-card-author';
            author.textContent = b.author;
            head.append(author);
          }
          main.append(head);

          if (b.comment) {
            const cmt = document.createElement('p');
            cmt.className = 'sb-card-comment';
            cmt.textContent = b.comment;
            main.append(cmt);
          }

          const href = safeBookLink(b.link);
          if (href) {
            const a = document.createElement('a');
            a.className = 'sb-card-link';
            a.href = href;
            if (/^https?:\/\//i.test(href)) {
              a.target = '_blank';
              a.rel = 'noopener noreferrer';
            }
            a.textContent = '관련 링크 보기 ↗';
            a.addEventListener('click', e => e.stopPropagation());
            main.append(a);
          }

          card.append(bar, main);
          card.addEventListener('click', () => highlightBook(idx, false));
          cards.push(card);
          sbBookListEl.append(card);
        }
      });
    }

    booksModal.hidden = false;
    booksModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('gb-open');

    // 긴 책 제목은 잘리지 않도록 세로 책등 높이에 맞춰 폰트 크기를 자동 축소 (15~20자 이상도 커버)
    const fitModalSpines = () => {
      spines.forEach(sp => {
        const st = sp.querySelector('.sb-spine-title');
        if (!st) return;
        const avail = Math.max(40, sp.clientHeight - 21);
        let fs = 13.5;
        st.style.maxHeight = 'none';
        st.style.fontSize = `${fs}px`;
        st.style.letterSpacing = '';
        const naturalH = st.scrollHeight;
        if (naturalH > avail) {
          fs = Math.max(6, Math.floor((fs * (avail / naturalH)) * 2) / 2);
          st.style.fontSize = `${fs}px`;
          if (fs <= 9.5) st.style.letterSpacing = '-0.02em';
          else if (fs <= 11.5) st.style.letterSpacing = '0px';
          while (st.scrollHeight > avail && fs > 6) {
            fs = Math.round((fs - 0.5) * 10) / 10;
            st.style.fontSize = `${fs}px`;
          }
        }
        st.style.maxHeight = '';
      });
    };
    fitModalSpines();
    requestAnimationFrame(() => {
      booksModal.classList.add('is-open');
      fitModalSpines();
    });
    if (typeof initialIdx === 'number' && initialIdx >= 0 && initialIdx < books.length) {
      setTimeout(() => highlightBook(initialIdx, true), 90);
    }
    setTimeout(() => { if (sbCloseBtn) sbCloseBtn.focus(); }, 60);
  }

  function closeStudioBookshelf() {
    if (!booksModal) return;
    booksModal.classList.remove('is-open');
    booksModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('gb-open');
    setTimeout(() => {
      if (!booksModal.classList.contains('is-open')) booksModal.hidden = true;
    }, 240);
  }

  window.openStudioBookshelf = openStudioBookshelf;
  if (sbCloseBtn) sbCloseBtn.addEventListener('click', closeStudioBookshelf);
  if (booksModal) {
    booksModal.addEventListener('click', e => {
      if (e.target === booksModal) closeStudioBookshelf();
    });
  }

  // ── 2) 주인장 2단계 인증 게이트 & 실시간 게임형 책장 꾸미기 모드 ──────────
  const settingsBtn = document.getElementById('studioSettingsBtn');
  const authModal = document.getElementById('studioSettingsModal');
  const authCloseBtn = document.getElementById('ssCloseBtn');
  const passInput = document.getElementById('ssPassInput');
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
  const deskSwitcherEl = document.getElementById('sdDeskSwitcher');
  const tabItemsBtn = document.getElementById('sdTabItems');
  const tabPropsBtn = document.getElementById('sdTabProps');
  const editBooksBtn = document.getElementById('sdEditBooksBtn');
  const bookColSelect = document.getElementById('sdBookColSelect');
  const searchWrapEl = document.getElementById('sdSearchWrap');

  const bookEditorModal = document.getElementById('studioBookEditorModal');
  const sbeCloseBtn = document.getElementById('sbeCloseBtn');
  const sbeDoneBtn = document.getElementById('sbeDoneBtn');
  const sbeFooterStatusEl = document.getElementById('sbeFooterStatus');
  const sbeLibChipsEl = document.getElementById('sbeLibChips');
  const sbeNewColBtn = document.getElementById('sbeNewColBtn');
  const sbeDelColBtn = document.getElementById('sbeDelColBtn');
  const sbeShelfNameInput = document.getElementById('sbeShelfName');
  const sbeCountEl = document.getElementById('sbeCount');
  const sbeForm = document.getElementById('sbeForm');
  const sbeTitleInput = document.getElementById('sbeBookTitle');
  const sbeAuthorInput = document.getElementById('sbeBookAuthor');
  const sbeColorsEl = document.getElementById('sbeColors');
  const sbeCustomColor = document.getElementById('sbeCustomColor');
  const sbeCommentInput = document.getElementById('sbeBookComment');
  const sbeLinkInput = document.getElementById('sbeBookLink');
  const sbeCancelEditBtn = document.getElementById('sbeCancelEditBtn');
  const sbeSubmitBtn = document.getElementById('sbeSubmitBtn');
  const sbeListEl = document.getElementById('sbeList');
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
  const inWorksInput = document.getElementById('sdItemInWorks');
  const worksFieldsEl = document.getElementById('sdWorksFields');
  const worksHintEl = document.getElementById('sdWorksHint');
  const catChipsEl = document.getElementById('sdCatChips');
  const categoryInput = document.getElementById('sdItemCategory');
  const descInput = document.getElementById('sdItemDesc');

  const dragGhostEl = document.getElementById('studioDragGhost');
  const dragPreviewEl = document.getElementById('sdDragPreview');
  const dragLabelEl = document.getElementById('sdDragLabel');

  if (!authModal || !hudEl || !dockEl || !desk || !auth) return;

  const ACCENTS = [
    '#d69952', '#b84a35', '#cf6a52', '#2dd4bf',
    '#538679', '#688c75', '#3d5b78', '#7c659c'
  ];

  const BOOK_COLORS = [
    '#8f3d32', '#b85a42', '#d9964e', '#c9a64c',
    '#5c7a56', '#3d6355', '#2dd4bf', '#355c7d',
    '#28384c', '#6c5178', '#78523d', '#e8dec9',
    '#e3b2a3', '#2e343b'
  ];
  const MAX_BOOKS_PER_SHELF = 30;
  let editingBookIdx = -1;
  let selectedBookColor = BOOK_COLORS[0];
  let isDirectBookEdit = false;
  let directBackupSlots = null;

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

      if (desk.WIDE_ROW_OBJECTS && desk.WIDE_ROW_OBJECTS.has(obj.id)) {
        const tag = document.createElement('span');
        tag.className = 'sd-wide-tag';
        tag.textContent = '2칸';
        card.append(tag);
      }

      card.append(thumb, lbl);
      attachTrayCardPointer(card, obj);
      frag.append(card);
    }
    trayEl.append(frag);
  }

  function renderWorkCategoryChips(cfg) {
    if (!catChipsEl || !desk.getWorkCategories) return;
    catChipsEl.innerHTML = '';
    const cats = desk.getWorkCategories(draftSlots);
    if (!cats.length) return;
    const lbl = document.createElement('span');
    lbl.className = 'sd-cat-label';
    lbl.textContent = '기존 카테고리:';
    catChipsEl.append(lbl);
    const cur = String((cfg && cfg.category) || '').trim().toLowerCase();
    for (const cat of cats) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sd-cat-chip' + (cur && cur === cat.toLowerCase() ? ' is-active' : '');
      btn.textContent = cat;
      btn.addEventListener('click', () => {
        if (!draftSlots || !draftSlots[selectedKey]) return;
        draftSlots[selectedKey].category = cat;
        if (categoryInput) categoryInput.value = cat;
        dirty = true;
        desk.applySlots(draftSlots);
        renderWorkCategoryChips(draftSlots[selectedKey]);
      });
      catChipsEl.append(btn);
    }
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

    if (deskSwitcherEl) {
      const isDeskSel = Boolean(desk.DESK_SLOT_KEYS && desk.DESK_SLOT_KEYS.includes(selectedKey));
      deskSwitcherEl.hidden = !isDeskSel;
      if (isDeskSel) {
        for (const btn of deskSwitcherEl.querySelectorAll('[data-desk-key]')) {
          btn.classList.toggle('is-active', btn.dataset.deskKey === selectedKey);
        }
      }
    }

    const isBookSlot = Boolean(cfg && desk.BOOKSHELF_OBJECTS && desk.BOOKSHELF_OBJECTS.has(cfg.object));
    if (bookColSelect) {
      bookColSelect.hidden = !isBookSlot;
      if (isBookSlot) renderDockBookColSelect(cfg);
    }
    if (editBooksBtn) {
      editBooksBtn.hidden = !isBookSlot;
      if (isBookSlot) {
        const cnt = getSlotBooks(cfg).length;
        editBooksBtn.textContent = `📚 책 관리 (${cnt})`;
      }
    }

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

    const isStaticWork = Boolean(cfg && desk.isStaticWorkSlot && desk.isStaticWorkSlot(cfg));
    const showInWorks = Boolean(cfg && (cfg.showInWorks || isStaticWork));
    if (inWorksInput) {
      inWorksInput.checked = showInWorks;
      inWorksInput.disabled = disabled || isStaticWork;
    }
    if (worksFieldsEl) {
      worksFieldsEl.hidden = !cfg || isStaticWork || !cfg.showInWorks;
      if (!worksFieldsEl.hidden) renderWorkCategoryChips(cfg);
    }
    if (categoryInput) {
      categoryInput.value = cfg && cfg.category ? cfg.category : '';
      categoryInput.disabled = disabled || isStaticWork;
    }
    if (descInput) {
      descInput.value = cfg && cfg.desc ? cfg.desc : '';
      descInput.disabled = disabled || isStaticWork;
    }
    if (worksHintEl) {
      if (!cfg) {
        worksHintEl.hidden = true;
      } else if (isStaticWork) {
        worksHintEl.textContent = '기본 Works에 이미 등록된 프로젝트입니다';
        worksHintEl.hidden = false;
      } else if (cfg.showInWorks && (!cfg.name.trim() || !cfg.href.trim())) {
        worksHintEl.textContent = '이름표와 링크 URL을 입력하면 Works 카드에 나타납니다';
        worksHintEl.hidden = false;
      } else {
        worksHintEl.hidden = true;
      }
    }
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
    let targetKey = slotKey;
    const isDeskSlot = Boolean(desk.DESK_SLOT_KEYS && desk.DESK_SLOT_KEYS.includes(slotKey));
    const isWideObj = Boolean(desk.WIDE_ROW_OBJECTS && desk.WIDE_ROW_OBJECTS.has(obj.id));
    if (isWideObj && isDeskSlot) {
      setHudStatus('와이드 책꽂이(2칸)는 책장 칸에만 배치할 수 있어요!', true);
      return;
    }
    if (isWideObj) {
      const bayPrefix = slotKey.slice(0, slotKey.lastIndexOf('-'));
      targetKey = `${bayPrefix}-0`;
      const siblingKey = `${bayPrefix}-1`;
      // 기존에 옆 칸에 책꽂이가 있었으면 그 책 목록·이름 유지
      if (!draftSlots[targetKey] && draftSlots[siblingKey]) {
        draftSlots[targetKey] = draftSlots[siblingKey];
      }
      draftSlots[siblingKey] = null;
    }

    const prev = draftSlots[targetKey];
    const isTargetBookshelf = Boolean(desk.BOOKSHELF_OBJECTS && desk.BOOKSHELF_OBJECTS.has(obj.id));
    const preserveBooks = Boolean(prev && Array.isArray(prev.books) && prev.books.length && isTargetBookshelf);
    const preserveCol = Boolean(prev && prev.collectionId && isTargetBookshelf);
    const nextEntry = {
      id: (prev && prev.id) || `slot-${targetKey}`,
      object: obj.id,
      name: prev ? prev.name : '',
      href: prev ? prev.href : '',
      note: prev ? prev.note : '',
      accent: obj.accent
    };
    if (prev && prev.showInWorks) nextEntry.showInWorks = true;
    if (prev && prev.category) nextEntry.category = prev.category;
    if (prev && prev.desc) nextEntry.desc = prev.desc;
    if (preserveCol) nextEntry.collectionId = prev.collectionId;
    if (preserveBooks) nextEntry.books = prev.books;
    draftSlots[targetKey] = nextEntry;

    selectedKey = targetKey;
    dirty = true;
    desk.setDecoratorState({ selectedKey, hoverKey: null });
    desk.applySlots(draftSlots);
    const hint = (desk.BOOKSHELF_OBJECTS && desk.BOOKSHELF_OBJECTS.has(obj.id))
      ? ` · 아래 '📚 책 관리'에서 좋아하는 책들을 꽂아보세요!`
      : ' · 저장을 눌러 확정하세요';
    setHudStatus(`${getSlotLabel(targetKey)}에 '${obj.label}' 배치됨${hint}`);
    renderSelectedProps();
    if (trayEl) {
      for (const card of trayEl.querySelectorAll('.sd-item-card')) {
        card.classList.toggle('is-picked', card.dataset.objId === obj.id);
      }
    }
  }

  function moveOrSwapSlot(fromKey, toKey) {
    if (!draftSlots || !fromKey || !toKey || fromKey === toKey) return;
    const src = draftSlots[fromKey];
    let destKey = toKey;
    const destIsDesk = Boolean(desk.DESK_SLOT_KEYS && desk.DESK_SLOT_KEYS.includes(toKey));
    if (src && desk.WIDE_ROW_OBJECTS && desk.WIDE_ROW_OBJECTS.has(src.object)) {
      if (destIsDesk) {
        setHudStatus('와이드 책꽂이(2칸)는 책장 칸에만 배치할 수 있어요!', true);
        return;
      }
      const bayPrefix = toKey.slice(0, toKey.lastIndexOf('-'));
      destKey = `${bayPrefix}-0`;
      if (destKey === fromKey) return;
      draftSlots[`${bayPrefix}-1`] = null;
    }
    const tmp = draftSlots[fromKey];
    draftSlots[fromKey] = draftSlots[destKey];
    draftSlots[destKey] = tmp;
    selectedKey = destKey;
    dirty = true;
    desk.setDecoratorState({ selectedKey, hoverKey: null });
    desk.applySlots(draftSlots);
    setHudStatus(`${getSlotLabel(fromKey)} ↔ ${getSlotLabel(destKey)} 이동됨 · 저장을 눌러 확정하세요`);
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

  if (deskSwitcherEl) {
    deskSwitcherEl.addEventListener('click', e => {
      const btn = e.target.closest('[data-desk-key]');
      if (!btn) return;
      selectSlot(btn.dataset.deskKey);
    });
  }

  if (clearSlotBtn) clearSlotBtn.addEventListener('click', () => clearSlot(selectedKey));

  function updateWorksHintState() {
    if (!draftSlots) return;
    const cfg = draftSlots[selectedKey];
    const isStaticWork = Boolean(cfg && desk.isStaticWorkSlot && desk.isStaticWorkSlot(cfg));
    if (inWorksInput) {
      inWorksInput.checked = Boolean(cfg && (cfg.showInWorks || isStaticWork));
      inWorksInput.disabled = !cfg || isStaticWork;
    }
    if (worksFieldsEl) {
      worksFieldsEl.hidden = !cfg || isStaticWork || !cfg.showInWorks;
      if (!worksFieldsEl.hidden) renderWorkCategoryChips(cfg);
    }
    if (worksHintEl) {
      if (!cfg) {
        worksHintEl.hidden = true;
      } else if (isStaticWork) {
        worksHintEl.textContent = '기본 Works에 이미 등록된 프로젝트입니다';
        worksHintEl.hidden = false;
      } else if (cfg.showInWorks && (!String(cfg.name || '').trim() || !String(cfg.href || '').trim())) {
        worksHintEl.textContent = '이름표와 링크 URL을 입력하면 Works 카드에 나타납니다';
        worksHintEl.hidden = false;
      } else {
        worksHintEl.hidden = true;
      }
    }
  }

  function bindPropField(el, field) {
    if (!el) return;
    el.addEventListener('input', () => {
      if (!draftSlots || !draftSlots[selectedKey]) return;
      draftSlots[selectedKey][field] = el.value;
      dirty = true;
      desk.applySlots(draftSlots);
      if (field === 'name' || field === 'href') updateWorksHintState();
    });
  }
  bindPropField(nameInput, 'name');
  bindPropField(hrefInput, 'href');
  bindPropField(noteInput, 'note');
  bindPropField(categoryInput, 'category');
  bindPropField(descInput, 'desc');

  if (categoryInput) {
    categoryInput.addEventListener('input', () => {
      if (!catChipsEl || !draftSlots || !draftSlots[selectedKey]) return;
      const cur = String(categoryInput.value || '').trim().toLowerCase();
      for (const chip of catChipsEl.querySelectorAll('.sd-cat-chip')) {
        chip.classList.toggle('is-active', Boolean(cur && chip.textContent.toLowerCase() === cur));
      }
    });
    categoryInput.addEventListener('change', () => {
      if (!draftSlots || !draftSlots[selectedKey]) return;
      renderWorkCategoryChips(draftSlots[selectedKey]);
    });
  }

  if (inWorksInput) {
    inWorksInput.addEventListener('change', () => {
      if (!draftSlots || !draftSlots[selectedKey]) return;
      if (inWorksInput.checked) draftSlots[selectedKey].showInWorks = true;
      else delete draftSlots[selectedKey].showInWorks;
      dirty = true;
      desk.applySlots(draftSlots);
      renderSelectedProps();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (!confirm('책장 배치를 처음 기본 구성으로 되돌릴까요? (저장된 책 모음 보관함은 유지됩니다)')) return;
      const savedLib = draftSlots && Array.isArray(draftSlots._bookLibrary)
        ? JSON.parse(JSON.stringify(draftSlots._bookLibrary))
        : [];
      draftSlots = desk.getDefaultSlots();
      if (savedLib.length) draftSlots._bookLibrary = savedLib;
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

  /* ── 공용 책 모음 보관함 + 주인장 전용 책꽂이 책 관리 에디터 ──────────── */
  function ensureBookLibrary() {
    if (!draftSlots) return [];
    if (!Array.isArray(draftSlots._bookLibrary)) draftSlots._bookLibrary = [];
    return draftSlots._bookLibrary;
  }

  function findCollectionById(colId) {
    if (!colId) return null;
    return ensureBookLibrary().find(c => c.id === colId) || null;
  }

  function getSlotBooks(cfg) {
    if (!cfg) return [];
    const col = findCollectionById(cfg.collectionId);
    if (col && Array.isArray(col.books)) return col.books;
    return Array.isArray(cfg.books) ? cfg.books : [];
  }

  function syncLibraryToAllDraftSlots() {
    if (!draftSlots) return;
    const lib = ensureBookLibrary();
    const byId = new Map(lib.map(c => [c.id, c]));
    for (const m of desk.SLOT_META) {
      const s = draftSlots[m.key];
      if (!s || !s.collectionId) continue;
      const col = byId.get(s.collectionId);
      if (col) {
        s.books = col.books.map(b => ({ ...b }));
      } else {
        delete s.collectionId;
        delete s.books;
      }
    }
  }

  function ensureActiveCollection(defaultName) {
    const cfg = draftSlots && draftSlots[selectedKey];
    if (!cfg) return null;
    const lib = ensureBookLibrary();
    let col = findCollectionById(cfg.collectionId);
    if (!col) {
      const id = `col-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
      const fallbackName = String(cfg.name || defaultName || '').trim()
        || (lib.length === 0 ? '인생책' : `책 모음 ${lib.length + 1}`);
      col = {
        id,
        name: fallbackName.slice(0, 28),
        books: Array.isArray(cfg.books) ? cfg.books.map(b => ({ ...b })) : []
      };
      lib.push(col);
      cfg.collectionId = col.id;
      if (!cfg.name) cfg.name = col.name;
    }
    return col;
  }

  function linkCollectionToSelectedSlot(colId) {
    const cfg = draftSlots && draftSlots[selectedKey];
    if (!cfg) return;
    const prevCol = findCollectionById(cfg.collectionId);
    if (!colId) {
      delete cfg.collectionId;
      cfg.books = [];
      if (prevCol && cfg.name === prevCol.name) cfg.name = '';
    } else {
      const col = findCollectionById(colId);
      if (!col) return;
      cfg.collectionId = col.id;
      cfg.books = col.books.map(b => ({ ...b }));
      if (!cfg.name || (prevCol && cfg.name === prevCol.name)) {
        cfg.name = col.name;
      }
    }
    dirty = true;
    syncLibraryToAllDraftSlots();
    desk.applySlots(draftSlots);
    if (sbeShelfNameInput) sbeShelfNameInput.value = cfg.name || '';
    renderSelectedProps();
    renderBookLibraryUI();
    resetBookForm();
    renderBookManagerList();
  }

  function createNewCollectionForSelectedSlot() {
    const cfg = draftSlots && draftSlots[selectedKey];
    if (!cfg) return;
    const lib = ensureBookLibrary();
    if (lib.length >= 20) {
      alert('책 모음은 최대 20개까지 만들 수 있습니다.');
      return;
    }
    const id = `col-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
    const name = lib.length === 0 ? '인생책' : `책 모음 ${lib.length + 1}`;
    const col = { id, name, books: [] };
    lib.push(col);
    cfg.collectionId = col.id;
    cfg.books = [];
    cfg.name = col.name;
    dirty = true;
    syncLibraryToAllDraftSlots();
    desk.applySlots(draftSlots);
    if (sbeShelfNameInput) {
      sbeShelfNameInput.value = col.name;
      sbeShelfNameInput.focus();
      sbeShelfNameInput.select();
    }
    renderSelectedProps();
    renderBookLibraryUI();
    resetBookForm();
    renderBookManagerList();
  }

  function renderDockBookColSelect(cfg) {
    if (!bookColSelect || !cfg) return;
    const lib = ensureBookLibrary();
    bookColSelect.innerHTML = '';
    const emptyOpt = document.createElement('option');
    emptyOpt.value = '';
    emptyOpt.textContent = lib.length ? '책 모음 선택 (비움)' : '책 모음 없음';
    bookColSelect.append(emptyOpt);
    for (const col of lib) {
      const opt = document.createElement('option');
      opt.value = col.id;
      opt.textContent = `📚 ${col.name} (${col.books.length}권)`;
      bookColSelect.append(opt);
    }
    const newOpt = document.createElement('option');
    newOpt.value = '__new__';
    newOpt.textContent = '+ 새 책 모음 만들기';
    bookColSelect.append(newOpt);
    bookColSelect.value = (cfg.collectionId && findCollectionById(cfg.collectionId)) ? cfg.collectionId : '';
  }

  function renderBookLibraryUI() {
    if (!sbeLibChipsEl) return;
    const cfg = draftSlots && draftSlots[selectedKey];
    const lib = ensureBookLibrary();
    const activeId = cfg && cfg.collectionId ? cfg.collectionId : '';
    sbeLibChipsEl.innerHTML = '';

    if (!lib.length) {
      const empty = document.createElement('span');
      empty.className = 'sd-works-hint';
      empty.textContent = '아래에서 책을 꽂으면 자동으로 보관함에 저장되어 다른 책꽂이에도 바로 끼울 수 있어요.';
      sbeLibChipsEl.append(empty);
    } else {
      for (const col of lib) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sbe-lib-chip' + (col.id === activeId ? ' is-active' : '');
        btn.textContent = `📚 ${col.name} (${col.books.length}권)`;
        btn.title = `'${col.name}' 모음을 이 책꽂이에 연결`;
        btn.addEventListener('click', () => {
          linkCollectionToSelectedSlot(col.id);
          setBookEditorStatus(`'${col.name}' 모음을 이 책꽂이에 연결했습니다.`);
        });
        sbeLibChipsEl.append(btn);
      }
    }

    if (sbeDelColBtn) {
      sbeDelColBtn.hidden = !findCollectionById(activeId);
    }
  }

  function getActiveBooksList(autoCreate = false) {
    const cfg = draftSlots && draftSlots[selectedKey];
    if (!cfg) return [];
    const col = autoCreate ? ensureActiveCollection() : findCollectionById(cfg.collectionId);
    if (col) {
      if (!Array.isArray(col.books)) col.books = [];
      return col.books;
    }
    if (!Array.isArray(cfg.books)) cfg.books = [];
    return cfg.books;
  }

  function renderBookColorSwatches() {
    if (!sbeColorsEl) return;
    sbeColorsEl.innerHTML = '';
    for (const hex of BOOK_COLORS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ss-accent-dot' + (selectedBookColor.toLowerCase() === hex.toLowerCase() ? ' is-selected' : '');
      btn.style.background = hex;
      btn.setAttribute('aria-label', `책등 색 ${hex}`);
      btn.addEventListener('click', () => {
        selectedBookColor = hex;
        if (sbeCustomColor) sbeCustomColor.value = hex;
        renderBookColorSwatches();
      });
      sbeColorsEl.append(btn);
    }
    if (sbeCustomColor) sbeCustomColor.value = selectedBookColor;
  }

  function resetBookForm() {
    editingBookIdx = -1;
    if (sbeTitleInput) sbeTitleInput.value = '';
    if (sbeAuthorInput) sbeAuthorInput.value = '';
    if (sbeCommentInput) sbeCommentInput.value = '';
    if (sbeLinkInput) sbeLinkInput.value = '';
    if (sbeCancelEditBtn) sbeCancelEditBtn.hidden = true;
    if (sbeSubmitBtn) sbeSubmitBtn.textContent = '+ 책 꽂기';
    const books = getActiveBooksList();
    selectedBookColor = BOOK_COLORS[books.length % BOOK_COLORS.length];
    renderBookColorSwatches();
  }

  function renderBookManagerList() {
    const books = getActiveBooksList();
    if (sbeCountEl) sbeCountEl.textContent = `${books.length} / ${MAX_BOOKS_PER_SHELF}`;
    if (!sbeListEl) return;
    sbeListEl.innerHTML = '';
    if (!books.length) {
      const empty = document.createElement('div');
      empty.className = 'sd-tray-empty';
      empty.textContent = '아직 꽂아둔 책이 없습니다. 위에서 좋아하는 책 제목과 책등 색을 골라 추가해 보세요!';
      sbeListEl.append(empty);
      return;
    }

    books.forEach((b, idx) => {
      const row = document.createElement('div');
      row.className = 'sbe-row' + (editingBookIdx === idx ? ' is-editing' : '');

      const sw = document.createElement('span');
      sw.className = 'sbe-swatch';
      sw.style.background = b.color || '#8f3d32';

      const info = document.createElement('div');
      info.className = 'sbe-row-info';
      const t = document.createElement('strong');
      t.className = 'sbe-row-title';
      t.textContent = `${idx + 1}. ${b.title}`;
      const sub = document.createElement('span');
      sub.className = 'sbe-row-sub';
      sub.textContent = [b.author, b.comment].filter(Boolean).join(' · ') || '한줄평 없음';
      info.append(t, sub);

      const acts = document.createElement('div');
      acts.className = 'sbe-row-actions';

      const upBtn = document.createElement('button');
      upBtn.type = 'button';
      upBtn.className = 'sbe-mini-btn';
      upBtn.textContent = '↑';
      upBtn.disabled = idx === 0;
      upBtn.title = '위로 이동';
      upBtn.addEventListener('click', () => {
        [books[idx - 1], books[idx]] = [books[idx], books[idx - 1]];
        dirty = true;
        syncLibraryToAllDraftSlots();
        desk.applySlots(draftSlots);
        renderSelectedProps();
        renderBookLibraryUI();
        renderBookManagerList();
      });

      const dnBtn = document.createElement('button');
      dnBtn.type = 'button';
      dnBtn.className = 'sbe-mini-btn';
      dnBtn.textContent = '↓';
      dnBtn.disabled = idx === books.length - 1;
      dnBtn.title = '아래로 이동';
      dnBtn.addEventListener('click', () => {
        [books[idx + 1], books[idx]] = [books[idx], books[idx + 1]];
        dirty = true;
        syncLibraryToAllDraftSlots();
        desk.applySlots(draftSlots);
        renderSelectedProps();
        renderBookLibraryUI();
        renderBookManagerList();
      });

      const edBtn = document.createElement('button');
      edBtn.type = 'button';
      edBtn.className = 'sbe-mini-btn';
      edBtn.textContent = '수정';
      edBtn.addEventListener('click', () => {
        editingBookIdx = idx;
        if (sbeTitleInput) sbeTitleInput.value = b.title || '';
        if (sbeAuthorInput) sbeAuthorInput.value = b.author || '';
        if (sbeCommentInput) sbeCommentInput.value = b.comment || '';
        if (sbeLinkInput) sbeLinkInput.value = b.link || '';
        selectedBookColor = b.color || BOOK_COLORS[0];
        renderBookColorSwatches();
        if (sbeCancelEditBtn) sbeCancelEditBtn.hidden = false;
        if (sbeSubmitBtn) sbeSubmitBtn.textContent = '수정 반영';
        renderBookManagerList();
        if (sbeTitleInput) sbeTitleInput.focus();
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'sbe-mini-btn is-del';
      delBtn.textContent = '삭제';
      delBtn.addEventListener('click', () => {
        books.splice(idx, 1);
        if (editingBookIdx === idx) resetBookForm();
        else if (editingBookIdx > idx) editingBookIdx--;
        dirty = true;
        syncLibraryToAllDraftSlots();
        desk.applySlots(draftSlots);
        renderSelectedProps();
        renderBookLibraryUI();
        renderBookManagerList();
      });

      acts.append(upBtn, dnBtn, edBtn, delBtn);
      row.append(sw, info, acts);
      sbeListEl.append(row);
    });
  }

  function setBookEditorStatus(text, isError = false) {
    if (!sbeFooterStatusEl) return;
    sbeFooterStatusEl.textContent = text;
    sbeFooterStatusEl.classList.toggle('is-error', isError);
  }

  function openBookEditor(directMode = false) {
    if (!bookEditorModal || !draftSlots || !draftSlots[selectedKey]) return;
    isDirectBookEdit = Boolean(directMode);
    if (sbeShelfNameInput) sbeShelfNameInput.value = draftSlots[selectedKey].name || '';
    renderBookLibraryUI();
    resetBookForm();
    renderBookManagerList();
    if (isDirectBookEdit) {
      setBookEditorStatus('책 추가·수정 후 \'저장\'을 누르면 모든 방문객에게 바로 반영됩니다.');
      if (sbeDoneBtn) {
        sbeDoneBtn.textContent = '저장';
        sbeDoneBtn.disabled = false;
        sbeDoneBtn.classList.add('gb-submit');
        sbeDoneBtn.classList.remove('gb-btn-secondary');
      }
      document.body.classList.add('gb-open');
    } else {
      setBookEditorStatus('변경 내용은 위 책장에 즉시 반영됩니다 · 꾸미기 바에서 \'저장\'을 눌러 확정하세요');
      if (sbeDoneBtn) {
        sbeDoneBtn.textContent = '완료';
        sbeDoneBtn.disabled = false;
        sbeDoneBtn.classList.remove('gb-submit');
        sbeDoneBtn.classList.add('gb-btn-secondary');
      }
    }
    bookEditorModal.hidden = false;
    bookEditorModal.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => bookEditorModal.classList.add('is-open'));
    setTimeout(() => { if (sbeTitleInput) sbeTitleInput.focus(); }, 60);
  }

  function openDirectBookEditor(item) {
    if (!auth.isOwner() || !item) return;
    const liveSlots = desk.getSlots();
    const key = (item.slotKey && liveSlots[item.slotKey])
      ? item.slotKey
      : Object.keys(liveSlots).find(k => liveSlots[k] && liveSlots[k].id === item.id);
    if (!key || !liveSlots[key]) return;

    directBackupSlots = JSON.parse(JSON.stringify(liveSlots));
    draftSlots = JSON.parse(JSON.stringify(liveSlots));
    selectedKey = key;
    dirty = false;
    closeStudioBookshelf();
    setTimeout(() => openBookEditor(true), 120);
  }

  async function saveDirectBookEditor() {
    if (!isDirectBookEdit || !draftSlots) return;
    if (sbeDoneBtn) {
      sbeDoneBtn.disabled = true;
      sbeDoneBtn.textContent = '저장 중...';
    }
    setBookEditorStatus('책꽂이를 저장하는 중...');
    try {
      await auth.sbFetch('rpc/studio_save_shelf', {
        method: 'POST',
        body: JSON.stringify({ p_slots: draftSlots })
      }, true);
      directBackupSlots = JSON.parse(JSON.stringify(draftSlots));
      dirty = false;
      desk.applySlots(directBackupSlots);
      setBookEditorStatus('저장 완료! 책장에 바로 반영되었습니다.');
      setTimeout(() => closeBookEditor(true), 450);
    } catch (err) {
      setBookEditorStatus(`저장 실패: ${err.message}`, true);
      if (sbeDoneBtn) {
        sbeDoneBtn.disabled = false;
        sbeDoneBtn.textContent = '저장';
      }
    }
  }

  function closeBookEditor(skipRevert = false) {
    if (!bookEditorModal) return;
    if (isDirectBookEdit && !skipRevert) {
      if (dirty && !confirm('저장하지 않은 변경을 취소하고 닫을까요?')) return;
      if (directBackupSlots) desk.applySlots(directBackupSlots);
    }
    bookEditorModal.classList.remove('is-open');
    bookEditorModal.setAttribute('aria-hidden', 'true');
    if (isDirectBookEdit) {
      document.body.classList.remove('gb-open');
      isDirectBookEdit = false;
      directBackupSlots = null;
      draftSlots = null;
      dirty = false;
    }
    setTimeout(() => {
      if (!bookEditorModal.classList.contains('is-open')) bookEditorModal.hidden = true;
    }, 240);
  }

  if (sbEditBtn) {
    sbEditBtn.addEventListener('click', () => {
      if (activeBookshelfItem) openDirectBookEditor(activeBookshelfItem);
    });
  }
  if (editBooksBtn) editBooksBtn.addEventListener('click', () => openBookEditor(false));
  if (sbeCloseBtn) sbeCloseBtn.addEventListener('click', () => closeBookEditor(false));
  if (sbeDoneBtn) {
    sbeDoneBtn.addEventListener('click', () => {
      if (isDirectBookEdit) saveDirectBookEditor();
      else closeBookEditor(true);
    });
  }
  if (bookEditorModal) {
    bookEditorModal.addEventListener('click', e => {
      if (e.target === bookEditorModal) closeBookEditor(false);
    });
  }
  if (bookColSelect) {
    bookColSelect.addEventListener('change', () => {
      if (!draftSlots || !draftSlots[selectedKey]) return;
      const val = bookColSelect.value;
      if (val === '__new__') {
        createNewCollectionForSelectedSlot();
        openBookEditor(false);
      } else {
        linkCollectionToSelectedSlot(val);
        const col = findCollectionById(val);
        setHudStatus(col ? `'${col.name}' 책 모음을 이 책꽂이에 끼웠습니다 · 저장을 눌러 확정하세요` : '이 책꽂이의 책 모음 연결을 해제했습니다');
      }
    });
  }
  if (sbeNewColBtn) {
    sbeNewColBtn.addEventListener('click', () => {
      createNewCollectionForSelectedSlot();
      setBookEditorStatus('새 책 모음을 만들었습니다. 이름표를 적고 책을 꽂아보세요!');
    });
  }
  if (sbeDelColBtn) {
    sbeDelColBtn.addEventListener('click', () => {
      const cfg = draftSlots && draftSlots[selectedKey];
      const col = cfg && findCollectionById(cfg.collectionId);
      if (!col) return;
      if (!confirm(`'${col.name}' 책 모음(${col.books.length}권)을 보관함에서 완전히 삭제할까요?`)) return;
      const lib = ensureBookLibrary();
      const idx = lib.findIndex(c => c.id === col.id);
      if (idx >= 0) lib.splice(idx, 1);
      syncLibraryToAllDraftSlots();
      dirty = true;
      desk.applySlots(draftSlots);
      renderSelectedProps();
      renderBookLibraryUI();
      resetBookForm();
      renderBookManagerList();
      setBookEditorStatus(`'${col.name}' 모음을 보관함에서 삭제했습니다.`);
    });
  }
  if (sbeShelfNameInput) {
    sbeShelfNameInput.addEventListener('input', () => {
      if (!draftSlots || !draftSlots[selectedKey]) return;
      const nextName = sbeShelfNameInput.value.slice(0, 28);
      draftSlots[selectedKey].name = nextName;
      const col = findCollectionById(draftSlots[selectedKey].collectionId);
      if (col && nextName.trim()) col.name = nextName.trim();
      dirty = true;
      desk.applySlots(draftSlots);
      renderSelectedProps();
      renderBookLibraryUI();
    });
  }
  if (sbeCustomColor) {
    sbeCustomColor.addEventListener('input', () => {
      selectedBookColor = sbeCustomColor.value;
      renderBookColorSwatches();
    });
  }
  if (sbeCancelEditBtn) sbeCancelEditBtn.addEventListener('click', resetBookForm);
  if (sbeForm) {
    sbeForm.addEventListener('submit', e => {
      e.preventDefault();
      const title = sbeTitleInput ? sbeTitleInput.value.trim() : '';
      if (!title) {
        if (sbeTitleInput) sbeTitleInput.focus();
        return;
      }
      const books = getActiveBooksList(true);
      if (editingBookIdx < 0 && books.length >= MAX_BOOKS_PER_SHELF) {
        alert(`한 책꽂이에는 최대 ${MAX_BOOKS_PER_SHELF}권까지 등록할 수 있습니다.`);
        return;
      }
      const entry = {
        title: title.slice(0, 48),
        author: sbeAuthorInput ? sbeAuthorInput.value.trim().slice(0, 32) : '',
        color: selectedBookColor || '#8f3d32',
        comment: sbeCommentInput ? sbeCommentInput.value.trim().slice(0, 240) : '',
        link: sbeLinkInput ? sbeLinkInput.value.trim().slice(0, 300) : ''
      };
      if (editingBookIdx >= 0 && editingBookIdx < books.length) {
        books[editingBookIdx] = entry;
      } else {
        books.push(entry);
      }
      dirty = true;
      syncLibraryToAllDraftSlots();
      desk.applySlots(draftSlots);
      renderSelectedProps();
      renderBookLibraryUI();
      resetBookForm();
      renderBookManagerList();
      setHudStatus(`책꽂이에 '${entry.title}' 반영됨 (총 ${books.length}권) · 저장을 눌러 확정하세요`);
      if (isDirectBookEdit) {
        setBookEditorStatus(`'${entry.title}' 반영됨 (총 ${books.length}권) · '저장'을 눌러 확정하세요`);
      }
      if (sbeTitleInput) sbeTitleInput.focus();
    });
  }

  /* ── 1단계 비밀번호 + 2단계 인증앱 6자리 TOTP 로그인 ────────────────── */
  async function handleTotpLogin() {
    if (!passInput || !otpInput) return;
    setAuthMsg('');
    if (verifyOtpBtn) {
      verifyOtpBtn.disabled = true;
      verifyOtpBtn.textContent = '확인 중...';
    }
    try {
      await auth.loginWithTotp(passInput.value, otpInput.value);
      passInput.value = '';
      otpInput.value = '';
      setAuthMsg('');
      enterDecoratingMode();
    } catch (err) {
      setAuthMsg(err.message, true);
    } finally {
      if (verifyOtpBtn) {
        verifyOtpBtn.disabled = false;
        verifyOtpBtn.textContent = '로그인';
      }
    }
  }

  if (passInput) {
    passInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (otpInput) otpInput.focus();
      }
    });
  }
  if (verifyOtpBtn) verifyOtpBtn.addEventListener('click', handleTotpLogin);
  if (otpInput) {
    otpInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); handleTotpLogin(); }
    });
  }

  if (settingsBtn) settingsBtn.addEventListener('click', openStudioSettings);
  if (authCloseBtn) authCloseBtn.addEventListener('click', closeAuthGate);
  authModal.addEventListener('click', e => {
    if (e.target === authModal) closeAuthGate();
  });

  addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (bookEditorModal && !bookEditorModal.hidden) {
        closeBookEditor();
      } else if (booksModal && !booksModal.hidden) {
        closeStudioBookshelf();
      } else if (isDecorating) {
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
    if (sbEditBtn) sbEditBtn.hidden = !isOwner;
    if (!isOwner && isDecorating) exitDecoratingMode(true);
  });
})();
