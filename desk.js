// 달빛이 드는 디자이너의 작업실.
// index.html의 #sites만 수정하면 창문·책장(자동 배치 및 페이지 전환)·도크·아카이브가 모두 자동으로 구성된다.
(() => {
  'use strict';

  const root = document.documentElement;
  const stageEl = document.querySelector('.studio-stage');
  const mountEl = document.getElementById('studioMount');
  const dockEl = document.getElementById('dockList');
  const mainEl = document.getElementById('sites');
  const filtersEl = document.getElementById('worksFilters');
  const worksCountEl = document.getElementById('worksCount');
  const searchInputEl = document.getElementById('worksSearch');
  const searchClearEl = document.getElementById('worksSearchClear');
  const worksEmptyEl = document.getElementById('worksEmpty');
  const worksResetEl = document.getElementById('worksReset');
  const timeToggleBtn = document.getElementById('timeToggle');
  const timeLabelEl = document.getElementById('timeLabel');
  const lampToggleBtn = document.getElementById('lampToggle');

  // PC 호버 글래스 툴팁 & 모바일 첫 탭 하단 미리보기 카드 DOM
  const tooltipEl = document.getElementById('studioTooltip');
  const stEyebrowEl = document.getElementById('stEyebrow');
  const stHintEl = document.getElementById('stHint');
  const stTitleEl = document.getElementById('stTitle');
  const stDescEl = document.getElementById('stDesc');

  const previewEl = document.getElementById('studioPreviewSheet');
  const spEyebrowEl = document.getElementById('spEyebrow');
  const spTitleEl = document.getElementById('spTitle');
  const spDescEl = document.getElementById('spDesc');
  const spCtaLinkEl = document.getElementById('spCtaLink');
  const spCtaTextEl = document.getElementById('spCtaText');
  const spCloseBtn = document.getElementById('spCloseBtn');

  let activeTipTarget = null;
  let previewSiteId = null;
  let lastPointerType = '';

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const f = v => Number(v).toFixed(2);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const hasHangul = s => /[\uac00-\ud7af]/.test(s);
  const isNewTabLink = href => /^(https?:\/\/|\/)/i.test(String(href || '').trim());

  /* ── index.html의 #sites를 단일 소스로 파싱 & 최소 마크업 자동 보강 ─── */
  const DEFAULT_OBJECTS = ['folio', 'laptop', 'camera', 'vinyl', 'globe'];
  const WIDE_OBJECTS = new Set();
  const siteList = [...mainEl.querySelectorAll(':scope > a')].map((a, idx) => {
    const id = a.id || `work-${idx + 1}`;
    a.id = id;
    const nameEl = a.querySelector('strong');
    const name = (nameEl ? nameEl.textContent : a.textContent).trim();
    const num = a.dataset.num || String(idx + 1).padStart(2, '0');
    const category = a.dataset.category || 'Project';
    const desc = a.dataset.desc || '';
    const story = a.dataset.story || '';
    const slot = a.dataset.slot || '';
    const objectType = a.dataset.object || (slot === 'window' ? 'window' : DEFAULT_OBJECTS[idx % DEFAULT_OBJECTS.length]);
    const sizeAttr = a.dataset.size || '';
    const span = sizeAttr === 'wide' ? 2 : sizeAttr === 'compact' ? 1 : (WIDE_OBJECTS.has(objectType) ? 2 : 1);
    const accent = a.dataset.accent || '';
    const isExternal = /^https?:\/\//i.test(a.getAttribute('href') || '');
    const newTab = isNewTabLink(a.getAttribute('href'));
    if (newTab) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }

    // 한 줄짜리 <a>만 추가해도 포트폴리오 카드 마크업 자동 완성
    a.classList.add('work-card');
    a.dataset.category = category;
    if (!a.querySelector('.work-name')) {
      a.innerHTML = `
        <span class="work-num">${esc(num)}</span>
        <span class="work-meta">${esc(category)}</span>
        <strong class="work-name">${esc(name)}</strong>
        ${desc ? `<span class="work-desc">${esc(desc)}</span>` : '<span class="work-desc"></span>'}
        ${story ? `<span class="work-story">${esc(story)}</span>` : ''}
        <span class="work-cta">${isExternal ? 'Visit Site' : 'Open Project'} <span aria-hidden="true">↗</span></span>`;
    } else {
      const numNode = a.querySelector('.work-num');
      if (numNode) numNode.textContent = num;
    }
    if (!hasHangul(name)) {
      const wn = a.querySelector('.work-name');
      if (wn) wn.style.fontFamily = 'var(--sans)';
    }

    return {
      el: a,
      index: idx,
      id,
      href: a.getAttribute('href') || '#',
      target: newTab ? '_blank' : (a.getAttribute('target') || ''),
      rel: newTab ? 'noopener noreferrer' : (a.getAttribute('rel') || ''),
      ariaLabel: a.getAttribute('aria-label') || name,
      name,
      num,
      category,
      desc,
      story,
      slot,
      objectType,
      span,
      accent
    };
  });

  const windowItem = siteList.find(item => item.slot === 'window') || siteList[0];
  const deskItem = siteList.find(item => item.slot === 'desk' && item !== windowItem) || null;
  const shelfItems = siteList.filter(item => item !== windowItem && item !== deskItem);

  let shelfPage = 0;
  let mobilePage = 0;
  let mobileTurnDir = 0;
  let mobileShelfBounds = null;
  let lastSwipeAt = 0;
  let pendingShelfPage = null;
  let guestbookCount = null;
  let customSlots = null;
  let isInitialShelfLoading = false;
  let lastWide = true;

  const SHELF_CACHE_KEY = 'studio_shelf_cache_v1';
  function readShelfCache() {
    try {
      const raw = localStorage.getItem(SHELF_CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch (_) {
      return null;
    }
  }
  function writeShelfCache(slotsObj) {
    try {
      if (slotsObj && typeof slotsObj === 'object') {
        localStorage.setItem(SHELF_CACHE_KEY, JSON.stringify(slotsObj));
      }
    } catch (_) {}
  }

  const MOBILE_DECOR_GROUPS = [
    { label: '왼쪽 책장 · 좌', slots: ['left-0-0', 'left-1-0', 'left-2-0'] },
    { label: '왼쪽 책장 · 우', slots: ['left-0-1', 'left-1-1', 'left-2-1'] },
    { label: '오른쪽 책장 · 좌', slots: ['right-0-0', 'right-1-0', 'right-2-0'] },
    { label: '오른쪽 책장 · 우', slots: ['right-0-1', 'right-1-1', 'right-2-1'] }
  ];

  let decoratorState = {
    active: false,
    selectedKey: 'left-1-0',
    hoverKey: null,
    mobileGroup: 0,
    editView: 'pc'
  };

  const DESK_SLOT_KEYS = ['desk-0', 'desk-1', 'desk-2'];
  const MOBILE_ROW_COUNT = 4;
  const MOBILE_SLOT_KEYS = ['m-0', 'm-1', 'm-2', 'm-3'];
  const MOBILE_DESK_KEY = 'm-desk';

  const STUDIO_SLOT_META = [
    { key: 'left-0-0',  bayId: 'left-0',  subIdx: 0, label: '좌 상단 · 좌' },
    { key: 'left-0-1',  bayId: 'left-0',  subIdx: 1, label: '좌 상단 · 우' },
    { key: 'left-1-0',  bayId: 'left-1',  subIdx: 0, label: '좌 중단 · 좌' },
    { key: 'left-1-1',  bayId: 'left-1',  subIdx: 1, label: '좌 중단 · 우' },
    { key: 'left-2-0',  bayId: 'left-2',  subIdx: 0, label: '좌 하단 · 좌' },
    { key: 'left-2-1',  bayId: 'left-2',  subIdx: 1, label: '좌 하단 · 우' },
    { key: 'right-0-0', bayId: 'right-0', subIdx: 0, label: '우 상단 · 좌' },
    { key: 'right-0-1', bayId: 'right-0', subIdx: 1, label: '우 상단 · 우' },
    { key: 'right-1-0', bayId: 'right-1', subIdx: 0, label: '우 중단 · 좌' },
    { key: 'right-1-1', bayId: 'right-1', subIdx: 1, label: '우 중단 · 우' },
    { key: 'right-2-0', bayId: 'right-2', subIdx: 0, label: '우 하단 · 좌' },
    { key: 'right-2-1', bayId: 'right-2', subIdx: 1, label: '우 하단 · 우' },
    { key: 'desk-0',    bayId: 'desk-0',  subIdx: 0, label: '책상 · 좌',   isDesk: true },
    { key: 'desk-1',    bayId: 'desk-1',  subIdx: 1, label: '책상 · 중앙', isDesk: true },
    { key: 'desk-2',    bayId: 'desk-2',  subIdx: 2, label: '책상 · 우',   isDesk: true }
  ];

  const MOBILE_SLOT_META = [
    { key: 'm-0',    bayId: 'mob-0',    subIdx: 0, label: '모바일 1단', isMobile: true },
    { key: 'm-1',    bayId: 'mob-1',    subIdx: 0, label: '모바일 2단', isMobile: true },
    { key: 'm-2',    bayId: 'mob-2',    subIdx: 0, label: '모바일 3단', isMobile: true },
    { key: 'm-3',    bayId: 'mob-3',    subIdx: 0, label: '모바일 4단', isMobile: true },
    { key: 'm-desk', bayId: 'desk-mob', subIdx: 0, label: '모바일 책상', isMobile: true, isDesk: true }
  ];

  const STUDIO_DISPLAY_ORDER = [
    'left-1-0', 'left-1-1', 'right-1-0', 'right-1-1',
    'left-2-0', 'left-2-1', 'right-2-0', 'right-2-1',
    'left-0-0', 'left-0-1', 'right-0-0', 'right-0-1'
  ];
  const MAX_SHELF_PAGES = 24;
  const isMobileSlotKey = key => /^(?:mp\d+:)?m-(?:[0-3]|desk)$/.test(String(key || ''));
  const isDeskSlotKey = key => DESK_SLOT_KEYS.includes(key) || key === MOBILE_DESK_KEY;
  const baseSlotKey = key => {
    const m = /^(?:m?p)(\d+):(.+)$/.exec(String(key || ''));
    return m ? m[2] : String(key || '');
  };
  // 1페이지는 기존 저장 데이터와 호환되도록 기본 키를 쓰고, 2페이지부터는 페이지 전용 키를 쓴다.
  const pageSlotKey = (pageIndex, baseKey, mode) => {
    const cleanBase = baseSlotKey(baseKey);
    if (isDeskSlotKey(cleanBase)) return cleanBase;
    const isMob = mode === 'mobile' || isMobileSlotKey(cleanBase);
    if (isMob) return pageIndex > 0 ? `mp${pageIndex + 1}:${cleanBase}` : cleanBase;
    return pageIndex > 0 ? `p${pageIndex + 1}:${cleanBase}` : cleanBase;
  };
  function getShelfPageCount(slots, mode = 'pc') {
    const prop = mode === 'mobile' ? '_mobilePageCount' : '_shelfPageCount';
    const raw = slots && Number(slots[prop]);
    return Number.isFinite(raw) ? clamp(Math.floor(raw), 1, MAX_SHELF_PAGES) : 1;
  }
  function getAllSlotKeys(slots, mode = 'all') {
    const keys = [];
    if (mode === 'all' || mode === 'pc') {
      for (const m of STUDIO_SLOT_META) keys.push(m.key);
      const pageCount = getShelfPageCount(slots, 'pc');
      for (let page = 1; page < pageCount; page++) {
        for (const baseKey of STUDIO_DISPLAY_ORDER) keys.push(pageSlotKey(page, baseKey, 'pc'));
      }
    }
    if (mode === 'all' || mode === 'mobile') {
      for (const m of MOBILE_SLOT_META) keys.push(m.key);
      const mobCount = getShelfPageCount(slots, 'mobile');
      for (let page = 1; page < mobCount; page++) {
        for (const baseKey of MOBILE_SLOT_KEYS) keys.push(pageSlotKey(page, baseKey, 'mobile'));
      }
    }
    return keys;
  }

  function cloneSlotForMobile(cfg, targetKey) {
    if (!cfg || typeof cfg !== 'object') return null;
    const copy = JSON.parse(JSON.stringify(cfg));
    if (!copy.id || String(copy.id).startsWith('slot-')) {
      copy.id = `slot-${targetKey}`;
    }
    return copy;
  }

  function seedMobileFromPc(slotsObj) {
    if (!slotsObj || typeof slotsObj !== 'object') return slotsObj;
    // 기존 모바일 키 정리
    for (const k of Object.keys(slotsObj)) {
      if (isMobileSlotKey(k)) delete slotsObj[k];
    }
    const pcPageCount = getShelfPageCount(slotsObj, 'pc');
    const collected = [];
    for (let page = 0; page < pcPageCount; page++) {
      const topBooks = ['left-0-0', 'right-0-0'].filter(baseKey => {
        const cfg = slotsObj[pageSlotKey(page, baseKey, 'pc')];
        return cfg && (WIDE_ROW_OBJECTS.has(cfg.object) || (BOOKSHELF_OBJECTS.has(cfg.object) && Array.isArray(cfg.books) && cfg.books.length > 0));
      });
      const order = [...topBooks, ...STUDIO_DISPLAY_ORDER.filter(k => !topBooks.includes(k))];
      for (const baseKey of order) {
        const cfg = slotsObj[pageSlotKey(page, baseKey, 'pc')];
        if (cfg) collected.push(cfg);
      }
    }
    const mobPages = clamp(Math.max(1, Math.ceil(collected.length / MOBILE_ROW_COUNT)), 1, MAX_SHELF_PAGES);
    for (let p = 0; p < mobPages; p++) {
      for (let r = 0; r < MOBILE_ROW_COUNT; r++) {
        const mk = pageSlotKey(p, MOBILE_SLOT_KEYS[r], 'mobile');
        const src = collected[p * MOBILE_ROW_COUNT + r] || null;
        slotsObj[mk] = src ? cloneSlotForMobile(src, mk) : null;
      }
    }
    const deskSrc = slotsObj['desk-1'] || slotsObj['desk-0'] || slotsObj['desk-2'] || null;
    slotsObj[MOBILE_DESK_KEY] = (deskSrc && !WIDE_ROW_OBJECTS.has(deskSrc.object))
      ? cloneSlotForMobile(deskSrc, MOBILE_DESK_KEY)
      : null;
    slotsObj._mobilePageCount = mobPages;
    return slotsObj;
  }

  const BOOKSHELF_OBJECTS = new Set(['bookshelf', 'widebookshelf']);
  const WIDE_ROW_OBJECTS = new Set(['widebookshelf']);

  const BASE_OBJECT_CATALOG = [
    { id: 'widebookshelf', label: '와이드 책꽂이 (10권+)', group: '독서 · 문구', accent: '#9c4f3d', span: 2, isBookshelf: true, keywords: '책 책꽂이 와이드 북리스트 서재 독서 좋아하는책 wide bookshelf' },
    { id: 'bookshelf',     label: '미니 책꽂이',           group: '독서 · 문구', accent: '#9c4f3d', isBookshelf: true, keywords: '책 책꽂이 미니 북리스트 서재 독서 좋아하는책 bookshelf' },
    { id: 'book',          label: '펼친 책',               group: '독서 · 문구', accent: '#b84a35' },
    { id: 'reading',       label: '읽는 책 & 찻잔',        group: '독서 · 문구', accent: '#4d6b5e' },
    { id: 'folio',         label: '포트폴리오',            group: '독서 · 문구', accent: '#b95842' },
    { id: 'inkwell',       label: '만년필 & 잉크',         group: '독서 · 문구', accent: '#3d5b78' },
    { id: 'clock',         label: '24시간 시계',           group: '작업 · 테크', accent: '#d69952' },
    { id: 'camera',        label: '필름 카메라',           group: '작업 · 테크', accent: '#dca256' },
    { id: 'laptop',        label: '노트북',                group: '작업 · 테크', accent: '#73b3a8' },
    { id: 'phone',         label: '스마트폰',              group: '작업 · 테크', accent: '#ef6657' },
    { id: 'plant',         label: '도자기 화분',           group: '식물 · 자연', accent: '#688c75' },
    { id: 'cactus',        label: '선인장 화분',           group: '식물 · 자연', accent: '#5c8469' },
    { id: 'vinyl',         label: '바이닐 LP',             group: '음악 · 취미', accent: '#cf6a52' },
    { id: 'radio',         label: '레트로 라디오',         group: '음악 · 취미', accent: '#c9784f' },
    { id: 'speaker',       label: '스튜디오 스피커',       group: '음악 · 취미', accent: '#e5ba68' },
    { id: 'globe',         label: '황동 지구본',           group: '인테리어',    accent: '#538679' },
    { id: 'frame',         label: '미니 원목 액자',        group: '인테리어',    accent: '#d68f63' },
    { id: 'candle',        label: '아로마 캔들',           group: '인테리어',    accent: '#e3b05c' },
    { id: 'hourglass',     label: '황동 모래시계',         group: '인테리어',    accent: '#d9a45b' },
    { id: 'archive',       label: '아카이브 함',           group: '인테리어',    accent: '#a55742' },
    { id: 'cat',           label: '잠자는 고양이',         group: '반려 · 컬렉션', accent: '#d99652' }
  ];

  const EXTRA_OBJECTS = window.STUDIO_EXTRA_OBJECTS || { BUILDERS: {}, CATALOG: [] };
  const OBJECT_CATALOG = [...BASE_OBJECT_CATALOG, ...EXTRA_OBJECTS.CATALOG];

  // 실물 상대 크기 배율 (최소 하한 0.58로 작은 소품도 선명하게 유지, 대형 소품은 1.00~1.05)
  const MIN_OBJECT_SCALE = 0.58;
  const MAX_OBJECT_SCALE = 1.05;
  const OBJECT_RELATIVE_SCALE = {
    // 대형 / 키 큰 오브젝트 (0.94 ~ 1.05)
    widebookshelf: 1.00, bookshelf: 1.00,
    yogamat: 1.05, guitar: 1.05, telescope: 0.98, monstera: 1.02,
    monitor: 1.05, turntable: 1.04, vinyl: 0.98, vinepot: 0.98, laptop: 0.96, lingodock: 0.96,
    typewriter: 0.96, bookstand: 0.96, yogabolster: 0.96, globe: 0.96, armillary: 0.96,
    bust: 0.96, plant: 0.96, driedflower: 0.96, sunflower: 0.96, archive: 0.95,
    speaker: 0.94, mirror: 0.94, bonsai: 0.94,
    // 준대형 · 존재감 있는 오브젝트 (0.88 ~ 0.93)
    book: 0.92, reading: 0.92, folio: 0.92, keyboard: 0.92, yogapose: 0.92,
    moonlamp: 0.92, trophy: 0.92, terrarium: 0.92, balloon: 0.92, shipbottle: 0.92,
    dictionary: 0.90, fishbowl: 0.90, cat: 0.90, tuxedocat: 0.90, teddy: 0.90,
    cactus: 0.88, tulip: 0.88, chess: 0.88, wine: 0.88, shiba: 0.88,
    // 중형 데스크 · 취미 오브젝트 (0.78 ~ 0.87)
    clock: 0.86, tablet: 0.86, mic: 0.86, sketchbook: 0.86, clipboard: 0.86,
    radio: 0.86, headphones: 0.86, candlestick: 0.86, coral: 0.86, thermos: 0.86,
    musicbox: 0.86, notebook: 0.84, projector: 0.84, metronome: 0.84, palette: 0.84,
    frame: 0.84, dripper: 0.84, mokapot: 0.84, teapot: 0.84, singingbowl: 0.84,
    matcha: 0.82, diffuser: 0.82, incense: 0.82, hourglass: 0.82, snowglobe: 0.82,
    catpot: 0.82, robot: 0.82, rocketfig: 0.82,
    drive: 0.80, camcorder: 0.80, coffeetin: 0.80, astronaut: 0.80, matryoshka: 0.80,
    // 소형 핸드헬드 · 탁상 소품 (0.68 ~ 0.76)
    pencils: 0.76, bookmarks: 0.74, inkwell: 0.74, yarn: 0.74,
    camera: 0.68, polaroid: 0.66, notepad: 0.70, candle: 0.70,
    mug: 0.72, succulent: 0.72, shelljar: 0.72, mushroom: 0.72,
    gameboy: 0.70, calculator: 0.70, jamjar: 0.70,
    cassette: 0.68, stamps: 0.68, whiskey: 0.68,
    // 최소 크기 하한선이 적용된 아기자기한 미니어처 · 디저트 (0.58 ~ 0.66)
    macaron: 0.66, letter: 0.64, cake: 0.64, croissant: 0.64,
    compass: 0.62, donut: 0.62, crane: 0.62, paperboat: 0.62, phone: 0.62,
    dice: 0.58
  };

  function getObjectScale(objectId, isDeskBay = false) {
    const raw = OBJECT_RELATIVE_SCALE[objectId];
    const clamped = clamp(Number.isFinite(raw) ? raw : 0.84, MIN_OBJECT_SCALE, MAX_OBJECT_SCALE);
    if (!isDeskBay) return clamped;
    // 책상 슬롯에서도 대형 기기(모니터·턴테이블·노트북)는 넉넉하게, 작은 소품(머그·카메라)은 아담하게 유지
    return clamp(0.64 + (clamped - MIN_OBJECT_SCALE) * 0.86, 0.62, 1.05);
  }

  function buildDefaultDeskSlots() {
    return {
      'desk-0': null,
      'desk-1': deskItem ? {
        id: deskItem.id,
        object: 'phone',
        name: deskItem.name,
        href: deskItem.href,
        note: '',
        accent: deskItem.accent || '#ef6657'
      } : null,
      'desk-2': OBJECT_BUILDERS.mug
        ? { id: 'slot-desk-2', object: 'mug', name: '', href: '', note: '', accent: '#e8dcc8' }
        : null
    };
  }

  function buildDefaultSlots() {
    const out = {};
    for (const m of STUDIO_SLOT_META) out[m.key] = null;
    const defaultsOrder = ['left-1-0', 'left-1-1', 'right-1-0', 'right-1-1', 'left-2-0', 'left-2-1', 'right-2-0', 'right-2-1', 'left-0-0', 'left-0-1', 'right-0-0', 'right-0-1'];
    shelfItems.forEach((s, i) => {
      const k = defaultsOrder[i];
      if (!k) return;
      out[k] = {
        id: s.id,
        object: OBJECT_BUILDERS[s.objectType] ? s.objectType : 'folio',
        name: s.name,
        href: s.href,
        note: '',
        accent: s.accent || ''
      };
    });
    if (!out['left-0-0']) out['left-0-0'] = { object: 'bookshelf', name: '', href: '', note: '', accent: '#9c4f3d' };
    if (!out['left-2-0']) out['left-2-0'] = { object: 'archive', name: '', href: '', note: '', accent: '#a55742' };
    if (!out['right-0-1']) out['right-0-1'] = { object: 'plant', name: '', href: '', note: '', accent: '#688c75' };
    if (!out['right-2-1']) out['right-2-1'] = { object: 'speaker', name: '', href: '', note: '', accent: '#e5ba68' };
    Object.assign(out, buildDefaultDeskSlots());
    out._shelfPageCount = 1;
    seedMobileFromPc(out);
    return out;
  }

  function sanitizeHref(raw) {
    const s = String(raw || '').trim().slice(0, 300);
    if (!s || /[\x00-\x1f\x7f]/.test(s)) return '';
    if (/^https?:\/\//i.test(s)) return s;
    if (/^\/(?!\/)/.test(s)) return s;
    return '';
  }

  function sanitizeBookCover(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    if (/^https?:\/\//i.test(s)) return s.slice(0, 600);
    if (/^data:image\/(?:webp|jpeg|jpg|png);base64,[A-Za-z0-9+/=]+$/i.test(s) && s.length <= 48000) {
      return s;
    }
    return '';
  }

  function normalizeBooks(rawBooks) {
    if (!Array.isArray(rawBooks)) return [];
    const out = [];
    for (const b of rawBooks.slice(0, 30)) {
      if (!b || typeof b !== 'object') continue;
      const title = String(b.title || '').trim().slice(0, 48);
      if (!title) continue;
      const color = /^#[0-9a-fA-F]{3,8}$/.test(String(b.color || '')) ? b.color : '#8f3d32';
      const cover = sanitizeBookCover(b.cover);
      const item = {
        title,
        author: String(b.author || '').trim().slice(0, 32),
        color,
        comment: String(b.comment || '').trim().slice(0, 240),
        link: String(b.link || '').trim().slice(0, 300)
      };
      if (cover) item.cover = cover;
      out.push(item);
    }
    return out;
  }

  function normalizeMasterBooks(rawList) {
    if (!Array.isArray(rawList)) return [];
    const out = [];
    const seen = new Set();
    for (const b of rawList.slice(0, 200)) {
      if (!b || typeof b !== 'object') continue;
      const title = String(b.title || '').trim().slice(0, 48);
      if (!title) continue;
      const id = String(b.id || '').trim().slice(0, 40) || `bk-${out.length + 1}`;
      if (seen.has(id)) continue;
      seen.add(id);
      const color = /^#[0-9a-fA-F]{3,8}$/.test(String(b.color || '')) ? b.color : '#8f3d32';
      const cover = sanitizeBookCover(b.cover);
      const item = {
        id,
        title,
        author: String(b.author || '').trim().slice(0, 32),
        color,
        comment: String(b.comment || '').trim().slice(0, 240),
        link: String(b.link || '').trim().slice(0, 300),
        tag: String(b.tag || '').trim().slice(0, 20)
      };
      if (cover) item.cover = cover;
      out.push(item);
    }
    return out;
  }

  const DEFAULT_OWNER_POSTIT = {
    title: '발견해 주셔서 감사합니다!',
    body: '낮에는 MFC(C++)를 개발하고,\n밤에는 책을 읽으며 AI와 함께 내게 필요한 도구를 만드는 락락입니다.\n\n책장 구석에 숨겨둔 쪽지까지 찾아주셨네요.\n편하게 구경하시고 방명록도 한 줄 남겨주세요!',
    sign: '— 락락'
  };

  function normalizeOwnerPostit(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const title = String(raw.title || '').trim().slice(0, 60);
    const body = String(raw.body || '').trim().slice(0, 500);
    const sign = String(raw.sign || '').trim().slice(0, 30);
    if (!title && !body) return null;
    return {
      title: title || DEFAULT_OWNER_POSTIT.title,
      body: body || DEFAULT_OWNER_POSTIT.body,
      sign: sign || DEFAULT_OWNER_POSTIT.sign
    };
  }

  function normalizeWorksList(rawWorks) {
    if (!Array.isArray(rawWorks)) return null;
    const out = [];
    const seen = new Set();
    for (const w of rawWorks.slice(0, 40)) {
      if (!w || typeof w !== 'object') continue;
      const name = String(w.name || '').trim().slice(0, 40);
      const href = sanitizeHref(w.href);
      if (!name || !href) continue;
      const id = String(w.id || '').trim().slice(0, 40) || `wk-${out.length + 1}`;
      if (seen.has(id)) continue;
      seen.add(id);
      out.push({
        id,
        name,
        href,
        category: String(w.category || '').trim().slice(0, 28) || 'Project',
        desc: String(w.desc || '').trim().slice(0, 160),
        story: String(w.story || '').trim().slice(0, 140),
        cta: String(w.cta || '').trim().slice(0, 28)
      });
    }
    return out;
  }

  function normalizeSlots(raw) {
    const out = {};
    const masterBooks = normalizeMasterBooks(raw && raw._booksMaster);
    const masterById = new Map(masterBooks.map(b => [b.id, b]));
    const masterByKey = new Map(masterBooks.map(b => [`${b.title.toLowerCase()}||${b.author.toLowerCase()}`, b]));

    const upsertMasterBook = (b, fallbackTag = '') => {
      const title = String((b && b.title) || '').trim().slice(0, 48);
      if (!title) return null;
      const author = String((b && b.author) || '').trim().slice(0, 32);
      const key = `${title.toLowerCase()}||${author.toLowerCase()}`;
      const existing = masterByKey.get(key);
      if (existing) {
        if (!existing.tag && fallbackTag) existing.tag = fallbackTag.slice(0, 20);
        return existing;
      }
      if (masterBooks.length >= 200) return null;
      let nextIdx = masterBooks.length + 1;
      let id = `bk-${nextIdx}`;
      while (masterById.has(id)) { nextIdx += 1; id = `bk-${nextIdx}`; }
      const color = /^#[0-9a-fA-F]{3,8}$/.test(String((b && b.color) || '')) ? b.color : '#8f3d32';
      const cover = sanitizeBookCover(b && b.cover);
      const created = {
        id,
        title,
        author,
        color,
        comment: String((b && b.comment) || '').trim().slice(0, 240),
        link: String((b && b.link) || '').trim().slice(0, 300),
        tag: String((b && b.tag) || fallbackTag || '').trim().slice(0, 20)
      };
      if (cover) created.cover = cover;
      masterBooks.push(created);
      masterById.set(id, created);
      masterByKey.set(key, created);
      return created;
    };

    // 레거시 _bookLibrary 데이터가 있으면 마스터 책 창고로 자동 통합
    const legacyColToBookIds = new Map();
    if (raw && Array.isArray(raw._bookLibrary)) {
      for (const col of raw._bookLibrary) {
        if (!col || typeof col !== 'object') continue;
        const colTag = String(col.name || '').trim().slice(0, 20);
        const ids = [];
        for (const b of normalizeBooks(col.books)) {
          const mb = upsertMasterBook(b, colTag);
          if (mb && !ids.includes(mb.id)) ids.push(mb.id);
        }
        if (col.id) legacyColToBookIds.set(String(col.id), ids);
      }
    }

    const normalizeSlotConfig = (v, key) => {
      if (v && typeof v === 'object' && OBJECT_BUILDERS[v.object]) {
        const entry = {
          id: v.id || `slot-${key}`,
          object: v.object,
          name: String(v.name || '').trim().slice(0, 28),
          href: sanitizeHref(v.href),
          note: String(v.note || '').trim().slice(0, 400),
          accent: /^#[0-9a-fA-F]{3,8}$/.test(String(v.accent || '')) ? v.accent : ''
        };
        if (v.showInWorks) entry.showInWorks = true;
        const cat = String(v.category || '').trim().slice(0, 28);
        if (cat) entry.category = cat;
        const desc = String(v.desc || '').trim().slice(0, 140);
        if (desc) entry.desc = desc;
        const story = String(v.story || '').trim().slice(0, 140);
        if (story) entry.story = story;

        if (BOOKSHELF_OBJECTS.has(entry.object)) {
          let bookIds = [];
          if (Array.isArray(v.bookIds)) {
            const seenBid = new Set();
            for (const bid of v.bookIds.slice(0, 30)) {
              const s = String(bid || '').trim();
              if (s && masterById.has(s) && !seenBid.has(s)) {
                seenBid.add(s);
                bookIds.push(s);
              }
            }
          } else if (v.collectionId && legacyColToBookIds.has(String(v.collectionId))) {
            bookIds = [...legacyColToBookIds.get(String(v.collectionId))];
          } else {
            const legacyBooks = normalizeBooks(v.books);
            const fallbackTag = entry.name || '인생책';
            for (const b of legacyBooks) {
              const mb = upsertMasterBook(b, fallbackTag);
              if (mb && !bookIds.includes(mb.id)) bookIds.push(mb.id);
            }
          }
          if (bookIds.length) {
            entry.bookIds = bookIds;
            entry.books = bookIds.map(id => {
              const mb = masterById.get(id);
              if (!mb) return null;
              const outBook = { title: mb.title, author: mb.author, color: mb.color, comment: mb.comment, link: mb.link };
              if (mb.cover) outBook.cover = mb.cover;
              return outBook;
            }).filter(Boolean);
          }
        }
        return entry;
      }
      return null;
    };

    let shelfPageCount = 1;
    let hasStoredPageCount = false;
    if (raw && typeof raw === 'object') {
      const rawPages = Number(raw._shelfPageCount);
      if (raw._shelfPageCount !== undefined && Number.isFinite(rawPages)) {
        shelfPageCount = clamp(Math.floor(rawPages), 1, MAX_SHELF_PAGES);
        hasStoredPageCount = true;
      }
      if (!hasStoredPageCount) {
        for (const key of Object.keys(raw)) {
          const match = /^p(\d+):/.exec(key);
          if (match) shelfPageCount = Math.max(shelfPageCount, Math.min(MAX_SHELF_PAGES, Number(match[1]) || 1));
        }
      }
    }

    for (const m of STUDIO_SLOT_META) {
      out[m.key] = normalizeSlotConfig(raw && raw[m.key], m.key);
    }
    for (let page = 1; page < shelfPageCount; page++) {
      for (const baseKey of STUDIO_DISPLAY_ORDER) {
        const key = pageSlotKey(page, baseKey);
        out[key] = normalizeSlotConfig(raw && raw[key], key);
      }
    }

    // 와이드 책꽂이가 한 층에 놓인 경우 왼쪽(-0)으로 정규화하고 옆 칸(-1)은 비움
    for (let page = 0; page < shelfPageCount; page++) {
      for (const bayId of ['left-0', 'left-1', 'left-2', 'right-0', 'right-1', 'right-2']) {
        const k0 = pageSlotKey(page, `${bayId}-0`);
        const k1 = pageSlotKey(page, `${bayId}-1`);
        if (out[k0] && WIDE_ROW_OBJECTS.has(out[k0].object)) {
          out[k1] = null;
        } else if (out[k1] && WIDE_ROW_OBJECTS.has(out[k1].object)) {
          out[k0] = { ...out[k1], id: out[k1].id || `slot-${k0}` };
          out[k1] = null;
        }
      }
    }
    // 기존 저장 데이터에 책상 키가 전혀 없는 경우 기본 책상 배치(@parallax.note 폰 + 머그컵) 자동 유지
    const hasAnyDeskKey = raw && typeof raw === 'object' && DESK_SLOT_KEYS.some(k => Object.prototype.hasOwnProperty.call(raw, k));
    if (!hasAnyDeskKey) {
      Object.assign(out, buildDefaultDeskSlots());
    } else {
      for (const dk of DESK_SLOT_KEYS) {
        if (out[dk] && WIDE_ROW_OBJECTS.has(out[dk].object)) {
          out[dk] = null;
        }
      }
    }
    if (masterBooks.length) out._booksMaster = masterBooks;
    const managedWorks = normalizeWorksList(raw && raw._works);
    if (managedWorks !== null) out._works = managedWorks;
    const ownerPostit = normalizeOwnerPostit(raw && raw._ownerPostit);
    if (ownerPostit) out._ownerPostit = ownerPostit;
    out._shelfPageCount = shelfPageCount;

    // 모바일 독립 배치: 저장된 모바일 키가 있으면 정규화하고, 기존(레거시) 데이터는 PC 소품을 4칸씩 자동 초기 분배
    const hasStoredMobile = Boolean(
      raw && typeof raw === 'object' && (
        raw._mobilePageCount !== undefined ||
        Object.prototype.hasOwnProperty.call(raw, MOBILE_DESK_KEY) ||
        Object.keys(raw).some(k => isMobileSlotKey(k))
      )
    );
    if (hasStoredMobile) {
      let mobilePageCount = 1;
      const rawMobPages = Number(raw._mobilePageCount);
      if (raw._mobilePageCount !== undefined && Number.isFinite(rawMobPages)) {
        mobilePageCount = clamp(Math.floor(rawMobPages), 1, MAX_SHELF_PAGES);
      } else {
        for (const key of Object.keys(raw)) {
          const match = /^mp(\d+):/.exec(key);
          if (match) mobilePageCount = Math.max(mobilePageCount, Math.min(MAX_SHELF_PAGES, Number(match[1]) || 1));
        }
      }
      for (let page = 0; page < mobilePageCount; page++) {
        for (const baseKey of MOBILE_SLOT_KEYS) {
          const key = pageSlotKey(page, baseKey, 'mobile');
          out[key] = normalizeSlotConfig(raw[key], key);
        }
      }
      const mobDeskCfg = normalizeSlotConfig(raw[MOBILE_DESK_KEY], MOBILE_DESK_KEY);
      out[MOBILE_DESK_KEY] = (mobDeskCfg && !WIDE_ROW_OBJECTS.has(mobDeskCfg.object)) ? mobDeskCfg : null;
      out._mobilePageCount = mobilePageCount;
    } else {
      seedMobileFromPc(out);
    }

    return out;
  }

  function updateGuestbookBadge() {
    const badge = svg.querySelector('.gb-count-badge');
    const txt = svg.querySelector('.gb-count-text');
    if (!badge || !txt) return;
    if (typeof guestbookCount === 'number' && guestbookCount > 0) {
      txt.textContent = guestbookCount > 99 ? '99+' : String(guestbookCount);
      badge.removeAttribute('display');
    } else {
      badge.setAttribute('display', 'none');
    }
  }
  window.setGuestbookCount = count => {
    guestbookCount = typeof count === 'number' ? count : null;
    updateGuestbookBadge();
  };

  /* ── 하단 Selected Works 실시간 검색 + 카테고리 필터 + 커스텀 슬롯 동기화 ── */
  const normHref = h => {
    const raw = String(h || '').trim().toLowerCase();
    if (!raw) return '';
    return raw
      .replace(/^https?:\/\/lakp44\.github\.io(?=\/|$)/, '')
      .replace(/\/+$/, '');
  };
  const staticSiteIds = new Set(siteList.map(s => s.id));
  const staticSiteHrefs = new Set(siteList.map(s => normHref(s.href)).filter(Boolean));
  let allWorksList = [...siteList];

  function getOwnerPostit() {
    const slots = customSlots || buildDefaultSlots();
    if (slots && slots._ownerPostit) {
      return { ...DEFAULT_OWNER_POSTIT, ...slots._ownerPostit };
    }
    return { ...DEFAULT_OWNER_POSTIT };
  }

  function getDefaultWorks() {
    return siteList.map(s => {
      const ctaNode = s.el && s.el.querySelector('.work-cta');
      const cta = ctaNode ? ctaNode.textContent.replace('↗', '').trim() : '';
      return {
        id: s.id,
        name: s.name,
        href: s.href,
        category: s.category || 'Project',
        desc: s.desc || '',
        story: s.story || '',
        cta
      };
    });
  }

  function getWorkCategories(slotsOverride) {
    const out = [];
    const seen = new Set();
    const push = raw => {
      const c = String(raw || '').trim();
      if (!c) return;
      const key = c.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      out.push(c);
    };
    const slots = slotsOverride || customSlots || buildDefaultSlots();
    if (slots && Array.isArray(slots._works)) {
      for (const w of slots._works) push(w.category);
    } else {
      for (const s of siteList) push(s.category);
    }
    if (slots && typeof slots === 'object') {
      for (const key of getAllSlotKeys(slots)) {
        const cfg = slots[key];
        if (cfg && cfg.category) push(cfg.category);
      }
    }
    return out;
  }

  function isStaticWorkSlot(cfg) {
    if (!cfg || typeof cfg !== 'object') return false;
    if (cfg.id && staticSiteIds.has(cfg.id)) return true;
    const h = normHref(cfg.href);
    return Boolean(h && staticSiteHrefs.has(h));
  }

  let worksArchiveApi = null;

  function initWorksArchive() {
    let activeCat = 'All';
    let query = '';

    const applyFilter = () => {
      const q = query.trim().toLowerCase();
      let visible = 0;
      for (const item of allWorksList) {
        const catOk = activeCat === 'All' || item.category === activeCat;
        const hay = `${item.name} ${item.category} ${item.desc} ${item.story || ''} ${item.id}`.toLowerCase();
        const qOk = !q || hay.includes(q);
        const show = catOk && qOk;
        item.el.hidden = !show;
        if (show) visible++;
      }
      if (worksCountEl) {
        worksCountEl.textContent = visible === allWorksList.length
          ? `${String(allWorksList.length).padStart(2, '0')} WORKS`
          : `${visible} / ${allWorksList.length}`;
      }
      if (worksEmptyEl) worksEmptyEl.hidden = visible > 0;
      if (searchClearEl) searchClearEl.hidden = !query;
    };

    const renderFilters = () => {
      if (!filtersEl) return;
      const categories = [...new Set(allWorksList.map(item => item.category).filter(Boolean))];
      const allCats = categories.length >= 2 ? ['All', ...categories] : [];
      if (activeCat !== 'All' && !categories.includes(activeCat)) activeCat = 'All';
      filtersEl.innerHTML = '';
      if (!allCats.length) return;
      for (const cat of allCats) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'filter-pill';
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', String(cat === activeCat));
        btn.textContent = cat;
        btn.addEventListener('click', () => {
          activeCat = cat;
          applyFilter();
          renderFilters();
        });
        filtersEl.append(btn);
      }
    };

    if (searchInputEl) {
      searchInputEl.addEventListener('input', () => {
        query = searchInputEl.value;
        applyFilter();
      });
      searchInputEl.addEventListener('keydown', e => {
        if (e.key === 'Escape' && query) {
          query = '';
          searchInputEl.value = '';
          applyFilter();
        }
      });
      addEventListener('keydown', e => {
        if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
        const tag = (document.activeElement && document.activeElement.tagName) || '';
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        e.preventDefault();
        searchInputEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        searchInputEl.focus();
      });
    }

    if (searchClearEl) {
      searchClearEl.addEventListener('click', () => {
        query = '';
        if (searchInputEl) {
          searchInputEl.value = '';
          searchInputEl.focus();
        }
        applyFilter();
      });
    }

    if (worksResetEl) {
      worksResetEl.addEventListener('click', () => {
        activeCat = 'All';
        query = '';
        if (searchInputEl) searchInputEl.value = '';
        applyFilter();
        renderFilters();
      });
    }

    worksArchiveApi = {
      refresh() {
        renderFilters();
        applyFilter();
      }
    };
    worksArchiveApi.refresh();
  }

  function buildWorkCardEntry(spec, seq) {
    const num = String(seq).padStart(2, '0');
    const name = String(spec.name || '').trim();
    const rawHref = sanitizeHref(spec.href) || '#';
    const category = String(spec.category || '').trim() || 'Project';
    const desc = String(spec.desc || '').trim();
    const story = String(spec.story || '').trim();
    const isExternal = /^https?:\/\//i.test(rawHref);
    const newTab = isNewTabLink(rawHref);
    const ctaText = String(spec.cta || '').trim() || (isExternal ? 'Visit Site' : 'Open Project');

    const a = document.createElement('a');
    a.id = spec.id || `work-${seq}`;
    a.className = 'work-card';
    a.dataset.customWork = '1';
    a.dataset.category = category;
    a.href = rawHref;
    if (newTab) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
    if (isExternal) a.setAttribute('aria-label', `${name} (새 창)`);
    a.innerHTML = `
      <span class="work-num">${esc(num)}</span>
      <span class="work-meta">${esc(category)}</span>
      <strong class="work-name">${esc(name)}</strong>
      <span class="work-desc">${esc(desc)}</span>
      ${story ? `<span class="work-story">${esc(story)}</span>` : ''}
      <span class="work-cta">${esc(ctaText)} <span aria-hidden="true">↗</span></span>`;
    if (!hasHangul(name)) {
      const wn = a.querySelector('.work-name');
      if (wn) wn.style.fontFamily = 'var(--sans)';
    }
    return {
      el: a,
      index: seq - 1,
      id: a.id,
      href: rawHref,
      target: newTab ? '_blank' : '',
      rel: newTab ? 'noopener noreferrer' : '',
      ariaLabel: isExternal ? `${name} (새 창)` : name,
      name,
      num,
      category,
      desc,
      story,
      slot: spec.slot || '',
      objectType: spec.objectType || '',
      span: 1,
      accent: spec.accent || ''
    };
  }

  function syncWorksFromSlots() {
    if (!mainEl) return;
    for (const old of mainEl.querySelectorAll('a[data-custom-work="1"]')) {
      old.remove();
    }
    const slots = customSlots || buildDefaultSlots();
    const hasManagedWorks = Array.isArray(slots._works);
    const list = [];
    const seenHref = new Set();
    let seq = 0;

    if (hasManagedWorks) {
      for (const s of siteList) {
        s.el.hidden = true;
        s.el.dataset.staticSuperseded = '1';
      }
      for (const w of slots._works) {
        const nh = normHref(w.href);
        if (!nh || seenHref.has(nh)) continue;
        seenHref.add(nh);
        seq += 1;
        const entry = buildWorkCardEntry(w, seq);
        mainEl.append(entry.el);
        list.push(entry);
      }
    } else {
      for (const s of siteList) {
        delete s.el.dataset.staticSuperseded;
        s.el.hidden = false;
        seenHref.add(normHref(s.href));
        seq += 1;
        const numNode = s.el.querySelector('.work-num');
        if (numNode) numNode.textContent = String(seq).padStart(2, '0');
        list.push(s);
      }
    }

    for (const key of getAllSlotKeys(slots)) {
      const cfg = slots[key];
      if (!cfg || !cfg.showInWorks) continue;
      const name = String(cfg.name || '').trim();
      const rawHref = sanitizeHref(cfg.href);
      if (!name || !rawHref) continue;
      if (!hasManagedWorks && isStaticWorkSlot(cfg)) continue;
      const nh = normHref(rawHref);
      if (seenHref.has(nh)) continue;
      seenHref.add(nh);

      seq += 1;
      const entry = buildWorkCardEntry({
        id: cfg.id || `work-slot-${key}`,
        name,
        href: rawHref,
        category: String(cfg.category || '').trim() || 'Project',
        desc: String(cfg.desc || '').trim() || String(cfg.note || '').trim(),
        story: String(cfg.story || '').trim(),
        slot: key,
        objectType: cfg.object,
        accent: cfg.accent || ''
      }, seq);
      mainEl.append(entry.el);
      list.push(entry);
    }

    allWorksList = list;
    if (worksArchiveApi) worksArchiveApi.refresh();
  }

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.id = 'desk';
  svg.setAttribute('role', 'group');
  svg.setAttribute('aria-label', 'lakP44 인터랙티브 작업실');

  // [시, 하늘 위, 하늘 아래, 벽 위, 벽 아래, 책상 위, 책상 아래, 별]
  const KEYS = [
    [0,    '#080e24', '#182952', '#1d2a31', '#131d24', '#6d4c37', '#442e21', 1],
    [5,    '#080e24', '#182952', '#1d2a31', '#131d24', '#6d4c37', '#442e21', 1],
    [6.5,  '#586694', '#e4a886', '#8d8988', '#6b6f77', '#7f583f', '#55392a', .35],
    [8.5,  '#6f9ec0', '#d8e4dc', '#c3cfc5', '#9eb2a7', '#997051', '#6f4e37', 0],
    [16,   '#719cbe', '#dce4d6', '#bfccc1', '#9ab0a4', '#987050', '#6e4e37', 0],
    [18.2, '#605285', '#ee9c6f', '#b99c90', '#937f84', '#8b5d40', '#5e3e2b', .28],
    [20,   '#10183a', '#35457a', '#283740', '#1a2730', '#6e4d38', '#462f22', 1],
    [24,   '#080e24', '#182952', '#1d2a31', '#131d24', '#6d4c37', '#442e21', 1]
  ];

  const TIME_MODES = [
    { key: 'auto',   label: 'AUTO',   hour: null },
    { key: 'day',    label: 'DAY',    hour: 11.0 },
    { key: 'sunset', label: 'SUNSET', hour: 18.25 },
    { key: 'night',  label: 'NIGHT',  hour: 21.5 },
    { key: 'dawn',   label: 'DAWN',   hour: 6.5 }
  ];

  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, t) => {
    const x = rgb(a), y = rgb(b);
    return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
  };
  const luminance = c => rgb(c).map(v => v / 255)
    .map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
    .reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
  const contrast = (a, b) => {
    const x = luminance(a), y = luminance(b);
    return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
  };
  const ink = (backgrounds, candidate) => {
    const worst = c => Math.min(...backgrounds.map(bg => contrast(bg, c)));
    if (worst(candidate) >= 4.6) return candidate;
    return worst('#111c18') >= worst('#f5efe3') ? '#111c18' : '#f5efe3';
  };

  const urlParams = new URLSearchParams(location.search);
  const urlHourParam = urlParams.get('h');
  const hasUrlHour = urlHourParam !== null && !Number.isNaN(+urlHourParam);
  const urlPageParam = urlParams.get('page');
  if (urlPageParam !== null && !Number.isNaN(+urlPageParam)) {
    pendingShelfPage = Math.max(0, Math.floor(+urlPageParam) - 1);
  }

  let timeModeIndex = 0;
  let lampByHand = null;

  const realHour = () => {
    const d = new Date();
    return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
  };

  const currentHour = () => {
    const mode = TIME_MODES[timeModeIndex];
    if (mode.hour !== null) return mode.hour;
    if (hasUrlHour) return ((+urlHourParam % 24) + 24) % 24;
    return realHour();
  };

  const formatClock = h => {
    const hh = Math.floor(h) % 24;
    const mm = Math.floor((h - Math.floor(h)) * 60);
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  };

  let lastLightSig = '';
  let lastLampOn = null;
  function light(force = false) {
    const h = currentHour();
    const i = Math.max(0, KEYS.findIndex((k, n) => n && h <= k[0]) - 1);
    const a = KEYS[i], b = KEYS[i + 1];
    const t = (h - a[0]) / (b[0] - a[0]);
    const c = n => mix(a[n], b[n], t);
    const sky1 = c(1), sky2 = c(2), wall1 = c(3), wall2 = c(4), desk1 = c(5), desk2 = c(6);
    const starVal = (a[7] + (b[7] - a[7]) * t).toFixed(3);
    const on = lampByHand ?? (h >= 17.3 || h < 6.8);
    const sig = `${sky1}|${sky2}|${wall1}|${wall2}|${desk1}|${desk2}|${starVal}|${timeModeIndex}`;
    const set = (key, value) => root.style.setProperty(key, value);

    if (force || sig !== lastLightSig) {
      lastLightSig = sig;
      const isLightWall = luminance(wall1) > 0.28;
      const wallInk = isLightWall ? '#14201c' : '#f5efe3';

      set('--sky1', sky1);
      set('--sky2', sky2);
      set('--wall1', wall1);
      set('--wall2', wall2);
      set('--desk1', desk1);
      set('--desk2', desk2);
      set('--star', starVal);
      set('--ink', wallInk);
      set('--ink-muted', isLightWall ? 'rgba(18,30,26,.72)' : 'rgba(245,239,227,.7)');
      set('--sky-ink', ink([mix(sky1, sky2, .05), mix(sky1, sky2, .2)], '#0c2234'));
      set('--desk-ink', ink([desk1, desk2], '#fff8eb'));
      set('--accent', isLightWall ? '#8c531f' : '#e8b66c');
      set('--accent-ink', isLightWall ? '#fffaf0' : '#17120c');
      set('--danger', isLightWall ? '#a82c1d' : '#ff9886');
      set('--glass', isLightWall ? 'rgba(251,247,239,.84)' : 'rgba(12,18,22,.62)');
      set('--glass-card-bg', isLightWall ? 'rgba(255,252,246,.46)' : 'rgba(12,20,26,.36)');
      set('--glass-card-border', isLightWall ? 'rgba(255,255,255,.58)' : 'rgba(255,248,234,.22)');
      set('--glass-card-sheen', isLightWall ? 'rgba(255,255,255,.72)' : 'rgba(255,250,240,.22)');
      set('--glass-card-text-shadow', isLightWall ? '0 1px 8px rgba(255,252,246,.65)' : '0 1px 10px rgba(4,9,13,.72)');
      set('--glass-border', isLightWall ? 'rgba(18,30,26,.16)' : 'rgba(255,248,234,.15)');
      set('--glass-hover', isLightWall ? 'rgba(18,30,26,.09)' : 'rgba(255,248,234,.12)');
      set('--card-bg', isLightWall ? 'rgba(255,252,245,.52)' : 'rgba(255,248,234,.045)');
      set('--card-hover-bg', isLightWall ? 'rgba(255,253,247,.76)' : 'rgba(255,248,234,.11)');
      set('--card-active-bg', isLightWall ? 'rgba(255,252,242,.95)' : 'rgba(255,236,198,.18)');
      set('--card-active-ring', isLightWall
        ? '0 0 0 2px rgba(214,148,72,.30), 0 8px 22px rgba(20,32,28,.12)'
        : '0 0 0 2px rgba(232,182,108,.34), 0 8px 24px rgba(0,0,0,.32)');
      set('--card-border', isLightWall ? 'rgba(18,30,26,.14)' : 'rgba(255,248,234,.12)');
      set('--wall', wall1);
      // 책 나눔함: 벽이 어두워질수록 초록을 밝혀 밤에도 묻히지 않게 한다
      const dim = Math.min(1, Math.max(0, (.42 - luminance(wall1)) / .32));
      [['#35604f', '#5f9a80'], ['#26493e', '#468069'], ['#142c28', '#346a54'], ['#44735f', '#74ad92'], ['#2f584a', '#539076'], ['#1a3630', '#3b765e'], ['#5b8d77', '#90c4aa'], ['#3f6d5b', '#6aa68b'], ['#264a40', '#4a856d']]
        .forEach(([day, night], i) => set(`--mb${i + 1}`, mix(day, night, dim)));
      set('--mbRim', (.16 + dim * .16).toFixed(3));
      set('--mbRimR', (.04 + dim * .20).toFixed(3));

      const metaTheme = document.querySelector('meta[name=theme-color]');
      if (metaTheme) metaTheme.content = wall1;
    }

    if (force || lastLampOn !== on) {
      lastLampOn = on;
      svg.classList.toggle('lit', on);
      const lamp = svg.querySelector('.lamp');
      if (lamp) lamp.setAttribute('aria-pressed', String(on));
      if (lampToggleBtn) lampToggleBtn.setAttribute('aria-pressed', String(on));
    }

    const mode = TIME_MODES[timeModeIndex];
    if (timeLabelEl && timeLabelEl.textContent !== mode.label) {
      timeLabelEl.textContent = mode.label;
    }

    updateWallClockDisplay(realHour());
    deskMotion.hour(h);
  }

  function cycleTimeMode() {
    timeModeIndex = (timeModeIndex + 1) % TIME_MODES.length;
    lampByHand = null;
    light();
  }

  function toggleLamp() {
    lampByHand = !svg.classList.contains('lit');
    light();
  }

  if (lampToggleBtn) lampToggleBtn.addEventListener('click', toggleLamp);
  if (timeToggleBtn) timeToggleBtn.addEventListener('click', cycleTimeMode);

  /* ── 하단 프로젝트 도크 + 자동 페이지 전환 컨트롤 ───────────────────── */
  const dockLinks = new Map();
  function renderDock(visibleItems, pageIndex, totalPages, isCompact = false) {
    if (!dockEl) return;
    dockEl.innerHTML = '';
    dockLinks.clear();

    if (isCompact) {
      // 모바일은 책장 바로 아래에 전용 < 01 / 02 > 페이지 전환 컨트롤이 있으므로 하단 중복 도크를 숨긴다.
      if (dockEl.parentElement) dockEl.parentElement.hidden = true;
      return;
    } else {
      if (dockEl.parentElement) dockEl.parentElement.hidden = false;
      for (const s of visibleItems) {
        const a = document.createElement('a');
        a.className = 'dock-item';
        a.href = s.href;
        a.dataset.site = s.id;
        if (s.target) a.target = s.target;
        if (s.rel) a.rel = s.rel;
        a.setAttribute('aria-label', s.ariaLabel);
        a.innerHTML = `<span class="dock-num">${esc(s.num)}</span><span>${esc(s.name)}</span><span class="dock-arrow" aria-hidden="true">↗</span>`;

        const activate = e => {
          setActiveSite(s.id);
          deskMotion.play(s.id);
          if (e && (e.type === 'focus' || e.pointerType === 'mouse' || e.pointerType === 'pen')) {
            const meta = resolveSiteMeta(s.id, s);
            showTooltip(a, {
              eyebrow: meta.eyebrow,
              title: meta.title,
              desc: meta.desc || '클릭해 프로젝트를 열어보세요.',
              hint: '↗'
            }, e.type === 'focus' ? null : e);
          }
        };
        const deactivate = () => {
          setActiveSite(null);
          hideTooltip(a);
        };
        a.addEventListener('pointerenter', activate);
        a.addEventListener('pointermove', e => {
          if (activeTipTarget === a && (e.pointerType === 'mouse' || e.pointerType === 'pen')) {
            positionTooltip(e.clientX, e.clientY);
          }
        });
        a.addEventListener('pointerleave', deactivate);
        a.addEventListener('pointerdown', () => hideTooltip());
        a.addEventListener('focus', e => { if (a.matches(':focus-visible')) activate(e); });
        a.addEventListener('blur', deactivate);
        dockEl.append(a);
        dockLinks.set(s.id, a);
      }
    }

    if (totalPages > 1) {
      const sep = document.createElement('span');
      sep.className = 'dock-sep';
      sep.setAttribute('aria-hidden', 'true');
      dockEl.append(sep);

      const pager = document.createElement('div');
      pager.className = 'dock-pager';
      pager.setAttribute('role', 'group');
      pager.setAttribute('aria-label', '책장 페이지 전환');

      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'dock-pager-btn';
      prevBtn.setAttribute('aria-label', '이전 책장');
      prevBtn.title = '이전 책장';
      prevBtn.textContent = '‹';
      prevBtn.addEventListener('click', () => {
        shelfPage = (pageIndex - 1 + totalPages) % totalPages;
        draw();
      });

      const label = document.createElement('span');
      label.className = 'dock-pager-label';
      label.textContent = `${String(pageIndex + 1).padStart(2, '0')} / ${String(totalPages).padStart(2, '0')}`;

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'dock-pager-btn';
      nextBtn.setAttribute('aria-label', '다음 책장');
      nextBtn.title = '다음 책장';
      nextBtn.textContent = '›';
      nextBtn.addEventListener('click', () => {
        shelfPage = (pageIndex + 1) % totalPages;
        draw();
      });

      pager.append(prevBtn, label, nextBtn);
      dockEl.append(pager);
    }
  }

  function setActiveSite(activeId) {
    for (const [id, el] of dockLinks.entries()) {
      el.classList.toggle('is-active', id === activeId);
    }
    for (const a of svg.querySelectorAll('a[data-site]')) {
      a.classList.toggle('is-active', a.dataset.site === activeId);
    }
  }

  /* ── PC 호버 글래스 툴팁 & 모바일 첫 탭 하단 미리보기 카드 ─────────── */
  function resolveSiteMeta(siteId, hint) {
    const hintHref = hint && hint.href ? normHref(hint.href) : '';
    const hintName = hint && hint.name ? String(hint.name).trim().toLowerCase() : '';
    const findIn = list =>
      (hintHref && list.find(w => normHref(w.href) === hintHref))
      || list.find(w => w.id === siteId)
      || (hintName && list.find(w => String(w.name || '').trim().toLowerCase() === hintName))
      || null;
    const matched = findIn(allWorksList) || findIn(siteList) || null;
    const href = (hint && hint.href) || (matched && matched.href) || '#';
    const isExt = /^https?:\/\//i.test(href);
    const ctaNode = matched && matched.el && matched.el.querySelector('.work-cta');
    const ctaRaw = ctaNode ? ctaNode.textContent.replace('↗', '').trim() : '';
    const cta = ctaRaw || (isExt ? '방문하기' : '열기');
    const target = (hint && hint.target) || (matched && matched.target) || (isNewTabLink(href) ? '_blank' : '');
    const rel = (hint && hint.rel) || (matched && matched.rel) || (target === '_blank' ? 'noopener noreferrer' : '');
    return {
      id: siteId,
      eyebrow: (matched && matched.category) || (hint && hint.category) || 'PROJECT',
      title: (matched && matched.name) || (hint && hint.name) || (hint && hint.ariaLabel) || '',
      desc: (matched && matched.desc) || (hint && (hint.desc || hint.note)) || '',
      cta,
      href,
      target,
      rel
    };
  }

  let tipW = 240, tipH = 76;
  function positionTooltip(clientX, clientY, anchorEl = null) {
    if (!tooltipEl || tooltipEl.hidden) return;
    const margin = 12;
    const tw = tipW || 240;
    const th = tipH || 76;
    let x, y;
    if (anchorEl) {
      const ar = anchorEl.getBoundingClientRect();
      x = ar.left + ar.width / 2 - tw / 2;
      y = ar.top - th - 12;
      if (y < margin) y = ar.bottom + 12;
    } else {
      x = clientX + 16;
      y = clientY - th - 16;
      if (x + tw > innerWidth - margin) x = clientX - tw - 16;
      if (y < margin) y = clientY + 20;
    }
    x = clamp(x, margin, Math.max(margin, innerWidth - tw - margin));
    y = clamp(y, margin, Math.max(margin, innerHeight - th - margin));
    tooltipEl.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
  }

  function showTooltip(targetEl, info, pointerEvent = null) {
    if (!tooltipEl || !info || !info.title || decoratorState.active) return;
    activeTipTarget = targetEl;
    if (stEyebrowEl) stEyebrowEl.textContent = info.eyebrow || '';
    if (stHintEl) {
      stHintEl.textContent = info.hint || '';
      stHintEl.hidden = !info.hint;
    }
    if (stTitleEl) stTitleEl.textContent = info.title;
    if (stDescEl) {
      stDescEl.textContent = info.desc || '';
      stDescEl.hidden = !info.desc;
    }
    tooltipEl.hidden = false;
    tooltipEl.setAttribute('aria-hidden', 'false');
    const tipRect = tooltipEl.getBoundingClientRect();
    tipW = tipRect.width || 240;
    tipH = tipRect.height || 76;
    if (pointerEvent && typeof pointerEvent.clientX === 'number') {
      positionTooltip(pointerEvent.clientX, pointerEvent.clientY);
    } else {
      positionTooltip(0, 0, targetEl);
    }
    requestAnimationFrame(() => {
      if (activeTipTarget === targetEl) tooltipEl.classList.add('is-open');
    });
  }

  function hideTooltip(onlyForEl = null) {
    if (!tooltipEl) return;
    if (onlyForEl && activeTipTarget && activeTipTarget !== onlyForEl) return;
    activeTipTarget = null;
    tooltipEl.classList.remove('is-open');
    tooltipEl.setAttribute('aria-hidden', 'true');
    setTimeout(() => {
      if (!activeTipTarget && !tooltipEl.classList.contains('is-open')) {
        tooltipEl.hidden = true;
      }
    }, 160);
  }

  function bindHoverTooltip(el, getInfo) {
    if (!el) return;
    el.addEventListener('pointerenter', e => {
      if (decoratorState.active) return;
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      showTooltip(el, getInfo(), e);
    });
    el.addEventListener('pointermove', e => {
      if (activeTipTarget !== el) return;
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      positionTooltip(e.clientX, e.clientY);
    });
    el.addEventListener('pointerleave', () => hideTooltip(el));
    el.addEventListener('pointerdown', () => hideTooltip(el));
    el.addEventListener('focus', () => {
      if (decoratorState.active || !el.matches(':focus-visible')) return;
      showTooltip(el, getInfo(), null);
    });
    el.addEventListener('blur', () => hideTooltip(el));
  }

  function openMobilePreview(meta) {
    if (!previewEl || !meta || decoratorState.active) return;
    previewSiteId = meta.id;
    if (spEyebrowEl) spEyebrowEl.textContent = meta.eyebrow || 'PROJECT';
    if (spTitleEl) spTitleEl.textContent = meta.title || '';
    if (spDescEl) {
      spDescEl.textContent = meta.desc || '아래 버튼을 눌러 프로젝트를 열어보세요.';
    }
    if (spCtaLinkEl) {
      spCtaLinkEl.href = meta.href || '#';
      if (meta.target) spCtaLinkEl.target = meta.target;
      else spCtaLinkEl.removeAttribute('target');
      if (meta.rel) spCtaLinkEl.rel = meta.rel;
      else spCtaLinkEl.removeAttribute('rel');
      spCtaLinkEl.setAttribute('aria-label', `${meta.title} ${meta.cta || '열기'}`);
    }
    if (spCtaTextEl) spCtaTextEl.textContent = meta.cta || '열기';
    setActiveSite(meta.id);
    previewEl.hidden = false;
    previewEl.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => {
      if (previewSiteId === meta.id) previewEl.classList.add('is-open');
    });
  }

  function closeMobilePreview() {
    if (!previewEl || !previewSiteId) return;
    previewSiteId = null;
    setActiveSite(null);
    previewEl.classList.remove('is-open');
    previewEl.setAttribute('aria-hidden', 'true');
    setTimeout(() => {
      if (!previewSiteId && !previewEl.classList.contains('is-open')) {
        previewEl.hidden = true;
      }
    }, 220);
  }

  if (spCloseBtn) spCloseBtn.addEventListener('click', closeMobilePreview);
  if (spCtaLinkEl) spCtaLinkEl.addEventListener('click', () => setTimeout(closeMobilePreview, 80));
  addEventListener('scroll', () => hideTooltip(), { passive: true });
  addEventListener('blur', () => hideTooltip());
  addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      hideTooltip();
      closeMobilePreview();
    }
  });
  document.addEventListener('pointerdown', e => {
    if (!previewSiteId || !previewEl || previewEl.hidden) return;
    if (previewEl.contains(e.target)) return;
    if (e.target && typeof e.target.closest === 'function' && e.target.closest('#desk a[data-site]')) return;
    closeMobilePreview();
  });

  /* ── book page illustrations ─────────────────────────────────────────── */
  const LEFT = 'M0-4C-34-26-92-28-124-15V-134C-92-146-34-144 0-123Z';
  const RIGHT = 'M0-4C34-26 92-28 124-15V-134C92-146 34-144 0-123Z';
  const pageLine = (d, color = '#806d58', w = 4.4, opacity = 1) =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" opacity="${opacity}"/>`;
  const starShape = (x, y, r = 8) => {
    const pts = Array.from({ length: 10 }, (_, i) => {
      const rr = i % 2 ? r * .43 : r, a = i * Math.PI / 5;
      return `${f(x + Math.sin(a) * rr)} ${f(y - Math.cos(a) * rr)}`;
    }).join('L');
    return `<path d="M${pts}Z" fill="#e3ad48"/>`;
  };
  const PAGES = [
    [
      pageLine('M-106-112Q-66-120-23-112', '#594a3d', 5.2) +
      pageLine('M-106-91Q-64-98-29-91', '#c56348', 4.1, .85) +
      pageLine('M-107-72Q-64-78-16-72', '#8d7b67', 3, .65) +
      pageLine('M-107-54Q-60-61-21-54', '#8d7b67', 3, .65) +
      pageLine('M-107-37Q-70-43-32-37', '#8d7b67', 3, .65) +
      pageLine('M-107-21Q-74-26-44-21', '#8d7b67', 3, .65),
      pageLine('M19-109Q56-117 101-110', '#594a3d', 5) +
      pageLine('M20-88Q63-97 100-89', '#d49f3e', 6.2, .92) +
      pageLine('M21-68Q56-75 90-69', '#8d7b67', 3, .65) +
      pageLine('M22-51Q53-57 82-51', '#8d7b67', 3, .65) +
      pageLine('M22-35Q44-39 64-35', '#8d7b67', 3, .65) +
      starShape(92, -39, 8.2)
    ],
    [
      `<g transform="translate(-103 -125) rotate(-2.5)"><rect width="74" height="48" rx="3" fill="#a7cbd4"/><circle cx="55" cy="15" r="6.8" fill="#f3cb66"/><path d="M0 40Q18 19 37 35T74 30V48H0Z" fill="#4c8c7b"/><path d="M0 43Q25 30 47 41T74 40V48H0Z" fill="#397365"/></g>` +
      pageLine('M-106-61Q-64-68-19-61', '#8d7b67', 3, .65) +
      pageLine('M-106-44Q-68-51-29-44', '#8d7b67', 3, .65) +
      pageLine('M-106-28Q-76-33-46-28', '#8d7b67', 3, .65),
      [0, 1, 2, 3, 4].map(i => starShape(21 + i * 16.5, -108 - [0, 3, 5, 6, 6][i], 6.4)).join('') +
      pageLine('M20-78Q56-85 91-78', '#c56348', 4.1, .86) +
      pageLine('M21-59Q60-67 99-59', '#8d7b67', 3, .65) +
      pageLine('M22-41Q57-48 88-41', '#8d7b67', 3, .65) +
      pageLine('M22-24Q46-29 69-24', '#8d7b67', 3, .65)
    ],
    [
      pageLine('M-106-113Q-66-120-23-113', '#594a3d', 5) +
      pageLine('M-106-92Q-60-99-19-92', '#d6a13d', 6, .9) +
      pageLine('M-107-71Q-66-78-21-71', '#8d7b67', 3, .65) +
      pageLine('M-107-53Q-62-60-25-53', '#8d7b67', 3, .65) +
      pageLine('M-107-36Q-74-42-42-36', '#8d7b67', 3, .65) +
      pageLine('M-107-19Q-80-24-56-19', '#8d7b67', 3, .65),
      pageLine('M20-109Q55-117 96-109', '#594a3d', 5) +
      pageLine('M21-88Q57-95 92-88', '#8d7b67', 3, .65) +
      `<g transform="translate(23 -68) rotate(2)"><path d="M0 0H74V40H0Z" fill="#e5b251"/><path d="M0 40Q18 18 37 34T74 26V40Z" fill="#b64f39"/><circle cx="55" cy="12" r="6.8" fill="#fff1cd"/></g>`
    ]
  ];
  const leaf = (side, i) => `<path d="${side ? RIGHT : LEFT}" fill="url(#${side ? 'pageRight' : 'pageLeft'})"/>` +
    PAGES[i % 3][side];

  function book(svg) {
    const L = svg.querySelector('.page-l');
    const R = svg.querySelector('.page-r');
    const turn = svg.querySelector('.turn');
    if (!L || !R || !turn) return null;
    let spread = 0;
    L.innerHTML = leaf(0, spread);
    R.innerHTML = leaf(1, spread);
    turn.innerHTML = '';
    return () => {
      const next = (spread + 1) % 3;
      R.innerHTML = leaf(1, next);
      turn.innerHTML = [leaf(1, spread), leaf(0, next)].map((x, i) =>
        `<g>${x}<path class="shade" d="${i ? LEFT : RIGHT}"/></g>`).join('');
      const [front, back] = turn.children;
      const shades = [...turn.querySelectorAll('.shade')];
      return [1.42, s => {
        const u = clamp(s / 1.42, 0, 1);
        const eased = u < .5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2;
        const angle = eased * Math.PI;
        const cos = Math.cos(angle), lift = Math.sin(angle) * .28;
        front.setAttribute('transform', `matrix(${f(Math.max(cos, .01))} ${f(-lift)} 0 1 0 0)`);
        back.setAttribute('transform', `matrix(${f(Math.max(-cos, .01))} ${f(lift)} 0 1 0 0)`);
        front.setAttribute('visibility', cos >= 0 ? 'visible' : 'hidden');
        back.setAttribute('visibility', cos < 0 ? 'visible' : 'hidden');
        const shadeOp = f(Math.sin(angle) * .17);
        for (const shade of shades) shade.setAttribute('opacity', shadeOp);
        if (u >= 1) {
          spread = next;
          L.innerHTML = leaf(0, next);
          turn.innerHTML = '';
        }
      }];
    };
  }

  /* ── clock dials ─────────────────────────────────────────────────────── */
  const SLOTS = [
    [0, 3, '#202e59'], [3, 6, '#7585b8'], [6, 9, '#e0ac54'], [9, 12, '#dc7f64'],
    [12, 15, '#72b4a6'], [15, 18, '#b2c775'], [18, 21, '#ac6558'], [21, 24, '#645291']
  ];
  const polar = (r, deg) => {
    const a = (deg - 90) * Math.PI / 180;
    return `${f(r * Math.cos(a))} ${f(r * Math.sin(a))}`;
  };
  function donut(rIn, rOut, a0, a1, fill, cls = 'slot') {
    const start = a0 / 24 * 360 + 1.15, end = a1 / 24 * 360 - 1.15;
    return `<path class="${cls}" fill="${fill}" d="M${polar(rOut, start)} A ${rOut} ${rOut} 0 0 1 ${polar(rOut, end)} ` +
      `L${polar(rIn, end)} A ${rIn} ${rIn} 0 0 0 ${polar(rIn, start)}Z"/>`;
  }
  const slotMarkup = SLOTS.map(s => donut(56, 89, s[0], s[1], s[2])).join('');
  const tickMarkup = Array.from({ length: 24 }, (_, i) => {
    const major = i % 6 === 0;
    const rad = (i * 15 - 90) * Math.PI / 180;
    return `<line x1="${f((major ? 92 : 94.5) * Math.cos(rad))}" y1="${f((major ? 92 : 94.5) * Math.sin(rad))}" ` +
      `x2="${f((major ? 98.5 : 97.5) * Math.cos(rad))}" y2="${f((major ? 98.5 : 97.5) * Math.sin(rad))}" stroke-width="${major ? '1.8' : '1.1'}"/>`;
  }).join('');

  function clock(svg) {
    const hand = svg.querySelector('.hand');
    const sliceEls = [...svg.querySelectorAll('.slot')];
    if (!hand) return null;
    let base = 0, spin = 0;
    const point = () => {
      const a = (base + spin) % 360;
      const h = a / 15;
      hand.setAttribute('transform', `rotate(${f(a)})`);
      sliceEls.forEach((el, i) => el.classList.toggle('on', h >= SLOTS[i][0] && h < SLOTS[i][1]));
    };
    return {
      setHour(h) { base = h / 24 * 360; point(); },
      play() {
        return [4.8, s => {
          const u = clamp(s / 4.8, 0, 1);
          spin = s >= 4.8 ? 0 : 360 * (u < .5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2);
          point();
        }];
      }
    };
  }

  /* ── 건축적 책장 프레임 & 칸(Bay) 렌더링 ────────────────────────────── */
  function renderCabinet(cabinet) {
    const { x, y, w, h, frame, bays, cols, dividerW } = cabinet;
    const innerX = x + frame, innerY = y + frame, innerW = w - frame * 2, innerH = h - frame * 2;

    let baysBg = '';
    for (const bay of bays) {
      baysBg += `
        <rect x="${f(bay.x)}" y="${f(bay.y)}" width="${f(bay.w)}" height="${f(bay.h)}" fill="url(#shelfBack)"/>
        <rect x="${f(bay.x)}" y="${f(bay.y)}" width="${f(bay.w)}" height="${f(Math.min(18, bay.h * .14))}" fill="#090605" opacity=".34"/>
        <rect x="${f(bay.x)}" y="${f(bay.y)}" width="7" height="${f(bay.h)}" fill="#090605" opacity=".2"/>
        <rect x="${f(bay.x + bay.w - 7)}" y="${f(bay.y)}" width="7" height="${f(bay.h)}" fill="#090605" opacity=".16"/>
        <rect x="${f(bay.x)}" y="${f(bay.surfaceY - 4)}" width="${f(bay.w)}" height="4" fill="#c79e72" opacity=".14"/>
        <rect x="${f(bay.x)}" y="${f(bay.plankY)}" width="${f(bay.w)}" height="${f(bay.plankH)}" fill="url(#shelfLip)"/>
        <rect x="${f(bay.x)}" y="${f(bay.plankY)}" width="${f(bay.w)}" height="1.5" fill="#fff3dd" opacity=".22"/>
        <rect x="${f(bay.x)}" y="${f(bay.plankY + bay.plankH - 1.5)}" width="${f(bay.w)}" height="1.5" fill="#120906" opacity=".35"/>`;
    }

    let dividers = '';
    if (cols > 1 && dividerW) {
      const colW = (innerW - dividerW * (cols - 1)) / cols;
      for (let c = 1; c < cols; c++) {
        const dx = innerX + c * colW + (c - 1) * dividerW;
        dividers += `<rect x="${f(dx)}" y="${f(innerY)}" width="${f(dividerW)}" height="${f(innerH)}" fill="url(#shelfFrame)"/>` +
          `<rect x="${f(dx)}" y="${f(innerY)}" width="1.2" height="${f(innerH)}" fill="#fff3dd" opacity=".14"/>`;
      }
    } else {
      for (const bay of bays) {
        if (!bay.hasDivider) continue;
        const dw = bay.dividerW || 8;
        const dx = bay.cx - dw / 2;
        dividers += `<rect x="${f(dx - 3)}" y="${f(bay.y)}" width="3" height="${f(bay.h)}" fill="#090605" opacity=".18"/>` +
          `<rect x="${f(dx + dw)}" y="${f(bay.y)}" width="3" height="${f(bay.h)}" fill="#090605" opacity=".14"/>` +
          `<rect x="${f(dx)}" y="${f(bay.y)}" width="${f(dw)}" height="${f(bay.h)}" fill="url(#shelfFrame)"/>` +
          `<rect x="${f(dx)}" y="${f(bay.y)}" width="1.2" height="${f(bay.h)}" fill="#fff3dd" opacity=".14"/>`;
      }
    }

    return `<g class="shelf" pointer-events="none">
      <rect x="${f(x + 5)}" y="${f(y + 8)}" width="${f(w)}" height="${f(h)}" rx="12" fill="#050a0c" opacity=".3" filter="url(#softBlur)"/>
      <rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="10" fill="url(#shelfFrame)"/>
      <rect x="${f(x + .5)}" y="${f(y + .5)}" width="${f(w - 1)}" height="${f(h - 1)}" rx="9.5" fill="none" stroke="#fff4df" stroke-opacity=".14" stroke-width="1"/>
      <rect x="${f(innerX)}" y="${f(innerY)}" width="${f(innerW)}" height="${f(innerH)}" rx="3" fill="#211814"/>
      ${baysBg}
      ${dividers}
      <rect x="${f(innerX)}" y="${f(innerY)}" width="${f(innerW)}" height="${f(innerH)}" rx="3" fill="none" stroke="#080504" stroke-opacity=".48" stroke-width="1.5"/>
    </g>`;
  }

  function fitInBay(bay, objW, objH, padXRatio = .09, padTopRatio = .12) {
    const padX = Math.max(10, bay.w * padXRatio);
    const padTop = Math.max(13, bay.h * padTopRatio);
    const rel = Number.isFinite(bay && bay.relScale) ? bay.relScale : 1;
    return Math.max(.12, Math.min((bay.w - padX * 2) / objW, (bay.h - padTop) / objH) * rel);
  }

  /* ── 큐레이션 장식 소품 (비어 있는 칸에만 자동 배치) ──────────────────── */
  function decorMonographs(bay) {
    const s = fitInBay(bay, 240, 114, .08, .18);
    return `<g clip-path="url(#clip-${bay.id})" pointer-events="none">
      <g transform="translate(${f(bay.cx)} ${f(bay.surfaceY)}) scale(${f(s)})">
        <ellipse cy="-1" rx="106" ry="5" fill="#070403" opacity=".32" filter="url(#softBlur)"/>
        <rect x="-102" y="-102" width="22" height="102" rx="2.5" fill="#3a4c56"/>
        <rect x="-102" y="-86" width="22" height="5" fill="#d9b474" opacity=".85"/>
        <rect x="-78" y="-90" width="18" height="90" rx="2.2" fill="#c7b89e"/>
        <rect x="-78" y="-76" width="18" height="2" fill="#6b5d4e" opacity=".45"/>
        <rect x="-58" y="-108" width="24" height="108" rx="2.5" fill="#9c4f3d"/>
        <rect x="-58" y="-92" width="24" height="4" fill="#f3dfc1" opacity=".6"/>
        <rect x="-32" y="-84" width="17" height="84" rx="2" fill="#4f6b5f"/>
        <g transform="translate(-4 0) rotate(-13)">
          <rect x="-10" y="-92" width="20" height="92" rx="2.2" fill="#dfd5c3"/>
          <rect x="-10" y="-76" width="20" height="6" fill="#2d3c47" opacity=".78"/>
        </g>
        <path d="M20 0V-48Q20-52 24-52H28V-4H44V0Z" fill="url(#brass)"/>
        <rect x="46" y="-22" width="58" height="22" rx="3" fill="#2e3b48"/>
        <rect x="52" y="-36" width="46" height="14" rx="2.5" fill="#d8cbb5"/>
        <circle cx="75" cy="-47" r="11" fill="url(#brass)"/>
        <circle cx="71.5" cy="-50.5" r="3.2" fill="#fff4d8" opacity=".42"/>
      </g>
    </g>`;
  }

  function decorCeramicPlant(bay) {
    const s = fitInBay(bay, 230, 128, .08, .14);
    return `<g clip-path="url(#clip-${bay.id})" pointer-events="none">
      <g transform="translate(${f(bay.cx)} ${f(bay.surfaceY)}) scale(${f(s)})">
        <ellipse cy="-1" rx="98" ry="5" fill="#070403" opacity=".32" filter="url(#softBlur)"/>
        <rect x="-98" y="-18" width="96" height="18" rx="3" fill="#dfd5c2"/>
        <rect x="-98" y="-14" width="96" height="3" fill="#b49d7e" opacity=".4"/>
        <rect x="-90" y="-33" width="80" height="15" rx="2.5" fill="#415b53"/>
        <rect x="-82" y="-28" width="32" height="4" rx="1" fill="#e9d29c" opacity=".65"/>
        <g transform="translate(46 0)">
          <path d="M-2 -64 C-8 -86 -20 -104 -30 -116" fill="none" stroke="#53725f" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M2 -64 C10 -88 22 -106 30 -120" fill="none" stroke="#476654" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M0 -64 C-2 -88 3 -102 6 -115" fill="none" stroke="#5f7f6b" stroke-width="1.9" stroke-linecap="round"/>
          <ellipse cx="-22" cy="-98" rx="10" ry="6" transform="rotate(-32 -22 -98)" fill="#6d8f79"/>
          <ellipse cx="-10" cy="-84" rx="9" ry="5.5" transform="rotate(-18 -10 -84)" fill="#587a65"/>
          <ellipse cx="-29" cy="-112" rx="8" ry="5" transform="rotate(-40 -29 -112)" fill="#7fa28b"/>
          <ellipse cx="20" cy="-102" rx="10" ry="6" transform="rotate(28 20 -102)" fill="#6a8c76"/>
          <ellipse cx="12" cy="-86" rx="8.5" ry="5.2" transform="rotate(18 12 -86)" fill="#557562"/>
          <ellipse cx="28" cy="-116" rx="7.5" ry="4.8" transform="rotate(35 28 -116)" fill="#81a38c"/>
          <ellipse cx="5" cy="-109" rx="7" ry="4.5" transform="rotate(-8 5 -109)" fill="#73957f"/>
          <path d="M-22 0 C-30 -18 -27 -44 -14 -56 L-11 -68 H11 L14 -56 C27 -44 30 -18 22 0 Z" fill="url(#mugGrad)"/>
          <path d="M-11 -68 H11" stroke="#c8bcaa" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M-22 -24 Q0 -18 22 -24" fill="none" stroke="#c9b498" stroke-opacity=".45" stroke-width="1.6"/>
        </g>
      </g>
    </g>`;
  }

  function decorArchiveBox(bay) {
    const s = fitInBay(bay, 236, 120, .08, .18);
    return `<g clip-path="url(#clip-${bay.id})" pointer-events="none">
      <g transform="translate(${f(bay.cx)} ${f(bay.surfaceY)}) scale(${f(s)})">
        <ellipse cy="-1" rx="102" ry="5" fill="#070403" opacity=".32" filter="url(#softBlur)"/>
        <rect x="-102" y="-56" width="124" height="56" rx="4" fill="#32404a"/>
        <rect x="-102" y="-56" width="124" height="12" rx="3" fill="#3d4e5a"/>
        <rect x="-56" y="-34" width="32" height="14" rx="2" fill="#e9dec9" opacity=".9"/>
        <rect x="-48" y="-28" width="16" height="2.2" rx="1" fill="#5e5245" opacity=".7"/>
        <circle cx="-40" cy="-12" r="3.6" fill="none" stroke="#d9b474" stroke-width="1.6"/>
        <rect x="34" y="-96" width="19" height="96" rx="2.2" fill="#a55742"/>
        <rect x="55" y="-82" width="17" height="82" rx="2" fill="#dfd5c2"/>
        <path d="M78 0 V-42 A14 14 0 0 1 106 -42 V0 H97 V-40 A5 5 0 0 0 87 -40 V0 Z" fill="#d9cbb5"/>
      </g>
    </g>`;
  }

  function decorStudioAudio(bay) {
    // 우측 하단 칸: 미니멀 스튜디오 스피커 & 가로 아트북 스택 (좌측 하단 보관함과 차별화)
    const s = fitInBay(bay, 236, 120, .08, .18);
    return `<g clip-path="url(#clip-${bay.id})" pointer-events="none">
      <g transform="translate(${f(bay.cx)} ${f(bay.surfaceY)}) scale(${f(s)})">
        <ellipse cy="-1" rx="102" ry="5" fill="#070403" opacity=".32" filter="url(#softBlur)"/>
        <!-- 가로 아트북 3권 -->
        <rect x="-102" y="-16" width="114" height="16" rx="2.5" fill="#3a4c56"/>
        <rect x="-96" y="-30" width="102" height="14" rx="2.5" fill="#dfd5c2"/>
        <rect x="-86" y="-42" width="84" height="12" rx="2.2" fill="#a85b46"/>
        <rect x="-78" y="-38" width="28" height="3.2" rx="1.2" fill="#f5e3c2" opacity=".7"/>
        <!-- 미니멀 월넛·매트블랙 스튜디오 스피커 -->
        <g transform="translate(58 0)">
          <rect x="-38" y="-88" width="76" height="88" rx="7" fill="#27323d"/>
          <rect x="-34" y="-84" width="68" height="80" rx="5" fill="#1c242d"/>
          <circle cx="0" cy="-60" r="11" fill="#2d3946" stroke="#d5b378" stroke-opacity=".5" stroke-width="1.4"/>
          <circle cx="0" cy="-60" r="4" fill="#121820"/>
          <circle cx="0" cy="-26" r="20" fill="#293440" stroke="#fff4df" stroke-opacity=".14" stroke-width="1.5"/>
          <circle cx="0" cy="-26" r="8" fill="#141a22"/>
          <circle cx="24" cy="-76" r="2.2" fill="#e5ba68" opacity=".85"/>
        </g>
      </g>
    </g>`;
  }

  const BAY_DECOR = {
    'left-0': decorMonographs,
    'left-1': decorMonographs,
    'left-2': decorArchiveBox,
    'right-0': decorCeramicPlant,
    'right-1': decorCeramicPlant,
    'right-2': decorStudioAudio,
    'mob-0': decorMonographs,
    'mob-1': decorCeramicPlant,
    'mob-2': decorStudioAudio
  };

  /* ── 8종 디자이너 오브젝트 프리셋 빌더 ──────────────────────────────── */
  function buildBookInBay(bay) {
    const padXRatio = bay.w < 175 ? .065 : .105;
    const s = fitInBay(bay, 286, 200, padXRatio, .12);
    const openBook = `<ellipse class="object-shadow" cy="-60" rx="140" ry="11" filter="url(#softBlur)"/>
      <g transform="translate(0 -66)">
        <path d="M-132-12C-91-26-35-22 0-1 35-22 91-26 132-12v9C91-16 35-12 0 8-35-12-91-16-132-3z" fill="url(#bookCover)"/>
        <path d="M-129-2C-89-13-37-10 0 10 37-10 89-13 129-2" fill="none" stroke="#7e2d24" stroke-opacity=".42" stroke-width="2.4"/>
        <path d="${LEFT}" transform="translate(0 5)" fill="#c9b79b"/>
        <path d="${RIGHT}" transform="translate(0 5)" fill="#d0bea2"/>
        <path d="${LEFT}" fill="url(#pageLeft)"/>
        <path d="${RIGHT}" fill="url(#pageRight)"/>
        <path d="M0-123V-3" fill="none" stroke="#8e765b" stroke-opacity=".32" stroke-width="12" filter="url(#softBlur)"/>
        <g class="page-l"></g><g class="page-r"></g>
        <path d="M3-122C5-90 2-62 6-38L12-47L19-34C16-66 12-96 10-122Z" fill="#263c89"/>
        <path d="M3-122C5-90 2-62 6-38" fill="none" stroke="#6c82db" stroke-opacity=".75" stroke-width="1.5"/>
        <path d="M0-124V-3" fill="none" stroke="#fff9eb" stroke-opacity=".38" stroke-width="1.4"/>
        <g class="turn"></g>
      </g>`;
    const bookStack = `<g transform="translate(0 -30)">
      <rect x="-130" y="-34" width="260" height="34" rx="4.5" fill="url(#stackBlue)"/>
      <path d="M-130-7H130" stroke="#e4b765" stroke-width="4.5"/>
      <path d="M-104-32V-2M90-32V-2" stroke="#f2ebdb" stroke-width="5" opacity=".9"/>
      <rect x="-106" y="-61" width="212" height="27" rx="4" fill="url(#stackGold)"/>
      <path d="M-86-60V-35" stroke="#a64933" stroke-width="5"/>
      <path d="M-102-57H102" stroke="#fff4d4" stroke-opacity=".48" stroke-width="2"/>
    </g>`;

    return `<g clip-path="url(#clip-${bay.id})">
      <g transform="translate(${f(bay.cx)} ${f(bay.surfaceY)}) scale(${f(s)})">
        <ellipse cy="-1" rx="126" ry="6.5" fill="#070403" opacity=".38" filter="url(#softBlur)"/>
        <g class="lift"><g transform="translate(0 30)">${bookStack}${openBook}</g></g>
      </g>
    </g>`;
  }

  function buildClockInBay(bay, _item, ctx) {
    const s = fitInBay(bay, 238, 248, .08, .12);
    const clockFigure = `<ellipse class="object-shadow" cy="-3" rx="92" ry="8" filter="url(#softBlur)"/>
      <path d="M-50 0L-34-40Q-32-47-23-47H23Q32-47 34-40L50 0Z" fill="url(#clockBase)"/>
      <path d="M-40-3H40" stroke="#c9a569" stroke-opacity=".55" stroke-width="1.5"/>
      <g transform="translate(0 -122)">
        <circle r="112" fill="#071327" opacity=".25" filter="url(#softBlur)"/>
        <circle r="108" fill="url(#clockOuter)"/>
        <circle r="107" fill="none" stroke="url(#clockRim)" stroke-width="2.2" opacity=".78"/>
        <circle r="99" fill="url(#clockFace)"/>
        <circle r="99" fill="none" stroke="#5d4b3d" stroke-opacity=".16" stroke-width="2"/>
        ${slotMarkup}
        <g fill="none" stroke="#273048" stroke-linecap="round" opacity=".68">${tickMarkup}</g>
        <circle r="53" fill="url(#clockCenter)"/>
        <circle r="53" fill="none" stroke="#f9f1e2" stroke-opacity=".22" stroke-width="1.2"/>
        <path class="sec" style="animation-delay:-${ctx.seconds}s" d="M0 14V-76" fill="none" stroke="#da6b4c" stroke-width="1.7" stroke-linecap="round"/>
        <g class="hand">
          <path d="M-4 14L-3.8-56L-8.5-56L0-80L8.5-56L3.8-56L4 14Z" fill="#1c2a43"/>
          <circle cy="-72" r="5" fill="#d7e77a" stroke="#1c2a43" stroke-width="1.9"/>
        </g>
        <circle r="15" fill="#1a2942"/><circle r="5.8" fill="#d7e77a"/>
        <path d="M-76-42A87 87 0 0 1 -25-90" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2.4" stroke-linecap="round"/>
      </g>`;

    return `<g clip-path="url(#clip-${bay.id})">
      <g transform="translate(${f(bay.cx)} ${f(bay.surfaceY)}) scale(${f(s)})">
        <g class="lift">${clockFigure}</g>
      </g>
    </g>`;
  }

  function phoneArtwork() {
    return `<ellipse cy="-1" rx="74" ry="6.5" fill="#070403" opacity=".4" filter="url(#softBlur)"/>
      <ellipse class="phone-halo" cy="-106" rx="92" ry="102" fill="url(#phoneHalo)"/>
      <g transform="translate(36 -24) rotate(9)">
        <rect x="-24" y="-110" width="66" height="84" rx="4" fill="#f5ede0"/>
        <rect x="-18" y="-104" width="54" height="54" rx="2" fill="#d88f6c"/>
        <path d="M-18 -64 Q-2 -80 14 -68 T36 -74 V-50 H-18 Z" fill="#5b4358" opacity=".68"/>
        <circle cx="22" cy="-90" r="6" fill="#fde3a7"/>
        <rect x="-14" y="-40" width="32" height="3.2" rx="1.5" fill="#8b7a68" opacity=".6"/>
        <rect x="-14" y="-33" width="20" height="2.4" rx="1.2" fill="#8b7a68" opacity=".4"/>
      </g>
      <g class="lift">
        <g transform="translate(-8 -10)">
          <rect x="-48" y="-186" width="96" height="186" rx="16" fill="url(#phoneBody)"/>
          <rect x="-47" y="-185" width="94" height="184" rx="15.2" fill="none" stroke="#fff4e0" stroke-opacity=".26" stroke-width="1.3"/>
          <rect x="-41" y="-179" width="82" height="172" rx="11" fill="url(#phoneScreen)"/>
          <rect x="-41" y="-179" width="82" height="172" rx="11" fill="url(#phoneScreenShade)"/>
          <rect x="-14" y="-174" width="28" height="5.5" rx="2.75" fill="#0d111d"/>
          <circle cx="-26" cy="-157" r="6.5" fill="#fff3dc" fill-opacity=".92"/>
          <circle cx="-26" cy="-157" r="4.2" fill="#d86c57"/>
          <rect x="-16" y="-160.5" width="42" height="3.6" rx="1.8" fill="#fffaf0" opacity=".92"/>
          <rect x="-16" y="-154" width="26" height="2.6" rx="1.3" fill="#fffaf0" opacity=".55"/>
          <rect x="-33" y="-143" width="31" height="31" rx="4.5" fill="#fff5e3" fill-opacity=".9"/>
          <rect x="-28" y="-137" width="21" height="14" rx="2" fill="#3b5e66"/>
          <rect x="-28" y="-120" width="14" height="2.5" rx="1" fill="#8c7a69"/>
          <rect x="2" y="-143" width="31" height="31" rx="4.5" fill="#fae2c3" fill-opacity=".92"/>
          <circle cx="17.5" cy="-127.5" r="8.5" fill="#cf674d"/>
          <ellipse cx="17.5" cy="-127.5" rx="13" ry="3.2" fill="none" stroke="#fff4dc" stroke-width="1.4" transform="rotate(-16 17.5 -127.5)"/>
          <rect x="-33" y="-108" width="31" height="31" rx="4.5" fill="#e6d7e8" fill-opacity=".9"/>
          <rect x="-26" y="-101" width="17" height="17" rx="2" fill="#5e4b82"/>
          <rect x="-22" y="-96" width="9" height="7" rx="1" fill="#f7c873"/>
          <rect x="2" y="-108" width="31" height="31" rx="4.5" fill="#d8e6de" fill-opacity=".92"/>
          <path d="M8 -85 L15 -97 L21 -89 L26 -94 L30 -85 Z" fill="#467363"/>
          <g transform="translate(-24 -64)">
            <g class="phone-heart">
              <path d="M0 5 C-6 0.5 -8.5 -3.5 -5 -6 C-2.5 -7.8 0 -5.2 0 -3.5 C0 -5.2 2.5 -7.8 5 -6 C8.5 -3.5 6 0.5 0 5 Z" fill="#ffdfd4"/>
            </g>
          </g>
          <rect x="-12" y="-66" width="44" height="3.2" rx="1.6" fill="#fffaf0" opacity=".68"/>
          <rect x="-12" y="-59" width="28" height="2.6" rx="1.3" fill="#fffaf0" opacity=".42"/>
          <g transform="translate(0 -34)" fill="none" stroke="#fffaf3" stroke-opacity=".82" stroke-width="2">
            <rect x="-10" y="-10" width="20" height="20" rx="5.5"/>
            <circle r="4.5"/>
            <circle cx="5" cy="-5.2" r="1.2" fill="#fffaf3" stroke="none"/>
          </g>
          <g clip-path="url(#shelfPhoneScreenClip)">
            <g class="phone-sheen" opacity="0" transform="translate(-110 0)">
              <path d="M-24 -179 H-6 L-36 -7 H-54 Z" fill="#fff"/>
            </g>
            <path d="M-41-104L-18-179H-6L-41-66Z" fill="#fff" opacity=".08"/>
          </g>
          <path d="M-18-13H18" stroke="#fff" stroke-opacity=".55" stroke-width="2.2" stroke-linecap="round"/>
        </g>
      </g>
      <path d="M-46 0 L-38 -15 Q-36 -19 -30 -19 H14 Q20 -19 22 -15 L30 0 Z" fill="url(#brass)"/>
      <rect x="-40" y="-4" width="64" height="4" rx="2" fill="#5e4327" opacity=".45"/>`;
  }

  function buildPhoneInBay(bay) {
    const s = fitInBay(bay, 190, 206, .09, .10);
    return `<g clip-path="url(#clip-${bay.id})">
      <g transform="translate(${f(bay.cx)} ${f(bay.surfaceY)}) scale(${f(s)})">
        ${phoneArtwork()}
      </g>
    </g>`;
  }

  // 책상 상판 위에 자연스럽게 살짝 비스듬히 눕혀 둔 2.5D 스마트폰 (거치대 없이 일상적인 구도)
  function buildDeskPhoneAnchor(item, cx, surfaceY, scale, plateY, plateH, isDecorMode = false) {
    const s = clamp(scale, .46, .85);
    const hitW = Math.max(122, 148 * s);
    const hitTop = surfaceY - 38 * s;
    const hitH = (plateY + plateH + 4) - hitTop;
    const plateW = Math.max(106, Math.min(144, hitW));
    const plateX = cx - plateW / 2;
    const fs = clamp(plateH * .54, 10.5, 12.5);
    const baseline = plateY + plateH * .71;
    const targetAttr = item.target ? ` target="${esc(item.target)}"` : '';
    const relAttr = item.rel ? ` rel="${esc(item.rel)}"` : '';

    const plateNode = item.name ? `
      <g class="shelf-plate" pointer-events="none">
        <rect class="plate-bg" x="${f(plateX)}" y="${f(plateY)}" width="${f(plateW)}" height="${f(plateH)}" rx="${f(plateH / 2)}" fill="#140c08" fill-opacity=".34" stroke="#f5deb3" stroke-opacity=".34" stroke-width="1"/>
        <text class="name shelf-name shelf-name--sans" data-label="${esc(item.id)}" data-maxw="${f(plateW - 18)}" data-maxh="${f(plateH - 4)}" x="${f(cx)}" y="${f(baseline)}" font-size="${f(fs)}" text-anchor="middle">${esc(item.name)}</text>
      </g>` : '';

    const phoneInner = `
      <rect x="${f(cx - hitW / 2)}" y="${f(hitTop)}" width="${f(hitW)}" height="${f(hitH)}" rx="12" fill="transparent"/>
      <!-- 화면 빛이 월넛 책상 위로 은은히 번지는 글로우 -->
      <ellipse class="phone-halo" cx="${f(cx)}" cy="${f(surfaceY - 4 * s)}" rx="${f(84 * s)}" ry="${f(26 * s)}" fill="url(#phoneHalo)"/>
      <g transform="translate(${f(cx)} ${f(surfaceY)}) scale(${f(s)})">
        <!-- 책상 밀착 그림자 -->
        <ellipse cx="2" cy="5" rx="64" ry="15" fill="#060302" opacity=".46" filter="url(#softBlur)"/>
        <g class="lift">
          <!-- 살짝 비스듬히 눕힌 2.5D 스마트폰 (상판 원근 투영) -->
          <g transform="translate(0 -6) scale(1 .52) rotate(-11)">
            <!-- 하단 메탈 프레임 두께 (입체감) -->
            <rect x="-66" y="-26" width="132" height="72" rx="14" fill="#101522"/>
            <rect x="-66" y="-29" width="132" height="70" rx="14" fill="url(#phoneBody)"/>
            <rect x="-65" y="-28" width="130" height="68" rx="13.2" fill="none" stroke="#fff4df" stroke-opacity=".28" stroke-width="1.6"/>
            <!-- 켜진 북스타그램 화면 -->
            <rect x="-58" y="-22" width="116" height="56" rx="9" fill="url(#phoneScreen)"/>
            <rect x="-58" y="-22" width="116" height="56" rx="9" fill="url(#phoneScreenShade)"/>
            <!-- 좌측 다이나믹 아일랜드 -->
            <rect x="-53" y="-6" width="4.5" height="22" rx="2.2" fill="#0d111d"/>
            <!-- 미니 인스타그램 로고 + 피드 타일 -->
            <g transform="translate(-26 6)" fill="none" stroke="#fffaf3" stroke-width="2.6">
              <rect x="-12" y="-12" width="24" height="24" rx="6.5"/>
              <circle r="5.5"/>
              <circle cx="6.2" cy="-6.2" r="1.5" fill="#fffaf3" stroke="none"/>
            </g>
            <!-- 미니 북노트 썸네일 2장 + 하트 -->
            <rect x="-2" y="-12" width="22" height="22" rx="4" fill="#fff5e4" fill-opacity=".9"/>
            <rect x="2" y="-7" width="14" height="9" rx="1.8" fill="#3a5e66"/>
            <rect x="2" y="5" width="9" height="2" rx="1" fill="#8b7967"/>
            <rect x="25" y="-12" width="22" height="22" rx="4" fill="#fae1c2" fill-opacity=".92"/>
            <circle cx="36" cy="-1" r="6" fill="#cf674d"/>
            <g transform="translate(8 19)">
              <g class="phone-heart">
                <path d="M0 4.5 C-5 .5 -7 -3 -4 -5 C-2 -6.5 0 -4.2 0 -2.8 C0 -4.2 2 -6.5 4 -5 C7 -3 5 .5 0 4.5 Z" fill="#ffe1d6"/>
              </g>
            </g>
            <rect x="18" y="16.5" width="28" height="3.2" rx="1.6" fill="#fffaf0" opacity=".72"/>
            <!-- 유리 광택 & 시머 (화면 영역 내부로 엄격 클리핑) -->
            <g clip-path="url(#deskPhoneScreenClip)">
              <g class="phone-sheen" opacity="0" transform="translate(-110 0)">
                <path d="M-24 -22 H-4 L-30 34 H-50 Z" fill="#fff"/>
              </g>
              <path d="M-58 4 L-26 -22 H-10 L-58 18 Z" fill="#fff" opacity=".11"/>
            </g>
          </g>
        </g>
      </g>${plateNode}
      <rect class="ring" x="${f(cx - hitW / 2)}" y="${f(hitTop)}" width="${f(hitW)}" height="${f(hitH)}" rx="12"/>`;

    if (isDecorMode) {
      return `<g class="desk-phone shelf-decor-item" pointer-events="none">${phoneInner}</g>`;
    }
    const safeHref = sanitizeHref(item.href);
    if (safeHref) {
      return `<a class="desk-phone instagram-phone" data-site="${esc(item.id)}" href="${esc(safeHref)}"${targetAttr}${relAttr} aria-label="${esc(item.ariaLabel)}">${phoneInner}</a>`;
    }
    if (item.note) {
      return `<g class="desk-phone shelf-note-item instagram-phone" role="button" tabindex="0" data-site="${esc(item.id)}" data-note-id="${esc(item.id)}" aria-label="${esc(item.ariaLabel)} 메모 보기">${phoneInner}</g>`;
    }
    return `<g class="desk-phone shelf-decor-item" pointer-events="none">${phoneInner}</g>`;
  }

  function buildLaptopInBay(bay, item) {
    const accent = item.accent || '#73b3a8';
    const s = fitInBay(bay, 256, 166, .09, .14);
    return `<g clip-path="url(#clip-${bay.id})">
      <g transform="translate(${f(bay.cx)} ${f(bay.surfaceY)}) scale(${f(s)})">
        <ellipse cy="-1" rx="112" ry="6" fill="#070403" opacity=".38" filter="url(#softBlur)"/>
        <g class="lift">
          <!-- 스크린 덮개 -->
          <rect x="-98" y="-152" width="196" height="132" rx="10" fill="url(#phoneBody)"/>
          <rect x="-97" y="-151" width="194" height="130" rx="9.5" fill="none" stroke="#fff4df" stroke-opacity=".22" stroke-width="1.2"/>
          <rect x="-89" y="-142" width="178" height="114" rx="5" fill="#131c29"/>
          <!-- 미니 에디토리얼 UI/코드 캔버스 -->
          <circle cx="-78" cy="-133" r="2.6" fill="#df7a63"/>
          <circle cx="-69" cy="-133" r="2.6" fill="#e5ba62"/>
          <circle cx="-60" cy="-133" r="2.6" fill="#6fb08f"/>
          <rect x="-79" y="-122" width="54" height="82" rx="4" fill="#1c2a3a"/>
          <rect x="-72" y="-113" width="34" height="5" rx="2" fill="${esc(accent)}"/>
          <rect x="-72" y="-102" width="40" height="3.5" rx="1.5" fill="#dce6ec" opacity=".55"/>
          <rect x="-72" y="-93" width="30" height="3.5" rx="1.5" fill="#dce6ec" opacity=".35"/>
          <rect x="-72" y="-76" width="38" height="28" rx="3" fill="${esc(accent)}" opacity=".28"/>
          <rect x="-17" y="-122" width="96" height="48" rx="4" fill="${esc(accent)}" opacity=".88"/>
          <circle cx="54" cy="-103" r="11" fill="#fff5df" opacity=".88"/>
          <path d="M-17 -82 Q12 -106 38 -88 T79 -94 V-74 H-17 Z" fill="#1b2d3e" opacity=".42"/>
          <rect x="-17" y="-66" width="44" height="26" rx="4" fill="#233346"/>
          <rect x="35" y="-66" width="44" height="26" rx="4" fill="#2c3e52"/>
          <rect x="-89" y="-142" width="178" height="114" rx="5" fill="none" stroke="#fff" stroke-opacity=".08"/>
          <!-- 알루미늄 베이스 -->
          <path d="M-116 -14 H116 L122 -5 Q122 0 114 0 H-114 Q-122 0 -122 -5 Z" fill="url(#mugGrad)"/>
          <rect x="-26" y="-14" width="52" height="4.5" rx="2" fill="#8b8274" opacity=".55"/>
          <rect x="-114" y="-3" width="228" height="3" rx="1.5" fill="#5e5549" opacity=".35"/>
        </g>
      </g>
    </g>`;
  }

  function buildFolioInBay(bay, item) {
    const accent = item.accent || '#b95842';
    const s = fitInBay(bay, 234, 188, .10, .12);
    return `<g clip-path="url(#clip-${bay.id})">
      <g transform="translate(${f(bay.cx)} ${f(bay.surfaceY)}) scale(${f(s)})">
        <ellipse cy="-1" rx="96" ry="6" fill="#070403" opacity=".36" filter="url(#softBlur)"/>
        <g class="lift">
          <!-- 뒤쪽 스탠딩 하드커버 포트폴리오 -->
          <g transform="translate(-14 0) rotate(-6)">
            <rect x="-56" y="-176" width="118" height="170" rx="5" fill="#2c3d49"/>
            <rect x="-56" y="-176" width="14" height="170" rx="3" fill="#202e38"/>
            <rect x="-32" y="-154" width="76" height="44" rx="3" fill="${esc(accent)}" opacity=".9"/>
            <rect x="-24" y="-96" width="54" height="4.5" rx="2" fill="#f3e8d2" opacity=".82"/>
            <rect x="-24" y="-85" width="36" height="3.2" rx="1.5" fill="#f3e8d2" opacity=".48"/>
          </g>
          <!-- 앞쪽 린넨 디자인 모노그래프 -->
          <g transform="translate(26 0) rotate(5)">
            <rect x="-48" y="-146" width="102" height="142" rx="4.5" fill="#efe6d6"/>
            <rect x="-48" y="-146" width="11" height="142" rx="2.5" fill="#d5c6ae"/>
            <rect x="-28" y="-128" width="66" height="66" rx="3" fill="${esc(accent)}"/>
            <circle cx="5" cy="-95" r="18" fill="#f8ecd4" opacity=".9"/>
            <path d="M-22 -48 H32" stroke="#473c33" stroke-width="4" stroke-linecap="round"/>
            <path d="M-22 -36 H14" stroke="#8b7a67" stroke-width="3" stroke-linecap="round"/>
            <!-- 황동 클립 -->
            <rect x="18" y="-154" width="14" height="22" rx="4" fill="url(#brass)"/>
          </g>
        </g>
      </g>
    </g>`;
  }

  function buildCameraInBay(bay, item) {
    const accent = item.accent || '#d69952';
    const s = fitInBay(bay, 224, 158, .09, .14);
    return `<g clip-path="url(#clip-${bay.id})">
      <g transform="translate(${f(bay.cx)} ${f(bay.surfaceY)}) scale(${f(s)})">
        <ellipse cy="-1" rx="96" ry="6" fill="#070403" opacity=".38" filter="url(#softBlur)"/>
        <g class="lift">
          <g class="cam-body">
            <!-- 상단 다이얼 & 셔터 버튼 -->
            <rect x="-74" y="-144" width="28" height="14" rx="3" fill="url(#brass)"/>
            <rect x="44" y="-146" width="20" height="16" rx="3" fill="#cfc6b7"/>
            <g class="cam-shutter">
              <rect x="70" y="-138" width="12" height="8" rx="2.5" fill="#b89158"/>
              <circle cx="76" cy="-138" r="6.5" fill="${esc(accent)}"/>
            </g>
            <!-- 실버 탑 플레이트 -->
            <rect x="-98" y="-132" width="196" height="36" rx="9" fill="url(#mugGrad)"/>
            <rect x="-78" y="-122" width="32" height="16" rx="3.5" fill="#182330"/>
            <rect x="-74" y="-119" width="12" height="10" rx="2" fill="#598399" opacity=".7"/>
            <!-- 플래시 램프 -->
            <rect x="52" y="-121" width="22" height="14" rx="4" fill="#232c38"/>
            <rect x="55" y="-118.5" width="16" height="9" rx="2.5" fill="${esc(accent)}" opacity=".9"/>
            <!-- 매트 차콜 바디 -->
            <rect x="-98" y="-102" width="196" height="102" rx="11" fill="url(#phoneBody)"/>
            <rect x="-98" y="-102" width="196" height="2" fill="#fff4df" opacity=".2"/>
            <!-- 광학 렌즈 & 조리개 셔터 -->
            <circle cx="6" cy="-52" r="46" fill="#121822" stroke="url(#clockRim)" stroke-width="3.5"/>
            <circle cx="6" cy="-52" r="36" fill="#1b2636" stroke="#fff" stroke-opacity=".14" stroke-width="1.5"/>
            <circle cx="6" cy="-52" r="24" fill="#0b121c"/>
            <circle cx="6" cy="-52" r="15" fill="#234157" opacity=".82"/>
            <circle cx="-2" cy="-60" r="5.5" fill="#b8e4f0" opacity=".72"/>
            <circle cx="13" cy="-44" r="2.8" fill="#ffd9a0" opacity=".55"/>
            <circle class="cam-aperture" cx="6" cy="-52" r="24" fill="#0a1019" opacity="0"/>
            <!-- 플래시 섬광 (칸 클리핑 내부에서 자연스럽게 번짐) -->
            <g class="cam-flash" transform="translate(63 -114)" opacity="0" pointer-events="none">
              <circle r="76" fill="url(#camFlashGlow)"/>
              <circle r="24" fill="#fffdf4" opacity=".88" filter="url(#softBlur)"/>
              <path d="M0-42L5-5L42 0L5 5L0 42L-5 5L-42 0L-5-5Z" fill="#fffaf0" opacity=".95"/>
              <path d="M-22-22L-3-3L22 22M22-22L3-3L-22 22" stroke="#fff4d6" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>
            </g>
          </g>
        </g>
      </g>
    </g>`;
  }

  function buildVinylInBay(bay, item) {
    const accent = item.accent || '#cf6a52';
    const s = fitInBay(bay, 246, 186, .09, .12);
    return `<g clip-path="url(#clip-${bay.id})">
      <g transform="translate(${f(bay.cx)} ${f(bay.surfaceY)}) scale(${f(s)})">
        <ellipse cy="-1" rx="106" ry="6" fill="#070403" opacity=".38" filter="url(#softBlur)"/>
        <g class="lift">
          <!-- 오른쪽으로 살짝 나온 블랙 바이닐 -->
          <g transform="translate(36 -86)">
            <circle r="76" fill="#151920"/>
            <circle r="68" fill="none" stroke="#fff" stroke-opacity=".07" stroke-width="1.5"/>
            <circle r="54" fill="none" stroke="#fff" stroke-opacity=".06" stroke-width="1.2"/>
            <circle r="40" fill="none" stroke="#fff" stroke-opacity=".06" stroke-width="1.2"/>
            <circle r="24" fill="${esc(accent)}"/>
            <circle r="5.5" fill="#151920"/>
          </g>
          <!-- 아트 앨범 재킷 -->
          <rect x="-106" y="-172" width="166" height="172" rx="5" fill="#efe6d6"/>
          <rect x="-106" y="-172" width="166" height="172" rx="5" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="1.2"/>
          <rect x="-94" y="-160" width="142" height="106" rx="3" fill="#243446"/>
          <circle cx="-23" cy="-107" r="34" fill="${esc(accent)}"/>
          <path d="M-94 -74 Q-48 -108 -8 -84 T48 -96 V-54 H-94 Z" fill="#e6b768" opacity=".82"/>
          <rect x="-94" y="-40" width="84" height="5" rx="2.5" fill="#3a322b" opacity=".8"/>
          <rect x="-94" y="-28" width="52" height="3.5" rx="1.75" fill="#7c6e5f" opacity=".6"/>
        </g>
      </g>
    </g>`;
  }

  function buildGlobeInBay(bay, item) {
    const accent = item.accent || '#538679';
    const s = fitInBay(bay, 206, 214, .10, .10);
    return `<g clip-path="url(#clip-${bay.id})">
      <g transform="translate(${f(bay.cx)} ${f(bay.surfaceY)}) scale(${f(s)})">
        <ellipse cy="-1" rx="68" ry="6" fill="#070403" opacity=".36" filter="url(#softBlur)"/>
        <g class="lift">
          <!-- 황동 스탠드 -->
          <path d="M-44 0 Q-42 -12 -24 -14 H24 Q42 -12 44 0 Z" fill="url(#brass)"/>
          <rect x="-5" y="-44" width="10" height="32" rx="3" fill="url(#brass)"/>
          <!-- 기울어진 자오선 링 & 지구본 -->
          <g transform="translate(0 -116) rotate(-18)">
            <path d="M0 -84 A84 84 0 0 1 0 84" fill="none" stroke="url(#brass)" stroke-width="6.5" stroke-linecap="round"/>
            <circle r="72" fill="#20354a"/>
            <path d="M-46 -28 Q-18 -46 8 -32 Q24 -16 4 6 Q-18 14 -34 2 Z" fill="${esc(accent)}" opacity=".92"/>
            <path d="M18 -14 Q46 -22 58 6 Q48 34 22 26 Q10 12 18 -14 Z" fill="#d99f5b" opacity=".88"/>
            <path d="M-38 22 Q-12 18 -4 44 Q-20 58 -42 42 Z" fill="${esc(accent)}" opacity=".82"/>
            <ellipse rx="72" ry="22" fill="none" stroke="#fff3db" stroke-opacity=".16" stroke-width="1.4"/>
            <ellipse rx="28" ry="72" fill="none" stroke="#fff3db" stroke-opacity=".14" stroke-width="1.4"/>
            <circle cx="-24" cy="-26" r="24" fill="#fff8e8" opacity=".12" filter="url(#softBlur)"/>
            <circle r="72" fill="url(#planetShade)" opacity=".55"/>
          </g>
        </g>
      </g>
    </g>`;
  }

  function renderDynamicBooksInBay(bay, item, isWideObj) {
    const accent = item.accent || '#9c4f3d';
    const userBooks = Array.isArray(item.books) ? item.books : [];
    const hasUserBooks = userBooks.length > 0;
    const aspect = bay.w / Math.max(1, bay.h);
    const wideCanvas = isWideObj && aspect > 1.32;

    const virtualW = hasUserBooks
      ? (wideCanvas ? 312 : (isWideObj ? 204 : 174))
      : (wideCanvas ? 378 : (isWideObj ? 232 : 212));
    const virtualH = hasUserBooks ? 166 : 162;
    const maxVis = wideCanvas ? 12 : (isWideObj ? 9 : 6);

    const defaultsWide = [
      { color: '#8f3d32', title: '1' }, { color: '#2f495e', title: '2' },
      { color: '#d9964e', title: '3' }, { color: '#486b5c', title: '4' },
      { color: '#e3d7c3', title: '5' }, { color: '#6e4e73', title: '6' },
      { color: accent,    title: '7' }, { color: '#3b5c6e', title: '8' },
      { color: '#c9884c', title: '9' }, { color: '#4b614e', title: '10' }
    ];
    const defaultsMini = [
      { color: '#324654', title: '1' }, { color: '#e2d7c3', title: '2' },
      { color: accent,    title: '3' }, { color: '#49685c', title: '4' },
      { color: '#d9cbb3', title: '5' }
    ];

    const list = hasUserBooks
      ? userBooks.slice(0, maxVis)
      : (isWideObj ? defaultsWide.slice(0, maxVis) : defaultsMini);

    const innerSpan = hasUserBooks
      ? (wideCanvas ? 292 : (isWideObj ? 190 : 158))
      : (wideCanvas ? 336 : (isWideObj ? 216 : 164));
    const baseHalfW = innerSpan / 2 + (hasUserBooks ? 7 : 10);
    const count = list.length;
    const gap = hasUserBooks ? (count >= 9 ? 1.6 : 2.2) : (count >= 11 ? 1.5 : 2.2);
    const minCols = hasUserBooks ? (wideCanvas ? 6 : (isWideObj ? 5 : 4)) : (isWideObj ? 8 : 5);
    const maxThick = hasUserBooks ? 42 : 25;
    const minThick = hasUserBooks ? 21 : 15;
    const baseThick = Math.min(maxThick, Math.max(minThick, (innerSpan - gap * Math.max(0, count - 1)) / Math.max(count, minCols)));

    const hashStr = s => {
      let h = 2166136261;
      for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
      return (h >>> 0) % 100;
    };

    const spineInkColor = hex => {
      const clean = String(hex || '#8f3d32').trim();
      const full = /^#[0-9a-fA-F]{3}$/.test(clean)
        ? '#' + clean[1] + clean[1] + clean[2] + clean[2] + clean[3] + clean[3]
        : (/^#[0-9a-fA-F]{6}$/.test(clean) ? clean : '#8f3d32');
      return luminance(full) > 0.36 ? '#1b130e' : '#fffaf0';
    };

    const renderSpineTitle = (title, w, h, inkCol) => {
      const clean = String(title || '').trim();
      if (!clean) return '';
      const topPad = 14;
      const botPad = 14;
      const availH = Math.max(48, h - topPad - botPad);

      if (!hasHangul(clean)) {
        const display = clean.length > 48 ? clean.slice(0, 47).trimEnd() + '…' : clean;
        const fs = clamp(w * 0.56, 10.0, 16.0);
        return `<g transform="translate(${f(w / 2)} ${f(-h / 2)}) rotate(90)">
          <text class="book-spine-en" data-maxw="${f(availH)}" data-minfs="5.4" x="0" y="0" font-size="${f(fs)}" fill="${inkCol}" text-anchor="middle" dominant-baseline="central">${esc(display)}</text>
        </g>`;
      }

      const rawChars = [...clean];
      const weightOf = ch => (
        /\s/.test(ch) ? 0.28
          : (/[.,·'":;!?()[\]~-]/.test(ch) ? 0.54
            : (/[A-Za-z0-9]/.test(ch) ? 0.86 : 1))
      );
      let fs = clamp(w * 0.62, 11.0, 17.2);
      let stepRatio = 1.08;
      const minFs = Math.min(fs, 5.2);

      const calcWeight = arr => arr.reduce((sum, ch) => sum + weightOf(ch), 0);
      let chars = rawChars;
      let totalWgt = calcWeight(chars);

      if (totalWgt * fs * stepRatio > availH) {
        stepRatio = totalWgt > 11 ? 0.98 : 1.02;
        fs = Math.max(minFs, availH / (totalWgt * stepRatio));
      }
      if (totalWgt * fs * stepRatio > availH + 0.5) {
        const maxWgt = availH / (fs * stepRatio);
        const kept = [];
        let acc = 0;
        for (const ch of rawChars) {
          const cw = weightOf(ch);
          if (acc + cw + 0.88 > maxWgt) break;
          kept.push(ch);
          acc += cw;
        }
        while (kept.length && /\s/.test(kept[kept.length - 1])) kept.pop();
        chars = kept.length ? [...kept, '…'] : [rawChars[0], '…'];
        totalWgt = calcWeight(chars);
      }

      const step = fs * stepRatio;
      const usedH = totalWgt * step;
      let yCursor = -h + topPad + (availH - usedH) / 2;
      let out = '';
      for (const ch of chars) {
        const cw = weightOf(ch);
        const cy = yCursor + (cw * step) / 2;
        if (!/\s/.test(ch)) {
          out += `<text class="book-spine-char" x="${f(w / 2)}" y="${f(cy)}" font-size="${f(fs)}" fill="${inkCol}" text-anchor="middle" dominant-baseline="central">${esc(ch)}</text>`;
        }
        yCursor += cw * step;
      }
      return out;
    };

    const specs = list.map((b, i) => {
      const seed = (hashStr(b.title || String(i)) + i * 29) % 100;
      const titleLen = String(b.title || '').trim().length;
      const bw = hasUserBooks
        ? clamp(baseThick * (0.95 + (seed % 10) * 0.01), 21, 44)
        : clamp(baseThick * (0.88 + (seed % 24) * 0.01), 13.5, 27);
      const bh = hasUserBooks
        ? clamp(136 + (seed % 10) + Math.min(16, Math.max(0, titleLen - 6) * 1.6), 136, 156)
        : (104 + (seed % 32));
      return { book: b, w: bw, h: bh, idx: i };
    });

    const totalW = specs.reduce((s, sp) => s + sp.w, 0) + gap * Math.max(0, count - 1);
    const shrink = totalW > innerSpan ? innerSpan / totalW : 1;
    const fittedW = totalW * shrink;
    const tiltAngle = 11 * Math.PI / 180;
    const tiltSin = Math.sin(tiltAngle);
    const tiltCos = Math.cos(tiltAngle);
    const lastSpec = specs[count - 1];
    const prevSpec = specs[count - 2];
    const lastW = lastSpec ? lastSpec.w * shrink : 0;
    const previousRight = fittedW / 2 - lastW - gap * shrink;
    const rightRoom = (innerSpan - fittedW) / 2;
    // 마지막 책은 앞 책의 윗모서리에 기대듯 왼쪽으로 기울인다.
    // 닿는 지점을 기준으로 오른쪽으로 조금 밀어, 앞 책 몸통과는 겹치지 않게 한다.
    const tiltAnchorX = prevSpec
      ? previousRight + lastW * tiltCos + prevSpec.h * tiltSin / tiltCos
      : fittedW / 2;
    const tiltShift = tiltAnchorX - fittedW / 2;
    const canTiltLast = count >= 3 && tiltShift > 0 && rightRoom > tiltShift + (hasUserBooks ? 7 : 5);

    let curX = -fittedW / 2;
    let booksMarkup = '';
    let tiltedRightX = null;
    const baseY = hasUserBooks ? -8 : -10;

    specs.forEach((sp, i) => {
      const w = sp.w * shrink;
      const h = sp.h;
      const rawCol = sp.book.color || accent;
      const col = esc(rawCol);
      const isLastTilt = canTiltLast && i === count - 1;
      const bandStyle = i % 4;

      let detail = '';
      if (hasUserBooks) {
        const inkCol = spineInkColor(rawCol);
        const bandCol = inkCol === '#1b130e' ? '#1b130e' : '#f5dfa8';
        detail = `<rect x="2.2" y="${f(-h + 3.5)}" width="${f(Math.max(4, w - 4.4))}" height="1.6" rx=".8" fill="${bandCol}" opacity=".36"/>
          <rect x="2.2" y="-5.5" width="${f(Math.max(4, w - 4.4))}" height="1.6" rx=".8" fill="${bandCol}" opacity=".32"/>
          ${renderSpineTitle(sp.book.title, w, h, inkCol)}`;
      } else if (bandStyle === 0) {
        detail = `<rect x="0" y="${f(-h + 14)}" width="${f(w)}" height="5" fill="#f0d599" opacity=".82"/>
          <rect x="0" y="-22" width="${f(w)}" height="3" fill="#fff4df" opacity=".36"/>`;
      } else if (bandStyle === 1) {
        const lw = Math.max(6, w - 7);
        detail = `<rect x="${f((w - lw) / 2)}" y="${f(-h + 15)}" width="${f(lw)}" height="22" rx="1.6" fill="#f7ecda" opacity=".9"/>
          <rect x="${f(w * .28)}" y="${f(-h + 22)}" width="${f(w * .44)}" height="2.2" rx="1" fill="#5e4b3c" opacity=".62"/>
          <rect x="${f(w * .33)}" y="${f(-h + 28)}" width="${f(w * .34)}" height="2" rx="1" fill="#5e4b3c" opacity=".42"/>`;
      } else if (bandStyle === 2) {
        detail = `<rect x="0" y="${f(-h + 16)}" width="${f(w)}" height="12" fill="#18222a" opacity=".28"/>
          <rect x="0" y="${f(-h + 20)}" width="${f(w)}" height="3.5" fill="#f5e6c8" opacity=".76"/>
          <rect x="0" y="-18" width="${f(w)}" height="3" fill="#18222a" opacity=".25"/>`;
      } else {
        detail = `<circle cx="${f(w / 2)}" cy="${f(-h + 24)}" r="${f(Math.min(3.6, w * .18))}" fill="#f3d89b" opacity=".86"/>
          <rect x="2.5" y="${f(-h + 36)}" width="${f(Math.max(3, w - 5))}" height="2.2" rx="1" fill="#fff3dd" opacity=".4"/>
          <rect x="2.5" y="-20" width="${f(Math.max(3, w - 5))}" height="2.2" rx="1" fill="#fff3dd" opacity=".35"/>`;
      }

      const tip = hasUserBooks
        ? `<title>${esc(sp.book.author ? `${sp.book.title} — ${sp.book.author}` : sp.book.title)}</title>`
        : '';

      const spineBody = `
        <g class="shelf-book-lift">
          <rect x="0" y="${f(-h)}" width="${f(w)}" height="${f(h)}" rx="2.6" fill="${col}"/>
          <rect x="0" y="${f(-h)}" width="${f(Math.min(2.2, w * .12))}" height="${f(h)}" rx="1" fill="#fff8eb" opacity=".16"/>
          <rect x="${f(w - Math.min(2.4, w * .13))}" y="${f(-h)}" width="${f(Math.min(2.4, w * .13))}" height="${f(h)}" rx="1" fill="#0d0704" opacity=".2"/>
          ${detail}
        </g>`;

      const spineAttr = hasUserBooks ? ` class="shelf-book-spine" data-book-idx="${i}"` : '';
      if (isLastTilt) {
        const anchorX = tiltAnchorX;
        // 아래 왼쪽 모서리를 책장 면에 딱 대고, 윗부분은 앞 책의 윗모서리에 기대게 한다.
        booksMarkup += `<g${spineAttr} transform="translate(${f(anchorX)} ${f(baseY - w * tiltSin)}) rotate(-11) translate(${f(-w)} 0)">${tip}${spineBody}</g>`;
        tiltedRightX = anchorX;
      } else {
        booksMarkup += `<g${spineAttr} transform="translate(${f(curX)} ${baseY})">${tip}${spineBody}</g>`;
      }
      curX += w + gap * shrink;
    });

    const leftEndX = -fittedW / 2 - 9;
    const rightEndX = canTiltLast && tiltedRightX !== null ? tiltedRightX + 8 : curX + 2;
    const padX = hasUserBooks ? (isWideObj ? .02 : .03) : (isWideObj ? .04 : .07);
    const padTop = hasUserBooks ? .05 : .12;
    const s = fitInBay(bay, virtualW, virtualH, padX, padTop);

    return `<g clip-path="url(#clip-${bay.id})">
      <g transform="translate(${f(bay.cx)} ${f(bay.surfaceY)}) scale(${f(s)})">
        <ellipse cy="-1" rx="${f(baseHalfW)}" ry="5.5" fill="#070403" opacity=".36" filter="url(#softBlur)"/>
        <g class="lift">
          <!-- 원목 북엔드 베이스 -->
          <rect x="${f(-baseHalfW)}" y="${baseY}" width="${f(baseHalfW * 2)}" height="${-baseY}" rx="3" fill="#4f3727"/>
          <rect x="${f(-baseHalfW)}" y="${baseY}" width="${f(baseHalfW * 2)}" height="1.8" fill="#fff3dd" opacity=".18"/>
          ${booksMarkup}
          <!-- 좌·우 황동 L-북엔드 -->
          <path d="M${f(Math.max(-baseHalfW + 2, leftEndX))} ${baseY} V-56 Q${f(Math.max(-baseHalfW + 2, leftEndX))} -62 ${f(Math.max(-baseHalfW + 2, leftEndX) + 5)} -62 H${f(Math.max(-baseHalfW + 2, leftEndX) + 8)} V${baseY} Z" fill="url(#brass)" opacity=".92"/>
          <path d="M${f(Math.min(baseHalfW - 10, rightEndX))} ${baseY} V-60 Q${f(Math.min(baseHalfW - 10, rightEndX))} -66 ${f(Math.min(baseHalfW - 10, rightEndX) + 5)} -66 H${f(Math.min(baseHalfW - 10, rightEndX) + 8)} V${baseY - 4} H${f(Math.min(baseHalfW - 2, rightEndX + 14))} V${baseY} Z" fill="url(#brass)" opacity=".92"/>
        </g>
      </g>
    </g>`;
  }

  function buildBookshelfInBay(bay, item) {
    return renderDynamicBooksInBay(bay, item, false);
  }

  function buildWideBookshelfInBay(bay, item) {
    return renderDynamicBooksInBay(bay, item, true);
  }

  function buildReadingInBay(bay, item) {
    const accent = item.accent || '#4d6b5e';
    const s = fitInBay(bay, 214, 168, .08, .14);
    return `<g clip-path="url(#clip-${bay.id})">
      <g transform="translate(${f(bay.cx)} ${f(bay.surfaceY)}) scale(${f(s)})">
        <ellipse cy="-1" rx="90" ry="6" fill="#070403" opacity=".36" filter="url(#softBlur)"/>
        <g class="lift">
          <!-- 쌓아 둔 책 3권 -->
          <rect x="-86" y="-26" width="172" height="26" rx="4" fill="#2c4152"/>
          <rect x="-80" y="-21" width="160" height="16" rx="2" fill="#f3ead8"/>
          <rect x="-86" y="-26" width="18" height="26" rx="3" fill="#213241"/>
          <rect x="-74" y="-50" width="152" height="24" rx="4" fill="${esc(accent)}"/>
          <rect x="-66" y="-44" width="44" height="5" rx="2" fill="#f4dfae" opacity=".78"/>
          <rect x="-64" y="-70" width="132" height="20" rx="3.5" fill="#e5dac6"/>
          <rect x="-56" y="-65" width="24" height="4" rx="1.5" fill="#a85540" opacity=".75"/>
          <!-- 위쪽 따뜻한 티컵 & 김 -->
          <g transform="translate(8 -70)">
            <g class="steam" fill="none" stroke="#fffaf0" stroke-width="3.2" stroke-linecap="round">
              <path d="M-8-52 Q-14-62-8-72 T-8-86"/>
              <path d="M7-52 Q1-62 7-72 T7-86"/>
            </g>
            <path d="M22-32 Q40-32 37-20 T20-10" fill="none" stroke="#f4ede0" stroke-width="5.5"/>
            <path d="M-24-42 H24 V-10 Q24 0 12 0 H-12 Q-24 0 -24-10 Z" fill="url(#mugGrad)"/>
            <ellipse cy="-42" rx="24" ry="5" fill="#fffdf6"/>
            <ellipse cy="-42" rx="19" ry="3.2" fill="#7c4f31"/>
          </g>
          <!-- 책 위에 2.5D로 눕혀 놓은 황동 안경 -->
          <g transform="translate(-40 -72) scale(1 0.56)" fill="none" stroke="url(#brass)" stroke-width="3">
            <circle cx="-13" cy="0" r="9.5"/>
            <circle cx="13" cy="0" r="9.5"/>
            <path d="M-3.5 0 H3.5 M-22.5 -2 L-30 -14 M22.5 -2 L30 -14" stroke-linecap="round"/>
          </g>
        </g>
      </g>
    </g>`;
  }

  function buildPlantInBay(bay, item) {
    const accent = item.accent || '#5d846c';
    const s = fitInBay(bay, 184, 192, .08, .09);
    return `<g clip-path="url(#clip-${bay.id})">
      <g transform="translate(${f(bay.cx)} ${f(bay.surfaceY)}) scale(${f(s)})">
        <ellipse cy="-1" rx="54" ry="5.5" fill="#070403" opacity=".36" filter="url(#softBlur)"/>
        <g class="lift">
          <!-- 우아하게 휘어진 올리브·유칼립투스 가지 (다층 잎 + 잎맥 + 열매) -->
          <path d="M-8 -88 C-14 -116 -34 -140 -54 -156" fill="none" stroke="#3d5947" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M-16 -110 C-30 -118 -46 -116 -60 -122" fill="none" stroke="#476653" stroke-width="2" stroke-linecap="round"/>
          <path d="M2 -88 C4 -120 14 -146 28 -168" fill="none" stroke="#365240" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M10 -88 C22 -114 42 -134 60 -144" fill="none" stroke="#44624f" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M-2 -88 C-4 -114 -12 -136 -10 -164" fill="none" stroke="#4d6e59" stroke-width="2.1" stroke-linecap="round"/>
          <!-- 뒤쪽 어두운 잎 레이어 (깊이감) -->
          <g fill="#426450">
            <path d="M-26 -126 C-38 -134 -48 -130 -52 -120 C-42 -114 -30 -118 -26 -126 Z"/>
            <path d="M-12 -136 C-24 -146 -26 -158 -16 -166 C-6 -158 -4 -146 -12 -136 Z"/>
            <path d="M18 -138 C28 -148 42 -146 48 -138 C38 -130 26 -130 18 -138 Z"/>
            <path d="M6 -118 C16 -126 30 -124 36 -116 C26 -108 14 -110 6 -118 Z"/>
          </g>
          <!-- 메인 유칼립투스/올리브 잎 -->
          <g fill="${esc(accent)}">
            <path d="M-14 -106 C-28 -114 -38 -108 -40 -98 C-28 -94 -18 -98 -14 -106 Z"/>
            <path d="M-32 -136 C-46 -144 -58 -140 -62 -130 C-50 -124 -38 -128 -32 -136 Z"/>
            <path d="M-40 -148 C-52 -160 -62 -162 -68 -156 C-62 -146 -50 -144 -40 -148 Z"/>
            <path d="M-8 -124 C-18 -134 -18 -148 -10 -154 C0 -146 0 -134 -8 -124 Z"/>
            <path d="M6 -132 C16 -146 28 -150 38 -146 C32 -134 20 -128 6 -132 Z"/>
            <path d="M18 -152 C26 -166 36 -170 46 -168 C40 -156 30 -150 18 -152 Z"/>
            <path d="M24 -120 C38 -130 52 -128 60 -120 C50 -112 36 -112 24 -120 Z"/>
            <path d="M38 -134 C50 -144 62 -144 70 -138 C62 -128 48 -128 38 -134 Z"/>
          </g>
          <!-- 앞쪽 밝은 새순 잎 & 미세 잎맥 -->
          <g fill="#7fa88e">
            <path d="M-24 -116 C-34 -124 -44 -122 -48 -114 C-38 -108 -28 -110 -24 -116 Z"/>
            <path d="M-4 -146 C-10 -158 -6 -170 4 -174 C10 -164 6 -152 -4 -146 Z"/>
            <path d="M16 -108 C28 -114 38 -110 42 -102 C32 -96 22 -100 16 -108 Z"/>
            <path d="M28 -142 C40 -152 52 -152 58 -146 C50 -136 38 -136 28 -142 Z"/>
          </g>
          <g stroke="#d8ebdc" stroke-opacity=".28" stroke-width="1.1" stroke-linecap="round">
            <path d="M-16 -106 L-34 -100 M-34 -136 L-56 -132 M8 -132 L32 -144 M26 -120 L54 -120"/>
          </g>
          <!-- 작은 크림빛 열매 포인트 -->
          <circle cx="-22" cy="-128" r="2.6" fill="#f3dfc0"/>
          <circle cx="16" cy="-126" r="2.4" fill="#f3dfc0"/>
          <circle cx="4" cy="-152" r="2.2" fill="#e6cfa8"/>
          <!-- 투톤 아티장 도자기 화병 (크림 상단 + 테라코타 유약 하단 + 입체 광택/음영) -->
          <path d="M-30 0 C-42 -22 -38 -56 -20 -72 L-15 -90 H15 L20 -72 C38 -56 42 -22 30 0 Z" fill="url(#mugGrad)"/>
          <!-- 하단 테라코타 유약 디핑 -->
          <path d="M-30 0 C-36 -11 -38 -24 -36 -36 Q-18 -31 0 -35 Q18 -39 36 -34 C38 -22 36 -10 30 0 Z" fill="#b86c4e"/>
          <path d="M-36 -36 Q-18 -31 0 -35 Q18 -39 36 -34" fill="none" stroke="#8f4c34" stroke-opacity=".42" stroke-width="1.8"/>
          <!-- 입체 음영 & 세라믹 하이라이트 -->
          <path d="M12 -90 H15 L20 -72 C38 -56 42 -22 30 0 H14 C24 -22 24 -54 12 -72 Z" fill="#1b1008" opacity=".14"/>
          <path d="M-18 -64 C-26 -50 -28 -30 -24 -12" fill="none" stroke="#ffffff" stroke-opacity=".42" stroke-width="3.2" stroke-linecap="round"/>
          <!-- 화병 입구 테두리 & 안쪽 그림자 -->
          <ellipse cx="0" cy="-90" rx="16" ry="3.8" fill="#efe6d6" stroke="#c8b8a2" stroke-width="1.4"/>
          <ellipse cx="0" cy="-90" rx="11" ry="2.2" fill="#3a2c22" opacity=".72"/>
        </g>
      </g>
    </g>`;
  }

  function buildCactusInBay(bay, item) {
    const accent = item.accent || '#5c8469';
    const s = fitInBay(bay, 172, 184, .09, .11);
    return `<g clip-path="url(#clip-${bay.id})">
      <g transform="translate(${f(bay.cx)} ${f(bay.surfaceY)}) scale(${f(s)})">
        <ellipse cy="-1" rx="58" ry="5.5" fill="#070403" opacity=".35" filter="url(#softBlur)"/>
        <g class="lift">
          <!-- 선인장 본체 & 옆가지 (입체 세로 골 음영 + 작은 가시) -->
          <rect x="-23" y="-164" width="46" height="106" rx="23" fill="${esc(accent)}"/>
          <path d="M-22 -118 H-36 Q-47 -118 -47 -128 V-144 Q-47 -155 -36 -155 Q-25 -155 -25 -144 V-132 H-22" fill="${esc(accent)}"/>
          <path d="M22 -102 H36 Q47 -102 47 -112 V-132 Q47 -143 36 -143 Q25 -143 25 -132 V-116 H22" fill="${esc(accent)}"/>
          <rect x="-12" y="-160" width="8" height="98" rx="4" fill="#fff8e8" opacity=".12"/>
          <path d="M-9 -154 V-64 M0 -158 V-64 M9 -154 V-64" stroke="#2a4533" stroke-opacity=".38" stroke-width="2.2" stroke-linecap="round"/>
          <!-- 미세 가시 디테일 -->
          <g stroke="#f5ebda" stroke-opacity=".58" stroke-width="1.5" stroke-linecap="round">
            <path d="M-23 -142 L-28 -145 M-23 -92 L-28 -94 M23 -140 L28 -143 M23 -82 L28 -84"/>
            <path d="M-47 -138 L-52 -140 M47 -124 L52 -126"/>
          </g>
          <!-- 꼭대기 작은 살구빛 꽃 -->
          <circle cx="-5" cy="-166" r="5" fill="#eb8a6c"/><circle cx="5" cy="-166" r="5" fill="#eb8a6c"/>
          <circle cx="0" cy="-169" r="5.5" fill="#f29b7e"/><circle cx="0" cy="-166" r="2.6" fill="#fae29c"/>
          <!-- 테라코타 화분 + 흙 -->
          <path d="M-38 -56 H38 L28 0 H-28 Z" fill="#b86246"/>
          <path d="M-34 -24 H34" stroke="#f5e6cf" stroke-opacity=".28" stroke-width="2.5"/>
          <rect x="-44" y="-68" width="88" height="16" rx="4" fill="#c97154"/>
          <rect x="-44" y="-54" width="88" height="3" fill="#7d3b27" opacity=".38"/>
        </g>
      </g>
    </g>`;
  }

  function buildArchiveInBay(bay, item) {
    const accent = item.accent || '#a55742';
    const s = fitInBay(bay, 210, 146, .08, .18);
    return `<g clip-path="url(#clip-${bay.id})">
      <g transform="translate(${f(bay.cx)} ${f(bay.surfaceY)}) scale(${f(s)})">
        <ellipse cy="-1" rx="90" ry="5.5" fill="#070403" opacity=".36" filter="url(#softBlur)"/>
        <g class="lift">
          <rect x="-86" y="-82" width="144" height="82" rx="6" fill="#31404b"/>
          <rect x="-88" y="-86" width="148" height="18" rx="4" fill="#3d4f5d"/>
          <rect x="-36" y="-52" width="44" height="18" rx="3" fill="#efe4d0"/>
          <rect x="-26" y="-44" width="24" height="3" rx="1.5" fill="#635648" opacity=".7"/>
          <circle cx="-14" cy="-20" r="5" fill="none" stroke="url(#brass)" stroke-width="2.2"/>
          <rect x="64" y="-122" width="22" height="122" rx="3" fill="${esc(accent)}"/>
          <rect x="64" y="-104" width="22" height="5" fill="#f3dfc1" opacity=".7"/>
        </g>
      </g>
    </g>`;
  }

  function buildSpeakerInBay(bay, item) {
    const accent = item.accent || '#e5ba68';
    const s = fitInBay(bay, 168, 174, .10, .14);
    return `<g clip-path="url(#clip-${bay.id})">
      <g transform="translate(${f(bay.cx)} ${f(bay.surfaceY)}) scale(${f(s)})">
        <ellipse cy="-1" rx="64" ry="5.5" fill="#070403" opacity=".38" filter="url(#softBlur)"/>
        <g class="lift">
          <rect x="-56" y="-142" width="112" height="142" rx="11" fill="#293440"/>
          <rect x="-50" y="-136" width="100" height="130" rx="8" fill="#1b232c"/>
          <circle cx="0" cy="-98" r="18" fill="#2c3845" stroke="${esc(accent)}" stroke-opacity=".55" stroke-width="2"/>
          <circle cx="0" cy="-98" r="6.5" fill="#111720"/>
          <circle cx="0" cy="-42" r="32" fill="#283340" stroke="#fff4df" stroke-opacity=".16" stroke-width="2"/>
          <circle cx="0" cy="-42" r="13" fill="#131921"/>
          <circle cx="34" cy="-122" r="3.4" fill="${esc(accent)}" opacity=".9"/>
        </g>
      </g>
    </g>`;
  }

  function buildCandleInBay(bay, item) {
    const accent = item.accent || '#c47b3a';
    const s = fitInBay(bay, 178, 178, .09, .12);
    return `<g clip-path="url(#clip-${bay.id})">
      <g transform="translate(${f(bay.cx)} ${f(bay.surfaceY)}) scale(${f(s)})">
        <ellipse cy="-1" rx="68" ry="5.5" fill="#070403" opacity=".36" filter="url(#softBlur)"/>
        <g class="lift">
          <!-- 촛불 은은한 후광 -->
          <circle class="candle-halo" cx="-10" cy="-126" r="48" fill="url(#lampHalo)"/>
          <!-- 촛불 불꽃 -->
          <g transform="translate(-10 -104)">
            <path d="M0 0 Q-.8 -5 -1 -9" fill="none" stroke="#2c1a12" stroke-width="2.2" stroke-linecap="round"/>
            <ellipse cx="0" cy="-10" rx="4.2" ry="2.6" fill="#73a6ff" opacity=".7"/>
            <path class="flame" d="M-1 -9 C-10 -17 -9 -29 -2 -36 C-9 -42 0 -49 2 -53 C10 -43 10 -28 6 -19 C4 -14 2 -11 -1 -9 Z" fill="#f28a26"/>
            <path class="flame" d="M-.5 -11 C-6 -18 -5 -27 0 -33 C-1 -38 1 -42 2 -45 C7 -37 6 -23 3 -16 C2 -13 1 -11 -.5 -11 Z" fill="#ffc852" style="animation-delay:-.1s"/>
            <path d="M0 -13 C-2.8 -18 -2.5 -24 0 -29 C2.6 -24 2.8 -18 0 -13 Z" fill="#fff9d6"/>
            <circle cx="-7" cy="-22" r="1.2" fill="#ffd77b" opacity=".75"/>
          </g>
          <!-- 앰버 유리 아포테카리 캔들 자 (입체 하이라이트 + 왁스 풀) -->
          <rect x="-48" y="-102" width="76" height="94" rx="12" fill="${esc(accent)}"/>
          <rect x="-48" y="-102" width="76" height="94" rx="12" fill="#1b0d05" opacity=".18"/>
          <rect x="-44" y="-96" width="68" height="84" rx="9" fill="#ffe9bd" opacity=".16"/>
          <ellipse cx="-10" cy="-100" rx="35" ry="6.5" fill="#f4e6c9" stroke="#e4cfa6" stroke-width="1.4"/>
          <ellipse cx="-10" cy="-100" rx="22" ry="3.5" fill="#ffe6a8" opacity=".68"/>
          <!-- 왼쪽 유리 광택 & 오른쪽 음영 -->
          <path d="M-40 -88 V-18" stroke="#fff9eb" stroke-opacity=".34" stroke-width="4.5" stroke-linecap="round"/>
          <rect x="14" y="-100" width="12" height="90" rx="6" fill="#140903" opacity=".24"/>
          <!-- 부티크 크림 종이 라벨 -->
          <rect x="-36" y="-74" width="52" height="44" rx="3.5" fill="#faf2e2"/>
          <rect x="-33" y="-71" width="46" height="38" rx="2" fill="none" stroke="#c8b392" stroke-width="1"/>
          <path d="M-24 -59 H4 M-24 -50 H10 M-24 -42 H-2" stroke="#5b493a" stroke-width="2.2" stroke-linecap="round" opacity=".76"/>
          <!-- 황동 캔들 트레이 -->
          <rect x="-64" y="-8" width="128" height="8" rx="4" fill="url(#brass)"/>
          <path d="M-56 -7 H56" stroke="#fff7e2" stroke-opacity=".35" stroke-width="1.2"/>
          <!-- 옆에 놓인 빈티지 성냥갑 + 삐죽 나온 성냥 2개 -->
          <g transform="translate(48 -8)">
            <rect x="-20" y="-22" width="38" height="22" rx="3" fill="#2c3e4c"/>
            <rect x="-20" y="-5" width="38" height="5" rx="1.5" fill="#7a4e36"/>
            <rect x="-14" y="-18" width="26" height="10" rx="1.5" fill="#f5ead6"/>
            <path d="M-8 -13 H6" stroke="#5d4c3e" stroke-width="2" stroke-linecap="round" opacity=".65"/>
            <path d="M-10 -22 L-16 -34 M-2 -22 L-5 -35" stroke="#e4cda0" stroke-width="2.4" stroke-linecap="round"/>
            <circle cx="-16" cy="-35" r="3" fill="#c94b3b"/>
            <circle cx="-5" cy="-36" r="3" fill="#c94b3b"/>
          </g>
        </g>
      </g>
    </g>`;
  }

  function buildHourglassInBay(bay, item) {
    const accent = item.accent || '#d9a45b';
    const s = fitInBay(bay, 164, 190, .11, .10);
    return `<g clip-path="url(#clip-${bay.id})">
      <g transform="translate(${f(bay.cx)} ${f(bay.surfaceY)}) scale(${f(s)})">
        <ellipse cy="-1" rx="54" ry="5.5" fill="#070403" opacity=".36" filter="url(#softBlur)"/>
        <g class="lift">
          <!-- 2단 황동 원형 받침: 무게감과 바닥 접촉 그림자 -->
          <ellipse cx="0" cy="-4" rx="54" ry="7" fill="#6c4b26"/>
          <ellipse cx="0" cy="-12" rx="53" ry="9" fill="#b68a47"/>
          <path d="M-53 -12 V-17 Q0 -5 53 -17 V-12 Q0 2 -53 -12 Z" fill="#8c6633"/>
          <ellipse cx="0" cy="-18" rx="49" ry="8" fill="#e0bd79"/>
          <ellipse cx="0" cy="-18" rx="43" ry="6" fill="#9b7540" opacity=".64"/>
          <!-- 기둥 4개: 앞쪽 2개는 밝게, 뒤쪽 2개는 어둡게 -->
          <rect x="-40" y="-166" width="5" height="148" rx="2.5" fill="#7c5b31"/>
          <rect x="35" y="-166" width="5" height="148" rx="2.5" fill="#7c5b31"/>
          <rect x="-44" y="-166" width="6" height="148" rx="3" fill="#c09856"/>
          <rect x="38" y="-166" width="6" height="148" rx="3" fill="#c09856"/>
          <path d="M-41 -160 V-24 M41 -160 V-24" stroke="#f7dfa4" stroke-opacity=".55" stroke-width="1.5" stroke-linecap="round"/>
          <!-- 위쪽 황동 캡 -->
          <rect x="-48" y="-181" width="96" height="12" rx="5" fill="#a77d40"/>
          <rect x="-48" y="-184" width="96" height="8" rx="4" fill="#d8b56f"/>
          <path d="M-40 -181 H40" stroke="#fff1c9" stroke-opacity=".44" stroke-width="1.5" stroke-linecap="round"/>
          <circle cx="0" cy="-189" r="6" fill="#b78d4b"/>
          <circle cx="-2" cy="-191" r="2" fill="#ffe4a9" opacity=".6"/>
          <!-- 유리 상·하 벌브와 잘록한 허리 -->
          <path d="M-35 -168 H35 C35 -130 12 -104 5 -91 C6 -82 35 -56 35 -16 H-35 C-35 -56 -6 -82 -5 -91 C-12 -104 -35 -130 -35 -168 Z" fill="#dceff5" fill-opacity=".24" stroke="#fff8eb" stroke-opacity=".52" stroke-width="2.2"/>
          <path d="M-30 -163 C-30 -132 -8 -108 -2 -92 C-8 -76 -30 -54 -30 -22" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M29 -160 C29 -132 9 -108 4 -92 C10 -76 30 -54 30 -24" fill="none" stroke="#8bbecb" stroke-opacity=".28" stroke-width="3" stroke-linecap="round"/>
          <!-- 흐르며 줄어드는 모래 -->
          <path class="hourglass-sand-top" d="M-29 -162 H29 C28 -138 10 -113 1 -99 L1 -92 H-1 L-1 -99 C-10 -113 -28 -138 -29 -162 Z" fill="${esc(accent)}" opacity=".94"/>
          <path d="M-25 -17 C-17 -43 -7 -62 0 -64 C7 -62 17 -43 25 -17 Z" fill="${esc(accent)}" opacity=".86"/>
          <path class="hourglass-sand-bottom" d="M-22 -17 C-15 -33 -7 -45 0 -46 C7 -45 15 -33 22 -17 Z" fill="${esc(accent)}"/>
          <path class="hourglass-stream" d="M0 -95 V-38" fill="none" stroke="${esc(accent)}" stroke-width="2.5" stroke-linecap="round"/>
          <circle class="hourglass-grain" cx="-1.5" cy="-84" r="1.8" fill="#f8dfa5"/>
          <circle class="hourglass-grain" cx="1.5" cy="-70" r="1.5" fill="#f8dfa5" style="animation-delay:-.55s"/>
          <!-- 유리 허리 하이라이트 & 바닥 황동 테 -->
          <ellipse cx="0" cy="-20" rx="39" ry="5" fill="none" stroke="#fff8eb" stroke-opacity=".52" stroke-width="1.6"/>
          <ellipse cx="0" cy="-92" rx="5" ry="8" fill="#fff" opacity=".22"/>
        </g>
      </g>
    </g>`;
  }

  function buildInkwellInBay(bay, item) {
    const accent = item.accent || '#3d5b78';
    const s = fitInBay(bay, 198, 172, .09, .12);
    return `<g clip-path="url(#clip-${bay.id})">
      <g transform="translate(${f(bay.cx)} ${f(bay.surfaceY)}) scale(${f(s)})">
        <ellipse cy="-1" rx="80" ry="5.5" fill="#070403" opacity=".36" filter="url(#softBlur)"/>
        <g class="lift">
          <!-- 바닥에 놓인 황동 펜 받침 & 가로로 자연스럽게 눕혀 둔 만년필 -->
          <rect x="-86" y="-8" width="22" height="8" rx="3.5" fill="url(#brass)"/>
          <rect x="-34" y="-8" width="18" height="8" rx="3.5" fill="url(#brass)"/>
          <g transform="translate(-58 -15) rotate(-7)">
            <rect x="-46" y="-6.5" width="76" height="13" rx="5" fill="#1d2b38"/>
            <rect x="-42" y="-4" width="66" height="2.4" rx="1.2" fill="#fff6e6" opacity=".16"/>
            <rect x="20" y="-6.5" width="7" height="13" fill="url(#brass)"/>
            <path d="M30 -5.5 L50 0 L30 5.5 Z" fill="url(#brass)"/>
            <circle cx="38" cy="0" r="1.4" fill="#1d2b38"/>
            <path d="M38 0 H49" stroke="#1d2b38" stroke-width="1"/>
          </g>
          <!-- 유리 잉크병 -->
          <g transform="translate(26 0)">
            <rect x="-38" y="-78" width="76" height="78" rx="12" fill="#d9e8f2" fill-opacity=".22" stroke="#fff6e6" stroke-opacity=".38" stroke-width="2"/>
            <rect x="-32" y="-52" width="64" height="46" rx="8" fill="${esc(accent)}" opacity=".9"/>
            <rect x="-24" y="-66" width="48" height="22" rx="3" fill="#f7eedc" opacity=".92"/>
            <path d="M-15 -57 H15 M-10 -50 H10" stroke="#4f4338" stroke-width="2.2" stroke-linecap="round" opacity=".68"/>
            <rect x="-22" y="-104" width="44" height="26" rx="5" fill="#232c37"/>
            <rect x="-24" y="-84" width="48" height="6" rx="2" fill="url(#brass)"/>
          </g>
        </g>
      </g>
    </g>`;
  }

  function buildFrameInBay(bay, item) {
    const accent = item.accent || '#d68f63';
    const s = fitInBay(bay, 174, 186, .10, .11);
    return `<g clip-path="url(#clip-${bay.id})">
      <g transform="translate(${f(bay.cx)} ${f(bay.surfaceY)}) scale(${f(s)})">
        <ellipse cy="-1" rx="68" ry="5.5" fill="#070403" opacity=".36" filter="url(#softBlur)"/>
        <g class="lift">
          <!-- 원목 탁상 액자 -->
          <rect x="-66" y="-164" width="132" height="164" rx="7" fill="url(#shelfFrame)"/>
          <rect x="-65" y="-163" width="130" height="162" rx="6.5" fill="none" stroke="#fff4df" stroke-opacity=".22" stroke-width="1.2"/>
          <!-- 매트 보드 -->
          <rect x="-54" y="-152" width="108" height="140" rx="3" fill="#f7efe0"/>
          <!-- 미니 아트워크 (달과 산 풍경) -->
          <rect x="-42" y="-138" width="84" height="106" rx="2" fill="#23364b"/>
          <circle cx="14" cy="-108" r="15" fill="#f7d794"/>
          <path d="M-42 -58 Q-16 -96 10 -68 T42 -76 V-32 H-42 Z" fill="${esc(accent)}" opacity=".9"/>
          <path d="M-42 -46 Q-8 -66 20 -48 T42 -52 V-32 H-42 Z" fill="#3a4c5e" opacity=".82"/>
        </g>
      </g>
    </g>`;
  }

  function buildCatInBay(bay, item) {
    const accent = item.accent || '#d99652';
    const s = fitInBay(bay, 196, 146, .09, .18);
    return `<g clip-path="url(#clip-${bay.id})">
      <g transform="translate(${f(bay.cx)} ${f(bay.surfaceY)}) scale(${f(s)})">
        <ellipse cy="-1" rx="82" ry="6" fill="#070403" opacity=".36" filter="url(#softBlur)"/>
        <g class="lift">
          <!-- 동그랗게 말린 꼬리 -->
          <path d="M56 -12 C84 -14 88 -42 66 -46 C52 -48 48 -34 58 -28" fill="none" stroke="${esc(accent)}" stroke-width="13" stroke-linecap="round"/>
          <!-- 식빵 굽는 몸통 -->
          <path d="M-74 0 C-78 -48 -46 -84 4 -84 C52 -84 74 -52 70 0 Z" fill="${esc(accent)}"/>
          <path d="M-32 -82 C-20 -66 -6 -66 4 -84 M16 -82 C26 -68 38 -68 46 -78" fill="none" stroke="#995b26" stroke-opacity=".35" stroke-width="5" stroke-linecap="round"/>
          <!-- 머리 & 귀 -->
          <g transform="translate(-44 -54)">
            <path d="M-26 -14 L-32 -44 L-6 -26 Z" fill="${esc(accent)}"/>
            <path d="M26 -14 L32 -44 L6 -26 Z" fill="${esc(accent)}"/>
            <path d="M-22 -18 L-26 -35 L-11 -24 Z" fill="#f3c4b3"/>
            <path d="M22 -18 L26 -35 L11 -24 Z" fill="#f3c4b3"/>
            <ellipse cx="0" cy="0" rx="34" ry="28" fill="${esc(accent)}"/>
            <ellipse cx="0" cy="10" rx="18" ry="12" fill="#fbf2e2" opacity=".9"/>
            <!-- 곤히 감은 눈 -->
            <path d="M-18 -2 Q-12 4 -6 -2 M6 -2 Q12 4 18 -2" fill="none" stroke="#2f2015" stroke-width="2.6" stroke-linecap="round"/>
            <path d="M-3 7 L0 10 L3 7" fill="none" stroke="#c96b59" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
          <!-- 앞발 -->
          <ellipse cx="-56" cy="-4" rx="14" ry="6.5" fill="#fbf2e2"/>
          <ellipse cx="-26" cy="-4" rx="14" ry="6.5" fill="#fbf2e2"/>
        </g>
      </g>
    </g>`;
  }

  function buildRadioInBay(bay, item) {
    const accent = item.accent || '#c9784f';
    const s = fitInBay(bay, 214, 152, .08, .17);
    return `<g clip-path="url(#clip-${bay.id})">
      <g transform="translate(${f(bay.cx)} ${f(bay.surfaceY)}) scale(${f(s)})">
        <ellipse cy="-1" rx="92" ry="6" fill="#070403" opacity=".36" filter="url(#softBlur)"/>
        <g class="lift">
          <!-- 안테나 -->
          <path d="M-64 -108 L42 -152" stroke="url(#brass)" stroke-width="3.2" stroke-linecap="round"/>
          <circle cx="42" cy="-152" r="4.5" fill="url(#brass)"/>
          <!-- 라디오 바디 -->
          <rect x="-92" y="-110" width="184" height="106" rx="12" fill="${esc(accent)}"/>
          <rect x="-86" y="-104" width="172" height="94" rx="8" fill="#232c37"/>
          <!-- 좌측 스피커 그릴 -->
          <rect x="-76" y="-92" width="90" height="70" rx="6" fill="#323d4a"/>
          <path d="M-68 -80 H6 M-68 -68 H6 M-68 -56 H6 M-68 -44 H6 M-68 -32 H6" stroke="#182029" stroke-width="3.2" stroke-linecap="round"/>
          <!-- 우측 주파수 다이얼 -->
          <rect x="24" y="-92" width="52" height="26" rx="4" fill="#f5ead4"/>
          <path d="M32 -79 H68" stroke="#6c5f50" stroke-width="1.8"/>
          <path d="M52 -88 V-70" stroke="#cf533c" stroke-width="2.4" stroke-linecap="round"/>
          <circle cx="38" cy="-42" r="12" fill="url(#brass)"/>
          <circle cx="64" cy="-42" r="9" fill="#d9cbb3"/>
          <!-- 고무 발 -->
          <rect x="-74" y="-4" width="20" height="4" rx="2" fill="#151b23"/>
          <rect x="54" y="-4" width="20" height="4" rx="2" fill="#151b23"/>
        </g>
      </g>
    </g>`;
  }

  const OBJECT_BUILDERS = Object.assign({
    book: buildBookInBay,
    clock: buildClockInBay,
    phone: buildPhoneInBay,
    laptop: buildLaptopInBay,
    folio: buildFolioInBay,
    camera: buildCameraInBay,
    vinyl: buildVinylInBay,
    globe: buildGlobeInBay,
    bookshelf: buildBookshelfInBay,
    widebookshelf: buildWideBookshelfInBay,
    reading: buildReadingInBay,
    plant: buildPlantInBay,
    cactus: buildCactusInBay,
    archive: buildArchiveInBay,
    speaker: buildSpeakerInBay,
    candle: buildCandleInBay,
    hourglass: buildHourglassInBay,
    inkwell: buildInkwellInBay,
    frame: buildFrameInBay,
    cat: buildCatInBay,
    radio: buildRadioInBay
  }, EXTRA_OBJECTS.BUILDERS);

  function buildCompactLampBay(bay) {
    const s = fitInBay(bay, 230, 210, .08, .10);
    return `<g clip-path="url(#clip-${bay.id})">
      <g class="lamp" role="button" tabindex="0" aria-label="스탠드 켜고 끄기" aria-pressed="false" transform="translate(${f(bay.cx)} ${f(bay.surfaceY)}) scale(${f(s)})">
        <rect x="-112" y="-204" width="224" height="204" fill="transparent"/>
        <ellipse class="glow" cx="12" cy="-6" rx="92" ry="14" fill="#ffdc98" opacity=".24" filter="url(#poolBlur)"/>
        <g transform="translate(56 0)" pointer-events="none">
          <ellipse cy="-1" rx="34" ry="5" fill="#070403" opacity=".32" filter="url(#softBlur)"/>
          <g class="steam" fill="none" stroke="#fffaf0" stroke-width="3.6" stroke-linecap="round">
            <path d="M-8-58Q-15-69-8-79T-8-96"/><path d="M8-58Q1-69 8-79T8-96"/>
          </g>
          <path d="M24-38Q46-38 42-23T22-12" fill="none" stroke="#f2ece0" stroke-width="6.5"/>
          <path d="M-24-48H24V-10Q24 0 14 0H-14Q-24 0-24-10Z" fill="url(#mugGrad)"/>
          <ellipse cy="-48" rx="24" ry="5.5" fill="#fffdf5"/><ellipse cy="-48" rx="19" ry="3.5" fill="#5a3829"/>
        </g>
        <g transform="translate(-32 0)">
          <ellipse cy="0" rx="52" ry="5.5" fill="#070403" opacity=".35" filter="url(#softBlur)"/>
          <path d="M-42 0Q-42-9-30-9H26Q40-9 42 0Z" fill="url(#lampGreen)"/>
          <path d="M4-10L-14-96" fill="none" stroke="url(#brass)" stroke-width="6.5" stroke-linecap="round"/>
          <path d="M-14-96L30-166" fill="none" stroke="url(#brass)" stroke-width="5.2" stroke-linecap="round"/>
          <circle cx="4" cy="-10" r="6.5" fill="#b88d51"/>
          <circle cx="-14" cy="-96" r="6.5" fill="#c49b5c" stroke="#7e5b34" stroke-width="1.5"/>
          <g transform="translate(30 -166) rotate(-30)">
            <path class="glow beam" d="M-36 32H36L116 210H-106Z" fill="url(#beam)" filter="url(#beamBlur)"/>
            <circle class="bulb-glow" cy="33" r="30" fill="#ffd88c"/>
            <path d="M-28-8Q0-20 28-8L42 32H-42Z" fill="url(#shadeGreen)"/>
            <ellipse cy="32" rx="42" ry="6.5" fill="#203a33"/>
            <ellipse class="bulb" cy="32" rx="35" ry="4.8" fill="#f5e4b9"/>
            <rect x="-3.5" y="-20" width="7" height="9" rx="2.5" fill="#c9a369"/>
          </g>
        </g>
      </g>
    </g>`;
  }

  /* ── 선반 앞면 갤러리 명판(Nameplate) ──────────────────────────────── */
  function shelfPlate(bay, item) {
    const family = hasHangul(item.name) ? 'serif' : 'sans';
    const plateH = clamp(bay.plankH - 6, 18, 25);
    const plateY = bay.plankY + (bay.plankH - plateH) / 2;
    const compactBay = bay.w < 165;
    const plateW = compactBay
      ? Math.max(64, bay.w - 10)
      : Math.min(bay.w - 14, Math.max(118, Math.min(bay.w * .78, 204)));
    const plateX = bay.cx - plateW / 2;
    const fs = clamp(plateH * (compactBay ? .49 : .54), 10.5, 14.2);
    const baseline = plateY + plateH * .71;

    return `<g class="shelf-plate" pointer-events="none">
      <rect class="plate-bg" x="${f(plateX)}" y="${f(plateY)}" width="${f(plateW)}" height="${f(plateH)}" rx="${f(plateH / 2)}" fill="#140c08" fill-opacity=".22" stroke="#f5deb3" stroke-opacity=".26" stroke-width="1"/>
      <text class="name shelf-name shelf-name--${family}" data-label="${esc(item.id)}" data-maxw="${f(plateW - 14)}" data-maxh="${f(plateH - 4)}" x="${f(bay.cx)}" y="${f(baseline)}" font-size="${f(fs)}" text-anchor="middle">${esc(item.name)}</text>
    </g>`;
  }

  /* ── 벽면 월넛 원목 프레임 + 다크 스모크 글래스 7-세그먼트 화이트 LED 시계 ── */
  const SEG_PATHS = [
    'M3.2 0H18.8L20.5 1.8L18.3 3.6H3.7L1.5 1.8Z',          // a (top)
    'M20.9 2.5L22 3.6V16.8L20.5 18.2L18.4 16.3V4.6Z',      // b (top-right)
    'M20.5 19.8L22 21.2V34.4L20.9 35.5L18.4 33.4V21.7Z',   // c (bot-right)
    'M3.7 34.4H18.3L20.5 36.2L18.8 38H3.2L1.5 36.2Z',      // d (bottom)
    'M1.5 19.8L3.6 21.7V33.4L1.1 35.5L0 34.4V21.2Z',       // e (bot-left)
    'M1.1 2.5L3.6 4.6V16.3L1.5 18.2L0 16.8V3.6Z',          // f (top-left)
    'M3.6 17.2H18.4L20.2 19L18.4 20.8H3.6L1.8 19Z'         // g (middle)
  ];
  const DIGIT_MASKS = {
    ' ': [0, 0, 0, 0, 0, 0, 0],
    '0': [1, 1, 1, 1, 1, 1, 0],
    '1': [0, 1, 1, 0, 0, 0, 0],
    '2': [1, 1, 0, 1, 1, 0, 1],
    '3': [1, 1, 1, 1, 0, 0, 1],
    '4': [0, 1, 1, 0, 0, 1, 1],
    '5': [1, 0, 1, 1, 0, 1, 1],
    '6': [1, 0, 1, 1, 1, 1, 1],
    '7': [1, 1, 1, 0, 0, 0, 0],
    '8': [1, 1, 1, 1, 1, 1, 1],
    '9': [1, 1, 1, 1, 0, 1, 1]
  };

  function getClockDigits24(h) {
    const h24 = Math.floor(h) % 24;
    const mm = Math.floor((h - Math.floor(h)) * 60);
    const hh = String(h24).padStart(2, '0');
    const ms = String(mm).padStart(2, '0');
    return [hh[0], hh[1], ms[0], ms[1]];
  }

  function updateWallClockDisplay(h) {
    const rootClock = svg.querySelector('.wall-clock');
    if (!rootClock) return;
    const chars = getClockDigits24(h);
    for (const seg of rootClock.querySelectorAll('.seg-live')) {
      const d = Number(seg.dataset.d);
      const s = Number(seg.dataset.s);
      const mask = DIGIT_MASKS[chars[d]] || DIGIT_MASKS[' '];
      seg.setAttribute('visibility', mask[s] ? 'visible' : 'hidden');
    }
  }

  function buildWallClock(c, compact) {
    const { x, y, w, h } = c;
    const frameW = compact ? 4.5 : 6;
    const rx = compact ? 6 : 7.5;
    const gx = x + frameW, gy = y + frameW;
    const gw = Math.max(36, w - frameW * 2);
    const gh = Math.max(15, h - frameW * 2);
    const grx = compact ? 2.5 : 3.5;

    // 126 x 46 정규화 24시간 LED 디스플레이 좌표계 (AM/PM 제거로 숫자 4자리 크게 중앙 정렬)
    const dispW = 126, dispH = 46;
    const padX = Math.max(4, gw * .065);
    const padY = Math.max(2.5, gh * .11);
    const sc = Math.min((gw - padX * 2) / dispW, (gh - padY * 2) / dispH);
    const ox = gx + (gw - dispW * sc) / 2;
    const oy = gy + (gh - dispH * sc) / 2;

    const digitXs = [4, 32, 72, 100];
    const chars = getClockDigits24(realHour());

    const renderDigitsLayer = (isGhost) => digitXs.map((dx, di) => {
      const mask = DIGIT_MASKS[chars[di]] || DIGIT_MASKS[' '];
      const paths = SEG_PATHS.map((d, si) => isGhost
        ? `<path d="${d}"/>`
        : `<path class="seg-live" data-d="${di}" data-s="${si}" d="${d}" visibility="${mask[si] ? 'visible' : 'hidden'}"/>`
      ).join('');
      return `<g transform="translate(${dx} 4) skewX(-4)">${paths}</g>`;
    }).join('');

    const colonMarkup = `
      <rect x="61.6" y="13.2" width="3.8" height="3.8" rx="1" transform="skewX(-4)"/>
      <rect x="61.6" y="28.6" width="3.8" height="3.8" rx="1" transform="skewX(-4)"/>`;

    return `<g class="wall-clock" pointer-events="none" aria-hidden="true">
      <!-- 벽면 입체 그림자 -->
      <rect x="${f(x + 3.5)}" y="${f(y + 6.5)}" width="${f(w)}" height="${f(h)}" rx="${f(rx)}" fill="#050a0c" opacity=".36" filter="url(#softBlur)"/>
      <!-- 월넛 원목 외곽 프레임 -->
      <rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${f(rx)}" fill="url(#shelfFrame)"/>
      <rect x="${f(x + .6)}" y="${f(y + .6)}" width="${f(w - 1.2)}" height="${f(h - 1.2)}" rx="${f(rx - .5)}" fill="none" stroke="#fff4df" stroke-opacity=".22" stroke-width="1"/>
      <!-- 프레임 안쪽 어두운 우드 베벨 -->
      <rect x="${f(gx - 1)}" y="${f(gy - 1)}" width="${f(gw + 2)}" height="${f(gh + 2)}" rx="${f(grx + 1)}" fill="#1b110b" opacity=".75"/>
      <!-- 다크 스모크 글래스 패널 -->
      <rect x="${f(gx)}" y="${f(gy)}" width="${f(gw)}" height="${f(gh)}" rx="${f(grx)}" fill="url(#smokedGlass)"/>
      <!-- 유리 안쪽 미세 음영 -->
      <rect x="${f(gx)}" y="${f(gy)}" width="${f(gw)}" height="${f(Math.min(7, gh * .22))}" rx="${f(grx)}" fill="#04070a" opacity=".55"/>
      <!-- 7-세그먼트 LED 디스플레이 -->
      <g clip-path="url(#clockGlassClip)">
        <ellipse class="led-bloom" cx="${f(gx + gw * .5)}" cy="${f(gy + gh * .52)}" rx="${f(gw * .44)}" ry="${f(gh * .48)}" fill="url(#ledHalo)"/>
        <g transform="translate(${f(ox)} ${f(oy)}) scale(${f(sc)})">
          <!-- 꺼진 88:88 세그먼트 잔상 -->
          <g class="led-ghost" fill="#eef4ff" opacity=".065">
            ${renderDigitsLayer(true)}
            ${colonMarkup}
          </g>
          <!-- 켜진 화이트 LED 글로우 레이어 -->
          <g class="led-glow-layer" fill="#ffffff" filter="url(#ledBlur)">
            ${renderDigitsLayer(false)}
            <g class="led-colon">${colonMarkup}</g>
          </g>
          <!-- 켜진 화이트 LED 선명 코어 레이어 -->
          <g class="led-core-layer" fill="#fffdf8">
            ${renderDigitsLayer(false)}
            <g class="led-colon">${colonMarkup}</g>
          </g>
        </g>
        <!-- 스모크 글래스 사선 빛 반사 광택 -->
        <path d="M${f(gx + gw * .06)} ${f(gy)} H${f(gx + gw * .25)} L${f(gx + gw * .09)} ${f(gy + gh)} H${f(gx - gw * .04)} Z" fill="#ffffff" opacity=".055"/>
        <path d="M${f(gx + gw * .30)} ${f(gy)} H${f(gx + gw * .34)} L${f(gx + gw * .18)} ${f(gy + gh)} H${f(gx + gw * .14)} Z" fill="#ffffff" opacity=".035"/>
      </g>
      <!-- 스모크 글래스 하단 미세 림 반사 -->
      <rect x="${f(gx)}" y="${f(gy)}" width="${f(gw)}" height="${f(gh)}" rx="${f(grx)}" fill="none" stroke="#ffffff" stroke-opacity=".09" stroke-width=".9"/>
    </g>`;
  }

  /* ── 벽면 우드 프레임 코르크보드 (방명록) ─────────────────────────────── */
  /* ── 책 나눔함 (그림과 창은 book-exchange/ 에서 온다. 불러오지 못하면 방은 원래 배치 그대로다) ── */
  const exMail = window.exchangeMailbox || null;
  function buildExchange(b, compact) {
    const u = b.u;
    return `<g class="book-exchange" role="button" tabindex="0" aria-label="책 나눔함 열기" style="cursor:pointer">
      <rect x="${f(b.x + 14 * u)}" y="${f(b.y + 48 * u)}" width="${f(212 * u)}" height="${f(240 * u)}" fill="transparent"/>
      <g transform="translate(${f(b.x)} ${f(b.y)}) scale(${u.toFixed(4)})">${exMail.draw({ u, compact })}</g>
      <rect class="ring" x="${f(b.x + 12 * u)}" y="${f(b.y + 46 * u)}" width="${f(216 * u)}" height="${f(244 * u)}" rx="9"/>
    </g>`;
  }

  function buildGuestbookBoard(b, compact) {
    const { x, y, w, h } = b;
    const bf = compact ? 7 : 9;
    const bottomRail = compact ? 23 : 27;
    const ix = x + bf, iy = y + bf;
    const iw = Math.max(40, w - bf * 2);
    const ih = Math.max(48, h - bf - bottomRail);
    const cx = x + w / 2;
    const noteScale = Math.min(iw / 122, ih / 146);
    const plateH = compact ? 17 : 20;
    const plateW = Math.min(w - 14, Math.max(66, w * .68));
    const plateX = cx - plateW / 2;
    const plateY = y + h - bottomRail + (bottomRail - plateH) / 2;
    const fs = compact ? 10.5 : 12;
    const baseline = plateY + plateH * .72;

    // 코르크 보드 내부 질감용 결정적 점 패턴
    let corkDots = '';
    let s = 9187;
    const r = () => ((s = (1664525 * s + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 34; i++) {
      const dx = ix + 5 + r() * (iw - 10);
      const dy = iy + 5 + r() * (ih - 10);
      const dr = .6 + r() * 1.1;
      const dark = r() > .42;
      corkDots += `<circle cx="${f(dx)}" cy="${f(dy)}" r="${f(dr)}" fill="${dark ? '#4d2d14' : '#f4d6b0'}" opacity="${dark ? '.18' : '.16'}"/>`;
    }

    const badgeR = compact ? 10.5 : 12;
    const badgeX = x + w - 4;
    const badgeY = y + 4;

    return `<g class="guestbook-board" role="button" tabindex="0" aria-label="방명록 열기">
      <!-- 벽면 걸이 못 & 얇은 황동 와이어 -->
      <path d="M${f(cx - Math.min(26, w * .22))} ${f(y + 2)} L${f(cx)} ${f(y - 10)} L${f(cx + Math.min(26, w * .22))} ${f(y + 2)}" fill="none" stroke="#d5b378" stroke-opacity=".58" stroke-width="1.3" stroke-linejoin="round" pointer-events="none"/>
      <circle cx="${f(cx)}" cy="${f(y - 10)}" r="2.6" fill="url(#brass)" pointer-events="none"/>
      <!-- 클릭 히트 영역 -->
      <rect x="${f(x - 4)}" y="${f(y - 12)}" width="${f(w + 8)}" height="${f(h + 16)}" rx="10" fill="transparent"/>
      <!-- 벽면 그림자 -->
      <rect x="${f(x + 4)}" y="${f(y + 7)}" width="${f(w)}" height="${f(h)}" rx="8" fill="#050a0c" opacity=".32" filter="url(#softBlur)" pointer-events="none"/>
      <!-- 월넛 우드 프레임 -->
      <rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="7" fill="url(#shelfFrame)"/>
      <rect x="${f(x + .6)}" y="${f(y + .6)}" width="${f(w - 1.2)}" height="${f(h - 1.2)}" rx="6.4" fill="none" stroke="#fff4df" stroke-opacity=".18" stroke-width="1.1"/>
      <!-- 코르크 보드 내부 -->
      <rect x="${f(ix)}" y="${f(iy)}" width="${f(iw)}" height="${f(ih)}" rx="2.5" fill="url(#corkGrad)"/>
      <rect x="${f(ix)}" y="${f(iy)}" width="${f(iw)}" height="${f(Math.min(12, ih * .1))}" fill="#1a0d05" opacity=".24"/>
      <rect x="${f(ix)}" y="${f(iy)}" width="5" height="${f(ih)}" fill="#1a0d05" opacity=".16"/>
      <g pointer-events="none">${corkDots}</g>
      <!-- 핀으로 꽂힌 포스트잇 & 엽서 -->
      <g clip-path="url(#corkClip)">
        <g class="gb-notes-lift" transform="translate(${f(ix + iw / 2)} ${f(iy + ih / 2)}) scale(${f(noteScale)})">
          <!-- 좌상단 크림 메모지 -->
          <g class="gb-note gb-note-a" transform="translate(-28 -36) rotate(-4.5)">
            <rect x="-23" y="-22" width="48" height="48" rx="2.5" fill="#2a1609" opacity=".24" transform="translate(2 3)"/>
            <rect x="-24" y="-24" width="48" height="48" rx="2.5" fill="#faf1df"/>
            <path d="M-15 -7 H12 M-15 2 H15 M-15 11 H4" stroke="#7d6b58" stroke-width="2.5" stroke-linecap="round" opacity=".72"/>
            <circle cx="13" cy="11" r="2.6" fill="#e0a448"/>
            <circle cx="0" cy="-18" r="3.4" fill="url(#brass)" stroke="#5c3e1b" stroke-width=".7"/>
          </g>
          <!-- 우상단 살구 메모지 -->
          <g class="gb-note gb-note-b" transform="translate(27 -30) rotate(4.2)">
            <rect x="-21" y="-21" width="44" height="46" rx="2.5" fill="#2a1609" opacity=".24" transform="translate(2 3)"/>
            <rect x="-22" y="-23" width="44" height="46" rx="2.5" fill="#f6d8c3"/>
            <path d="M-13 -6 H11 M-13 3 H13 M-13 12 H6" stroke="#855b48" stroke-width="2.4" stroke-linecap="round" opacity=".68"/>
            <circle cx="0" cy="-17" r="3.4" fill="#d1644b" stroke="#66291c" stroke-width=".7"/>
          </g>
          <!-- 좌하단 세이지 메모지 -->
          <g class="gb-note gb-note-c" transform="translate(-25 32) rotate(2.8)">
            <rect x="-24" y="-20" width="50" height="44" rx="2.5" fill="#2a1609" opacity=".24" transform="translate(2 3)"/>
            <rect x="-25" y="-22" width="50" height="44" rx="2.5" fill="#d8e4d7"/>
            <path d="M-16 -5 H13 M-16 4 H16 M-16 12 H2" stroke="#4d6858" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>
            <circle cx="0" cy="-16" r="3.3" fill="url(#brass)" stroke="#5c3e1b" stroke-width=".7"/>
          </g>
          <!-- 우하단 라벤더 미니 엽서 -->
          <g class="gb-note gb-note-d" transform="translate(28 34) rotate(-5.2)">
            <rect x="-20" y="-21" width="42" height="46" rx="2.5" fill="#2a1609" opacity=".24" transform="translate(2 3)"/>
            <rect x="-21" y="-23" width="42" height="46" rx="2.5" fill="#e6dff0"/>
            <path d="M-12 -5 H10 M-12 4 H12" stroke="#5e5275" stroke-width="2.4" stroke-linecap="round" opacity=".66"/>
            <path d="M0 15 C-4 12 -6 9 -3.5 7.2 C-1.8 6 0 7.8 0 9 C0 7.8 1.8 6 3.5 7.2 C6 9 4 12 0 15 Z" fill="#cf6b5f" opacity=".82"/>
            <circle cx="0" cy="-17" r="3.2" fill="#4f6c78" stroke="#22343d" stroke-width=".7"/>
          </g>
        </g>
      </g>
      <rect x="${f(ix)}" y="${f(iy)}" width="${f(iw)}" height="${f(ih)}" rx="2.5" fill="none" stroke="#0d0704" stroke-opacity=".46" stroke-width="1.2"/>
      <!-- 하단 우드 프레임 명판 -->
      <g class="shelf-plate" pointer-events="none">
        <rect class="plate-bg" x="${f(plateX)}" y="${f(plateY)}" width="${f(plateW)}" height="${f(plateH)}" rx="${f(plateH / 2)}" fill="#140c08" fill-opacity=".26" stroke="#f5deb3" stroke-opacity=".3" stroke-width="1"/>
        <text class="name shelf-name shelf-name--serif" x="${f(cx)}" y="${f(baseline)}" font-size="${f(fs)}" text-anchor="middle">방명록</text>
      </g>
      <rect class="ring" x="${f(x - 3)}" y="${f(y - 3)}" width="${f(w + 6)}" height="${f(h + 6)}" rx="9"/>
    </g>`;
  }

  /* ── 메인 렌더링 ────────────────────────────────────────────────────── */
  function stepMobilePage(delta) {
    const activeSlots = isInitialShelfLoading
      ? { _shelfPageCount: 1, _mobilePageCount: 1 }
      : (customSlots || buildDefaultSlots());
    const count = getShelfPageCount(activeSlots, 'mobile');
    if (count <= 1) return;
    closeMobilePreview();
    hideTooltip();
    mobileTurnDir = delta >= 0 ? 1 : -1;
    mobilePage = (mobilePage + (delta >= 0 ? 1 : -1) + count) % count;
    draw();
  }

  function buildMobileShelfPager(cx, cy, shelfW, drawerH, pageIdx, totalPages) {
    const pillW = clamp(shelfW - 4, 114, 156);
    const pillH = clamp(drawerH - 2, 26, 32);
    const pillX = cx - pillW / 2;
    const pillY = cy - pillH / 2;
    const btnW = clamp(pillW * .27, 30, 38);
    const leftCx = pillX + btnW * .52;
    const rightCx = pillX + pillW - btnW * .52;
    const label = `${String(pageIdx + 1).padStart(2, '0')} / ${String(totalPages).padStart(2, '0')}`;
    const fs = clamp(pillH * .41, 10.5, 12.2);

    return `<g class="mob-shelf-pager" role="group" aria-label="모바일 책장 페이지 전환">
      <rect class="mob-pager-bg" x="${f(pillX)}" y="${f(pillY)}" width="${f(pillW)}" height="${f(pillH)}" rx="${f(pillH / 2)}" fill="#140c08" fill-opacity=".42" stroke="#f5deb3" stroke-opacity=".38" stroke-width="1"/>
      <g class="mob-pager-btn" data-mob-page-delta="-1" role="button" tabindex="0" aria-label="이전 책장 페이지">
        <rect x="${f(pillX - 8)}" y="${f(pillY - 7)}" width="${f(btnW + 8)}" height="${f(pillH + 14)}" rx="10" fill="transparent"/>
        <circle class="mob-pager-hover" cx="${f(leftCx)}" cy="${f(cy)}" r="${f(pillH * .38)}" fill="#ffe5ad" opacity="0"/>
        <path d="M${f(leftCx + 2.4)} ${f(cy - 4.4)} L${f(leftCx - 2.2)} ${f(cy)} L${f(leftCx + 2.4)} ${f(cy + 4.4)}" fill="none" stroke="#ffe5ad" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <text class="mob-pager-label" x="${f(cx)}" y="${f(cy + fs * .36)}" font-size="${f(fs)}" text-anchor="middle" pointer-events="none">${esc(label)}</text>
      <g class="mob-pager-btn" data-mob-page-delta="1" role="button" tabindex="0" aria-label="다음 책장 페이지">
        <rect x="${f(pillX + pillW - btnW)}" y="${f(pillY - 7)}" width="${f(btnW + 8)}" height="${f(pillH + 14)}" rx="10" fill="transparent"/>
        <circle class="mob-pager-hover" cx="${f(rightCx)}" cy="${f(cy)}" r="${f(pillH * .38)}" fill="#ffe5ad" opacity="0"/>
        <path d="M${f(rightCx - 2.4)} ${f(cy - 4.4)} L${f(rightCx + 2.2)} ${f(cy)} L${f(rightCx - 2.4)} ${f(cy + 4.4)}" fill="none" stroke="#ffe5ad" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    </g>`;
  }

  // 글꼴 폭에 맞춰 크기를 정한 글자들의 폭. 새 글꼴이 와도 이 값이 그대로면 다시 그릴 필요가 없다
  let fittedKey = '', lastBayView = null, drawnW = 0, drawnH = 0;
  function fittedWidths() {
    const header = document.querySelector('.site-header');
    return [header ? header.offsetHeight : 0, ...[...svg.querySelectorAll('.shelf-name, .sky-name, .sky-sub, .book-spine-en')].map(t => t.getBBox().width.toFixed(1))].join();
  }

  function draw() {
    const actualVw = document.documentElement.clientWidth || innerWidth;
    const vh = innerHeight;
    const aspect = actualVw / Math.max(1, vh);
    const actualWide = actualVw >= 960 && aspect >= 1.15;
    lastWide = actualWide;
    const isDecor = decoratorState.active;
    const editView = isDecor
      ? (decoratorState.editView === 'mobile' ? 'mobile' : 'pc')
      : (actualWide ? 'pc' : 'mobile');
    const isMobileLayout = editView === 'mobile';
    const isMobilePreview = isDecor && actualWide && isMobileLayout;
    const wide = !isMobileLayout && actualWide;
    const compact = !wide;
    const vw = isMobilePreview ? clamp(Math.round(actualVw * .34), 390, 430) : actualVw;

    const activeSlots = isInitialShelfLoading
      ? { _shelfPageCount: 1, _mobilePageCount: 1 }
      : (customSlots || buildDefaultSlots());
    const pcPageCount = getShelfPageCount(activeSlots, 'pc');
    const mobilePageCount = getShelfPageCount(activeSlots, 'mobile');
    if (pendingShelfPage !== null && customSlots) {
      shelfPage = clamp(pendingShelfPage, 0, pcPageCount - 1);
      mobilePage = clamp(pendingShelfPage, 0, mobilePageCount - 1);
      pendingShelfPage = null;
    }
    shelfPage = clamp(shelfPage, 0, pcPageCount - 1);
    mobilePage = clamp(mobilePage, 0, mobilePageCount - 1);

    const compactRowCount = isMobileLayout ? MOBILE_ROW_COUNT : 3;

    if (stageEl) {
      stageEl.classList.toggle('is-compact', compact);
      stageEl.classList.toggle('is-mobile-preview', isMobilePreview);
    }
    if (isMobilePreview) {
      svg.style.width = `${vw}px`;
      svg.style.margin = '0 auto';
    } else {
      svg.style.width = '';
      svg.style.margin = '';
    }
    // 같은 책장을 다시 그릴 때는 나타나는 효과를 넣지 않는다. 넣으면 글자를 고칠 때마다 책장이 깜빡인다
    const bayView = [editView, isDecor, isMobileLayout ? mobilePage : shelfPage, isInitialShelfLoading].join();
    svg.dataset.turnDir = mobileTurnDir > 0 ? 'next' : mobileTurnDir < 0 ? 'prev' : bayView === lastBayView ? 'same' : '';
    lastBayView = bayView;
    drawnW = actualVw;
    drawnH = vh;
    mobileShelfBounds = null;

    const headerEl = document.querySelector('.site-header');
    const headerH = (headerEl && headerEl.getBoundingClientRect().height) || (actualWide ? 68 : 60);
    const decorHudEl = isDecor ? document.getElementById('studioDecorHud') : null;
    const decorDockEl = isDecor ? document.getElementById('studioDecorDock') : null;
    const decorHudRect = (decorHudEl && !decorHudEl.hidden) ? decorHudEl.getBoundingClientRect() : null;
    const decorDockRect = (decorDockEl && !decorDockEl.hidden) ? decorDockEl.getBoundingClientRect() : null;
    const FRAME = 11;
    const winFrame = wide ? FRAME : 9;
    const seconds = (new Date().getSeconds() + new Date().getMilliseconds() / 1000).toFixed(2);

    let sceneH;
    let cabinets = [];
    let baysById = {};
    let winTop, winOuterLeft, winOuterW, winOuterH, wx, wy, ww, wh;
    let boardBox = null;
    let exBox = null;
    let clockBox = null;
    let centerL = 0, centerR = 0, centerW = 0, centerMid = vw / 2;
    let deskTop = 0, deskH = 0, deskPlaneH = 22, deskLeft = 0, deskRight = 0;
    let mobLeftL = 0, mobLeftR = 0, mobLeftW = 0;
    let mobShelfX = 0, mobShelfW = 0;
    let curtainBand = 0;

    if (wide) {
      sceneH = isDecor
        ? ((decorDockRect && decorDockRect.top > 0) ? Math.max(400, Math.floor(decorDockRect.top - 4)) : Math.max(430, vh - 192))
        : Math.max(vh, 580);
      const stageTop = isDecor
        ? ((decorHudRect && decorHudRect.bottom > 0) ? Math.ceil(decorHudRect.bottom + 8) : (headerH + 46))
        : (headerH + clamp(sceneH * .02, 12, 22));
      const designW = Math.min(vw, 1520);
      const sidePad = clamp(designW * .028, 22, 46);
      const stageLeft = (vw - designW) / 2 + sidePad;
      const stageRight = vw - stageLeft;
      const stageW = stageRight - stageLeft;

      const shelfW = clamp(stageW * .235, 240, 340);
      const gap = clamp(stageW * .022, 18, 34);
      const leftX = stageLeft;
      const rightX = stageRight - shelfW;

      centerL = leftX + shelfW + gap;
      centerR = rightX - gap;
      centerW = centerR - centerL;
      centerMid = (centerL + centerR) / 2;

      deskH = isDecor ? clamp(sceneH * .11, 56, 82) : clamp(sceneH * .162, 112, 144);
      deskPlaneH = clamp(deskH * .29, 20, 42);
      deskTop = sceneH - deskH;
      deskLeft = leftX - 6;
      deskRight = rightX + shelfW + 6;

      const shelfTop = stageTop;
      const shelfH = deskTop - shelfTop + 4;
      const plankH = clamp(shelfH * .054, 26, 34);
      const innerH = shelfH - FRAME * 2;
      // 3단 비율: 상단에도 프로젝트가 들어올 수 있도록 균형 있게 배분
      const rowRatios = shelfItems.length > 4 ? [0.32, 0.35, 0.33] : [0.27, 0.39, 0.34];

      const makeTower = (key, x) => {
        const innerX = x + FRAME;
        const innerW = shelfW - FRAME * 2;
        const bays = [];
        let curY = shelfTop + FRAME;
        rowRatios.forEach((ratio, r) => {
          const rowH = r === rowRatios.length - 1 ? (shelfTop + FRAME + innerH - curY) : Math.round(innerH * ratio);
          const bayH = rowH - plankH;
          const id = `${key}-${r}`;
          const bay = {
            id,
            x: innerX,
            y: curY,
            w: innerW,
            h: bayH,
            cx: innerX + innerW / 2,
            surfaceY: curY + bayH,
            plankY: curY + bayH,
            plankH
          };
          bays.push(bay);
          baysById[id] = bay;
          curY += rowH;
        });
        return { key, x, y: shelfTop, w: shelfW, h: shelfH, frame: FRAME, cols: 1, dividerW: 0, bays };
      };

      cabinets = [makeTower('left', leftX), makeTower('right', rightX)];

      curtainBand = 0;
      const boardW = clamp(centerW * .255, 134, 192);
      const wallGap = clamp(centerW * .038, 18, 30);
      const availWinH = Math.max(210, deskTop - stageTop - 36);
      const maxWinW = Math.max(210, centerW - curtainBand * 2 - boardW - wallGap - 16);
      winOuterW = clamp(Math.min(maxWinW, availWinH * 1.06), 210, 448);
      winOuterH = clamp(Math.min(availWinH, winOuterW * .95), 210, 412);
      winTop = stageTop + Math.max(12, (deskTop - stageTop - winOuterH) * .42);

      const wallGroupW = (winOuterW + curtainBand * 2) + wallGap + boardW;
      const wallGroupLeft = centerMid - wallGroupW / 2;
      winOuterLeft = wallGroupLeft + curtainBand;
      ww = winOuterW - winFrame * 2;
      wh = winOuterH - winFrame * 2;
      wx = winOuterLeft + winFrame;
      wy = winTop + winFrame;

      const boardX = winOuterLeft + winOuterW + curtainBand + wallGap;
      const clockW = clamp(boardW * .70, 98, 130);
      const clockH = clamp(clockW * .31, 32, 42);
      const boardH = clamp(winOuterH * .58, 168, 226);
      const clockGap = clamp(winOuterH * .095, 34, 44);
      const clockY = winTop;
      const boardY = clockY + clockH + clockGap;

      clockBox = {
        x: boardX + (boardW - clockW) / 2,
        y: clockY,
        w: clockW,
        h: clockH
      };
      boardBox = {
        x: boardX,
        y: boardY,
        w: boardW,
        h: boardH
      };

      if (exMail) {
        // 창문을 줄이고 [창문 | 책 나눔함 | 방명록]을 한 줄로. 좌우 책장 여백과 창턱·나눔함·방명록 간격을 고르게 배분
        const bw = clamp(centerW * .172, 82, 124), u = clamp(centerW * .216, 98, 158) / 182, plank = 204 * u;
        const g1 = clamp(centerW * .068, 26, 52), g2 = clamp(centerW * .048, 16, 36);
        curtainBand = 0;
        winOuterW = clamp(centerW - bw - plank - g1 - g2 - clamp(centerW * .08, 22, 64), 146, 276);
        winOuterH = clamp(Math.min(availWinH, winOuterW * 1.12), 176, 296);
        const winAll = winOuterW, l = centerMid - (winAll + g1 + plank + g2 + bw) / 2;
        winTop = stageTop + Math.max(12, (deskTop - stageTop - winOuterH) * .30);
        winOuterLeft = l + curtainBand; ww = winOuterW - winFrame * 2; wh = winOuterH - winFrame * 2;
        wx = winOuterLeft + winFrame; wy = winTop + winFrame;
        const bottom = winTop + winOuterH, bh = bw * 1.34, cw = clamp(bw * .86, 74, 108), ch = cw * .32;
        exBox = { x: l + winAll + g1 - 18 * u, y: bottom - 269 * u, u };
        boardBox = { x: l + winAll + g1 + plank + g2, y: bottom - bh, w: bw, h: bh };
        clockBox = { x: boardBox.x + (bw - cw) / 2, y: winTop, w: cw, h: ch };
        if (clockBox.y + ch + 22 > boardBox.y) clockBox = null;
      }
    } else {
      // 모바일 "코너 작업실": 책상 위에 [좌: 커튼 창문 + 스탠드 + 방명록 코르크보드] | [우: 고정 높이 세로 월넛 책장]
      const mobFrame = 9;
      const sidePad = isMobilePreview ? 14 : clamp(vw * .036, 12, 34);
      const stageW = Math.min(vw - sidePad * 2, 660);
      const stageLeft = (vw - stageW) / 2;
      const stageRight = stageLeft + stageW;
      const stageTop = isDecor
        ? ((decorHudRect && decorHudRect.bottom > 0) ? Math.ceil(decorHudRect.bottom + 12) : (headerH + (isMobilePreview ? 50 : 86)))
        : (headerH + 16);

      const colGap = clamp(stageW * .038, 12, 24);
      const shelfW = clamp(stageW * (isDecor ? .415 : .40), 132, 214);
      const rightX = stageRight - shelfW;
      mobShelfX = rightX;
      mobShelfW = shelfW;
      const innerX = rightX + mobFrame;
      const innerW = shelfW - mobFrame * 2;
      let bayH = clamp(innerW * (compactRowCount >= 4 ? .84 : .94), 86, 136);
      let plankH = clamp(bayH * .21, 20, 25);
      if (isDecor) {
        const availBottom = (decorDockRect && decorDockRect.top > 0)
          ? Math.floor(decorDockRect.top - 4)
          : Math.max(360, vh - (isMobilePreview ? 210 : 260));
        const estDeskH = isMobilePreview ? 56 : 52;
        const maxShelfH = Math.max(216, availBottom - stageTop - estDeskH);
        const maxRowH = (maxShelfH - mobFrame * 2) / compactRowCount;
        plankH = clamp(maxRowH * .19, 15, 22);
        bayH = clamp(maxRowH - plankH, 44, 112);
      } else {
        // 방문객 모바일 화면: 고정 4단 책장이 첫 화면 높이에 자연스럽게 들어오도록 보정
        const naturalShelfH = (bayH + plankH) * compactRowCount + mobFrame * 2;
        const maxAvailShelfH = Math.max(412, vh - stageTop - 84);
        if (naturalShelfH > maxAvailShelfH) {
          const maxRowH = (maxAvailShelfH - mobFrame * 2) / compactRowCount;
          plankH = clamp(maxRowH * .20, 19, 24);
          bayH = Math.max(76, maxRowH - plankH);
        }
      }
      const rowH = bayH + plankH;
      const shelfTop = stageTop;
      const shelfH = rowH * compactRowCount + mobFrame * 2;

      const bays = [];
      for (let r = 0; r < compactRowCount; r++) {
        const id = `mob-${r}`;
        const by = shelfTop + mobFrame + r * rowH;
        const bay = {
          id,
          x: innerX,
          y: by,
          w: innerW,
          h: bayH,
          cx: innerX + innerW / 2,
          surfaceY: by + bayH,
          plankY: by + bayH,
          plankH,
          dividerW: 0,
          hasDivider: false
        };
        bays.push(bay);
        baysById[id] = bay;
      }
      cabinets = [{ key: 'mob', x: rightX, y: shelfTop, w: shelfW, h: shelfH, frame: mobFrame, cols: 1, dividerW: 0, bays }];

      // 풀폭 월넛 책상이 왼쪽 창가와 오른쪽 고정 4단 책장을 한 번에 받침
      deskTop = shelfTop + shelfH - 4;
      deskLeft = (vw <= 640 || isMobilePreview) ? 0 : Math.max(0, stageLeft - 18);
      deskRight = (vw <= 640 || isMobilePreview) ? vw : Math.min(vw, stageRight + 18);
      deskPlaneH = isDecor ? clamp(vw * .068, 22, 30) : clamp(vw * .082, 30, 36);
      const hasMobDeskOrPager = Boolean(
        isDecor ||
        (isMobileLayout ? (activeSlots[MOBILE_DESK_KEY] || mobilePageCount > 1) : deskItem)
      );
      const apronH = isDecor ? 28 : (hasMobDeskOrPager ? 44 : 34);
      deskH = deskPlaneH + apronH;

      mobLeftL = stageLeft;
      mobLeftR = rightX - colGap;
      mobLeftW = mobLeftR - mobLeftL;
      centerMid = (mobLeftL + mobLeftR) / 2;

      // 좌측 상단: 건축 창문 + 상단 린넨 로만 쉐이드 (ORBITAL)
      curtainBand = 0;
      winOuterW = Math.max(138, mobLeftW - 4);
      winOuterLeft = mobLeftL + (mobLeftW - winOuterW) / 2;
      winTop = stageTop + 6;
      wh = clamp(Math.min(winOuterW * 1.0, (deskTop - winTop) * (isDecor ? .41 : .45)), isDecor ? 104 : 140, 214);
      ww = winOuterW - winFrame * 2;
      winOuterH = wh + winFrame * 2;
      wx = winOuterLeft + winFrame;
      wy = winTop + winFrame;

      // 좌측 하단 벽면(창문과 책상 사이): 왼쪽엔 스탠드 빛 여백, 오른쪽엔 방명록 코르크보드
      const alcoveTop = winTop + winOuterH + (compact ? 32 : 8);
      const alcoveH = Math.max(88, deskTop - alcoveTop);
      const boardW = clamp(mobLeftW * .56, 92, 152);
      const boardH = clamp(alcoveH * (isDecor ? .62 : .58), isDecor ? 78 : 108, 166);
      clockBox = null;
      boardBox = {
        x: mobLeftR - boardW,
        y: alcoveTop + Math.max(8, (alcoveH - boardH) * .32),
        w: boardW,
        h: boardH
      };

      if (exMail) {
        wh = clamp(wh * .86, 118, 190); winOuterH = wh + winFrame * 2;
        const bw = clamp(mobLeftW * .395, 66, 124), u = Math.min(mobLeftW * .515, 178) / 204, plank = 204 * u, g = clamp(mobLeftW - bw - plank, 8, 34);
        const bh = bw * 1.40, blockH = Math.max(bh + 12, 222 * u), l = mobLeftL + (mobLeftW - plank - g - bw) / 2;
        const bottom = winTop + winOuterH + Math.max(32, (deskTop - winTop - winOuterH - blockH - 122) * .5) + blockH;
        exBox = { x: l - 18 * u, y: bottom - 269 * u, u };
        boardBox = { x: l + plank + g, y: bottom - bh, w: bw, h: bh };
      }

      sceneH = Math.ceil(deskTop + deskH);
      if (!isDecor && isMobileLayout && mobilePageCount > 1) {
        mobileShelfBounds = { x: rightX - 10, y: shelfTop, w: shelfW + 20, h: (deskTop + deskH) - shelfTop };
      }
    }

    /* ── 책장 슬롯 배정 (PC / 모바일 독립 배치) ─────────────────────────── */
    const bayOrder = wide
      ? ['left-1', 'right-1', 'left-2', 'right-2', 'left-0', 'right-0']
      : Array.from({ length: compactRowCount }, (_, i) => `mob-${i}`);

    const slotMetaMap = new Map([...STUDIO_SLOT_META, ...MOBILE_SLOT_META].map(m => [m.key, m]));
    const noteItemsById = new Map();
    const siteItemsById = new Map();
    if (windowItem) siteItemsById.set(windowItem.id, windowItem);

    const makeSlotItem = (slotKey, cfg, orderIdx) => {
      const href = (cfg.href || '').trim();
      const name = (cfg.name || '').trim();
      const note = (cfg.note || '').trim();
      const books = Array.isArray(cfg.books) ? cfg.books : [];
      const isBookshelf = BOOKSHELF_OBJECTS.has(cfg.object);
      const isWideObj = WIDE_ROW_OBJECTS.has(cfg.object);
      const newTab = isNewTabLink(href);
      const id = cfg.id || `slot-${slotKey}`;
      const num = String(orderIdx + 1).padStart(2, '0');
      const hasBooksPopup = isBookshelf && !href;
      const interactive = Boolean(href || note || hasBooksPopup);
      const entry = {
        id,
        slotKey,
        index: orderIdx + 1,
        num,
        objectType: OBJECT_BUILDERS[cfg.object] ? cfg.object : 'folio',
        name,
        href,
        note,
        category: String(cfg.category || '').trim(),
        desc: String(cfg.desc || '').trim(),
        books,
        isBookshelf,
        hasBooksPopup,
        accent: cfg.accent || '',
        target: newTab ? '_blank' : '',
        rel: newTab ? 'noopener noreferrer' : '',
        ariaLabel: name ? (newTab ? `${name} (새 창)` : name) : (OBJECT_CATALOG.find(o => o.id === cfg.object)?.label || '소품'),
        interactive,
        span: isWideObj ? 2 : 1
      };
      if (href) siteItemsById.set(id, entry);
      return entry;
    };

    let totalPages = 1;
    let pageItems = [];
    const motionIds = { window: windowItem ? windowItem.id : null, book: null, clock: null, phone: null, camera: null };

    const bayHit = bay => `<rect x="${f(bay.x)}" y="${f(bay.y)}" width="${f(bay.w)}" height="${f(bay.h + bay.plankH)}" rx="4" fill="transparent"/>`;
    const baySpot = (bay, clipId) => `<g clip-path="url(#clip-${clipId})" pointer-events="none">
      <ellipse class="bay-spot" cx="${f(bay.cx)}" cy="${f(bay.y + bay.h * .26)}" rx="${f(bay.w * .50)}" ry="${f(bay.h * .46)}" fill="url(#shelfSpot)"/>
    </g>`;
    const bayRing = bay => `<rect class="ring" x="${f(bay.x + 2)}" y="${f(bay.y + 2)}" width="${f(bay.w - 4)}" height="${f(bay.h + bay.plankH - 4)}" rx="6"/>`;

    const renderShelfEntry = (parentBay, subBay, item) => {
      const type = OBJECT_BUILDERS[item.objectType] ? item.objectType : 'folio';
      if (type === 'book' && !motionIds.book) motionIds.book = item.id;
      if (type === 'clock' && !motionIds.clock) motionIds.clock = item.id;
      if (type === 'phone' && !motionIds.phone) motionIds.phone = item.id;
      if (type === 'camera' && !motionIds.camera) motionIds.camera = item.id;

      // 책상 위 슬롯(desk-*)은 상부 선반이 없으므로 허공에 뜨는 선반 스포트라이트(baySpot)를 생략
      const isDeskBay = Boolean(parentBay && String(parentBay.id || '').startsWith('desk-'));
      const scaledBay = { ...subBay, relScale: getObjectScale(type, isDeskBay) };
      const objSvg = OBJECT_BUILDERS[type](scaledBay, item, { seconds });
      const extraClass = type === 'phone' ? ' instagram-phone' : '';
      const plateMarkup = item.name ? shelfPlate(subBay, item) : '';
      const spotMarkup = isDeskBay ? '' : baySpot(subBay, parentBay.id);

      if (isDecor) {
        return `<g class="shelf-decor-item" pointer-events="none">
          ${objSvg}${plateMarkup}
        </g>`;
      }

      if (item.hasBooksPopup || (item.isBookshelf && item.books.length > 0)) {
        noteItemsById.set(item.id, item);
        return `<g class="shelf-item shelf-note-item shelf-books-item${extraClass}" role="button" tabindex="0" data-site="${esc(item.id)}" data-note-id="${esc(item.id)}" aria-label="${esc(item.ariaLabel)} 책 리스트 보기">
          ${bayHit(subBay)}${spotMarkup}${objSvg}${plateMarkup}${bayRing(subBay)}
        </g>`;
      }
      const safeHref = sanitizeHref(item.href);
      if (safeHref) {
        const targetAttr = item.target ? ` target="${esc(item.target)}"` : '';
        const relAttr = item.rel ? ` rel="${esc(item.rel)}"` : '';
        return `<a class="shelf-item${extraClass}" data-site="${esc(item.id)}" href="${esc(safeHref)}"${targetAttr}${relAttr} aria-label="${esc(item.ariaLabel)}">
          ${bayHit(subBay)}${spotMarkup}${objSvg}${plateMarkup}${bayRing(subBay)}
        </a>`;
      }
      if (item.note) {
        noteItemsById.set(item.id, item);
        return `<g class="shelf-item shelf-note-item${extraClass}" role="button" tabindex="0" data-site="${esc(item.id)}" data-note-id="${esc(item.id)}" aria-label="${esc(item.ariaLabel)} 메모 보기">
          ${bayHit(subBay)}${spotMarkup}${objSvg}${plateMarkup}${bayRing(subBay)}
        </g>`;
      }
      const AUDIO_PROPS = new Set(['turntable', 'radio', 'musicbox']);
      if (!item.href && !item.note && !item.hasBooksPopup && AUDIO_PROPS.has(type)) {
        const audioLabel = type === 'turntable'
          ? `${item.ariaLabel} 음악 재생 및 정지`
          : `${item.ariaLabel} 배경음 켜고 끄기`;
        const isPressed = type === 'turntable'
          ? Boolean(window.studioAudio && window.studioAudio.isLpPlaying && window.studioAudio.isLpPlaying())
          : Boolean(window.studioAudio && window.studioAudio.isPlaying && window.studioAudio.isPlaying());
        return `<g class="shelf-item shelf-audio-item${extraClass}" role="button" tabindex="0" data-audio-toggle="1" data-audio-prop="${esc(type)}" data-audio-name="${esc(item.name || item.ariaLabel)}" aria-pressed="${isPressed}" aria-label="${esc(audioLabel)}">
          ${bayHit(subBay)}${spotMarkup}${objSvg}${plateMarkup}${bayRing(subBay)}
        </g>`;
      }
      return `<g class="shelf-decor-item" pointer-events="none">
        ${objSvg}${plateMarkup}
      </g>`;
    };

    let projectAnchorsMarkup = '';
    let decorMarkup = '';
    let decorOverlayMarkup = '';

    const buildDecorSlotOverlay = (slotKey, subBay, hasItem) => {
      const meta = slotMetaMap.get(baseSlotKey(slotKey));
      const sel = decoratorState.selectedKey === slotKey ? ' is-selected' : '';
      const hov = decoratorState.hoverKey === slotKey ? ' is-drop-target' : '';
      const emp = hasItem ? '' : ' is-empty';
      const pad = wide ? 3.5 : 3;
      const bx = subBay.x + pad;
      const by = subBay.y + pad;
      const bw = Math.max(24, subBay.w - pad * 2);
      const bh = Math.max(24, subBay.h + subBay.plankH - pad * 2);
      const shortLabel = meta ? meta.label.replace(' · ', ' ') : slotKey;
      const plusY = subBay.y + subBay.h * .52;
      const badgeW = Math.min(bw - 8, wide ? 78 : 74);
      const badgeX = subBay.cx - badgeW / 2;
      const badgeY = subBay.y + subBay.h * .5 - 11;
      return `<g class="decor-slot${sel}${hov}${emp}" data-slot-key="${esc(slotKey)}" data-has-item="${hasItem ? '1' : '0'}" role="button" tabindex="0" aria-label="${esc(meta ? meta.label : slotKey)} 슬롯">
        <rect class="decor-slot-bg" x="${f(bx)}" y="${f(by)}" width="${f(bw)}" height="${f(bh)}" rx="6"/>
        ${!hasItem ? `<g class="decor-slot-empty-hint" pointer-events="none">
          <text x="${f(subBay.cx)}" y="${f(plusY + 6)}" text-anchor="middle" font-size="${wide ? '22' : '20'}" font-weight="600" fill="#f7e8cc" opacity=".62">+</text>
          <text x="${f(subBay.cx)}" y="${f(subBay.y + subBay.h - 6)}" text-anchor="middle" font-size="9.5" font-weight="600" fill="#f7e8cc" opacity=".56">${esc(shortLabel)}</text>
        </g>` : ''}
        <g class="decor-drop-pill" pointer-events="none">
          <rect x="${f(badgeX)}" y="${f(badgeY)}" width="${f(badgeW)}" height="22" rx="11" fill="#e8b66c"/>
          <text x="${f(subBay.cx)}" y="${f(badgeY + 14.5)}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#17120c">여기에 놓기</text>
        </g>
      </g>`;
    };

    if (wide) {
      totalPages = pcPageCount;
      let interactiveSeq = 1;
      const handledWideBays = new Set();

      for (const baseKey of STUDIO_DISPLAY_ORDER) {
        const meta = slotMetaMap.get(baseKey);
        if (!meta) continue;
        const parentBay = baysById[meta.bayId];
        if (!parentBay) continue;
        if (handledWideBays.has(meta.bayId)) continue;

        const rowKey0 = pageSlotKey(shelfPage, `${meta.bayId}-0`, 'pc');
        const rowCfg0 = activeSlots[rowKey0];
        if (rowCfg0 && WIDE_ROW_OBJECTS.has(rowCfg0.object)) {
          handledWideBays.add(meta.bayId);
          const item = makeSlotItem(rowKey0, rowCfg0, interactiveSeq);
          if (item.interactive) {
            interactiveSeq++;
            pageItems.push(item);
          }
          projectAnchorsMarkup += renderShelfEntry(parentBay, parentBay, item);
          if (isDecor) {
            decorOverlayMarkup += buildDecorSlotOverlay(rowKey0, parentBay, true);
          }
          continue;
        }

        const halfW = parentBay.w / 2;
        const sxPos = parentBay.x + meta.subIdx * halfW;
        const subBay = {
          ...parentBay,
          id: parentBay.id,
          x: sxPos,
          w: halfW,
          cx: sxPos + halfW / 2
        };

        const slotKey = pageSlotKey(shelfPage, baseKey, 'pc');
        const cfg = activeSlots[slotKey];
        if (cfg) {
          const item = makeSlotItem(slotKey, cfg, interactiveSeq);
          if (item.interactive) {
            interactiveSeq++;
            pageItems.push(item);
          }
          projectAnchorsMarkup += renderShelfEntry(parentBay, subBay, item);
        }
        if (isDecor) {
          decorOverlayMarkup += buildDecorSlotOverlay(slotKey, subBay, Boolean(cfg));
        }
      }
    } else if (isDecor && !isMobileLayout) {
      // 좁은 화면에서 PC 배치 편집 모드: 현재 PC 페이지에서 선택한 열 그룹(3칸) 표시
      totalPages = pcPageCount;
      const grp = MOBILE_DECOR_GROUPS[decoratorState.mobileGroup] || MOBILE_DECOR_GROUPS[0];
      grp.slots.forEach((baseKey, i) => {
        const parentBay = baysById[bayOrder[i]];
        if (!parentBay) return;
        const meta = slotMetaMap.get(baseKey);
        const slotKey = pageSlotKey(shelfPage, baseKey, 'pc');
        const rowKey0 = pageSlotKey(shelfPage, meta ? `${meta.bayId}-0` : baseKey, 'pc');
        const rowCfg0 = activeSlots[rowKey0];
        const useWideRow = Boolean(rowCfg0 && WIDE_ROW_OBJECTS.has(rowCfg0.object));
        const effectiveKey = useWideRow ? rowKey0 : slotKey;
        const cfg = activeSlots[effectiveKey];
        if (cfg) {
          const item = makeSlotItem(effectiveKey, cfg, i + 1);
          projectAnchorsMarkup += renderShelfEntry(parentBay, parentBay, item);
        }
        decorOverlayMarkup += buildDecorSlotOverlay(effectiveKey, parentBay, Boolean(cfg));
      });
    } else {
      // 모바일 전용 4단 고정 책장 (방문객 뷰 & 모바일 꾸미기 모드 공용)
      totalPages = mobilePageCount;
      MOBILE_SLOT_KEYS.forEach((baseKey, i) => {
        const parentBay = baysById[bayOrder[i]];
        if (!parentBay) return;
        const slotKey = pageSlotKey(mobilePage, baseKey, 'mobile');
        const cfg = activeSlots[slotKey];
        if (cfg) {
          const item = makeSlotItem(slotKey, cfg, i + 1);
          if (item.interactive) pageItems.push(item);
          projectAnchorsMarkup += renderShelfEntry(parentBay, parentBay, item);
        }
        if (isDecor) {
          decorOverlayMarkup += buildDecorSlotOverlay(slotKey, parentBay, Boolean(cfg));
        }
      });
    }

    const compactLampMarkup = '';

    const clipDefs = Object.values(baysById).map(bay =>
      `<clipPath id="clip-${bay.id}"><rect x="${f(bay.x)}" y="${f(bay.y)}" width="${f(bay.w)}" height="${f(bay.h + 2)}"/></clipPath>`
    ).join('');

    /* ── 창문 안 우주 (windowItem) + 상단 접어 올린 린넨 로만 쉐이드 ── */
    const shadeH = clamp(wh * (compact ? .155 : .145), compact ? 20 : 28, compact ? 30 : 44);
    const pr = wide ? clamp(ww * .066, 18, 29) : clamp(ww * .088, 13, 21);
    const sx = ww * .76, sy = Math.max(shadeH + pr * 1.35, wh * .34);
    const rx = wide ? ww * .35 : ww * .29, ry = wide ? wh * .65 : wh * .64;

    const winTitle = windowItem ? windowItem.name : 'ORBITAL';
    const winFamily = hasHangul(winTitle) ? 'serif' : 'sans';
    const winPlateH = compact ? 19 : 22;
    const winPlateW = clamp(ww * (compact ? .56 : .48), compact ? 86 : 104, compact ? 116 : 138);
    const winPlateX = ww / 2 - winPlateW / 2;
    const winPlateY = wh + winFrame + (compact ? 11.5 : 14);
    const winPlateFs = compact ? 10.8 : 12.4;
    const winPlateBaseline = winPlateY + winPlateH * .71;
    const winLetterSpacing = winFamily === 'sans' ? ' letter-spacing=".05em"' : '';
    const orbitalPlate = `
      <g class="shelf-plate sky-plate">
        <rect x="${f(winPlateX + 1.5)}" y="${f(winPlateY + 3)}" width="${f(winPlateW)}" height="${f(winPlateH)}" rx="${f(winPlateH / 2)}" fill="#050a0c" opacity=".28" pointer-events="none"/>
        <rect x="${f(winPlateX)}" y="${f(winPlateY)}" width="${f(winPlateW)}" height="${f(winPlateH)}" rx="${f(winPlateH / 2)}" fill="url(#shelfLip)"/>
        <rect class="plate-bg" x="${f(winPlateX)}" y="${f(winPlateY)}" width="${f(winPlateW)}" height="${f(winPlateH)}" rx="${f(winPlateH / 2)}" fill="#140c08" fill-opacity=".34" stroke="#f5deb3" stroke-opacity=".34" stroke-width="1"/>
        <text class="name shelf-name shelf-name--${winFamily}" data-label="${esc(windowItem ? windowItem.id : 'orbital')}" data-maxw="${f(winPlateW - 14)}" data-maxh="${f(winPlateH - 4)}" x="${f(ww / 2)}" y="${f(winPlateBaseline)}" font-size="${f(winPlateFs)}"${winLetterSpacing} text-anchor="middle" pointer-events="none">${esc(winTitle)}</text>
      </g>`;

    let seed = 3327;
    const rand = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296);
    const starTints = ['#fff7e8', '#fff7e8', '#dbeaff', '#ffe5b8'];
    const stars = [];
    for (let i = 0; i < 54; i++) {
      const x = 14 + rand() * (ww - 28);
      const y = shadeH + 10 + rand() * Math.max(20, wh - shadeH - 22);
      if (Math.hypot(x - sx, y - sy) < pr * 1.8) continue;
      const tint = starTints[i % starTints.length];
      const rad = .55 + rand() * 1.35;
      stars.push(`<circle class="star" cx="${f(x)}" cy="${f(y)}" r="${f(rad)}" fill="${tint}" style="--dur:${f(3.0 + rand() * 4.4)}s;--delay:-${f(rand() * 7)}s"/>`);
    }
    const flare = (cx, cy, s, op = .92) =>
      `<path class="sparkle" d="M${f(cx)} ${f(cy - s)} Q${f(cx + s * .14)} ${f(cy - s * .14)} ${f(cx + s)} ${f(cy)} Q${f(cx + s * .14)} ${f(cy + s * .14)} ${f(cx)} ${f(cy + s)} Q${f(cx - s * .14)} ${f(cy + s * .14)} ${f(cx - s)} ${f(cy)} Q${f(cx - s * .14)} ${f(cy - s * .14)} ${f(cx)} ${f(cy - s)} Z" fill="#fff5de" opacity="${op}"/>`;
    const extraStars =
      flare(ww * .22, Math.max(shadeH + 22, wh * .27), compact ? 3.4 : 4.6, .84) +
      flare(ww * .58, Math.max(shadeH + 18, wh * .22), compact ? 4.4 : 6.2, .92) +
      flare(ww * .89, wh * .67, compact ? 3.8 : 5.2, .82) +
      flare(ww * .16, wh * .78, compact ? 3.2 : 4.2, .72);

    // ORBITAL 천체 궤도선 (행성을 감싸며 우주 깊이를 더하는 미세 궤도 아크 & 노드)
    const orbitRx1 = Math.max(pr * 3.1, ww * .34);
    const orbitRy1 = Math.max(pr * 1.35, wh * .16);
    const orbitRx2 = orbitRx1 * 1.48;
    const orbitRy2 = orbitRy1 * 1.52;
    const orbitalGuides = `<g transform="translate(${f(sx)} ${f(sy)}) rotate(-19)" fill="none" pointer-events="none" style="opacity:calc(.34 + var(--star) * .48)">
      <ellipse rx="${f(orbitRx1)}" ry="${f(orbitRy1)}" stroke="var(--sky-ink)" stroke-opacity=".20" stroke-width="1"/>
      <ellipse rx="${f(orbitRx2)}" ry="${f(orbitRy2)}" stroke="var(--sky-ink)" stroke-opacity=".14" stroke-width=".9" stroke-dasharray="3.2 4.6"/>
      <circle cx="${f(-orbitRx1 * .84)}" cy="${f(orbitRy1 * .54)}" r="2.2" fill="#ffe4a8" fill-opacity=".75"/>
      <circle cx="${f(orbitRx1 * .62)}" cy="${f(-orbitRy1 * .78)}" r="1.6" fill="#cde3ff" fill-opacity=".68"/>
      <path d="M${f(-orbitRx2 * .52)} ${f(orbitRy2 * .85)} l3 -3 l3 3 l-3 3 Z" fill="var(--sky-ink)" fill-opacity=".38"/>
    </g>`;

    const ringBack = `<g transform="rotate(-18)">
      <ellipse rx="${f(pr * 1.88)}" ry="${f(pr * .42)}" fill="none" stroke="url(#ringGrad)" stroke-width="${f(pr * .11)}" opacity=".52"/>
      <ellipse rx="${f(pr * 2.16)}" ry="${f(pr * .49)}" fill="none" stroke="#ffecc8" stroke-opacity=".24" stroke-width="${f(Math.max(1.2, pr * .045))}"/>
      <path d="M${f(pr * .35)} ${f(-pr * .40)} A ${f(pr * 1.92)} ${f(pr * .43)} 0 0 1 ${f(pr * 1.88)} 0" fill="none" stroke="#0c1026" stroke-opacity=".42" stroke-width="${f(pr * .15)}"/>
    </g>`;
    const ringFront = `<g transform="rotate(-18)">
      <path d="M${f(-pr * 1.88)} 0 A ${f(pr * 1.88)} ${f(pr * .42)} 0 0 0 ${f(pr * 1.88)} 0" fill="none" stroke="url(#ringGrad)" stroke-width="${f(pr * .115)}" stroke-linecap="round"/>
      <path d="M${f(-pr * 2.16)} 0 A ${f(pr * 2.16)} ${f(pr * .49)} 0 0 0 ${f(pr * 2.16)} 0" fill="none" stroke="#fff3d6" stroke-opacity=".34" stroke-width="${f(Math.max(1.1, pr * .04))}" stroke-linecap="round"/>
      <path d="M${f(-pr * 1.52)} ${f(pr * .18)} A ${f(pr * 1.88)} ${f(pr * .42)} 0 0 0 ${f(-pr * .15)} ${f(pr * .41)}" fill="none" stroke="#fff9e8" stroke-opacity=".48" stroke-width="${f(Math.max(1, pr * .032))}" stroke-linecap="round"/>
    </g>`;
    const planet = `<g transform="translate(${f(sx)} ${f(sy)})">
      <circle r="${f(pr * 2.75)}" fill="url(#planetHalo)"/>
      <g class="planet">
        ${ringBack}
        <circle r="${f(pr)}" fill="url(#planetFill)"/>
        <g clip-path="url(#planetClip)">
          <ellipse cx="${f(pr * .06)}" cy="${f(-pr * .34)}" rx="${f(pr * 1.16)}" ry="${f(pr * .18)}" fill="#ffe6b0" opacity=".22" transform="rotate(-16)"/>
          <ellipse cx="${f(-pr * .08)}" cy="${f(pr * .02)}" rx="${f(pr * 1.2)}" ry="${f(pr * .14)}" fill="#f29d63" opacity=".16" transform="rotate(-16)"/>
          <ellipse cx="${f(-pr * .1)}" cy="${f(pr * .28)}" rx="${f(pr * 1.15)}" ry="${f(pr * .24)}" fill="#5a2c54" opacity=".28" transform="rotate(-16)"/>
          <ellipse cx="${f(-pr * .30)}" cy="${f(-pr * .38)}" rx="${f(pr * .46)}" ry="${f(pr * .20)}" fill="#fffaf0" opacity=".26" transform="rotate(-30 ${f(-pr * .30)} ${f(-pr * .38)})" filter="url(#softBlur)"/>
          <circle r="${f(pr)}" fill="url(#planetShade)"/>
          <path d="M${f(-pr * .78)} ${f(-pr * .54)} A${f(pr * .96)} ${f(pr * .96)} 0 0 1 ${f(pr * .32)} ${f(-pr * .90)}" fill="none" stroke="#fff6df" stroke-opacity=".45" stroke-width="${f(Math.max(1.2, pr * .055))}" stroke-linecap="round"/>
        </g>
        ${ringFront}
      </g>
    </g>`;

    // 상단 접어 올린 따뜻한 린넨 로만 쉐이드 + 우측 원목 태슬 당김줄
    const romanShade = (() => {
      const p1 = shadeH * .38;
      const p2 = shadeH * .70;
      const p3 = shadeH;
      const cordX = ww - (compact ? 5.5 : 11);
      const cordLen = clamp(wh * (compact ? .25 : .31), compact ? 28 : 42, compact ? 58 : 96);
      const cordEndY = p3 + cordLen;
      return `<g pointer-events="none">
        <!-- 쉐이드 아래 유리면에 떨어지는 부드러운 그림자 -->
        <rect x="0" y="${f(p3 - 1)}" width="${f(ww)}" height="${f(compact ? 7 : 10)}" fill="#070d1c" opacity=".26"/>
        <!-- 상단 월넛·황동 헤드레일 -->
        <rect x="0" y="0" width="${f(ww)}" height="${f(compact ? 5.5 : 7)}" fill="#4d3423"/>
        <rect x="0" y="${f(compact ? 4.5 : 6)}" width="${f(ww)}" height="1.2" fill="#cfa664" opacity=".55"/>
        <!-- 1단 주름 -->
        <path d="M0 ${f(compact ? 5.5 : 7)} H${f(ww)} V${f(p1)} Q${f(ww * .5)} ${f(p1 + 3.2)} 0 ${f(p1)} Z" fill="url(#romanShadeGrad)"/>
        <path d="M0 ${f(p1)} Q${f(ww * .5)} ${f(p1 + 3.2)} ${f(ww)} ${f(p1)}" fill="none" stroke="#6c5947" stroke-opacity=".28" stroke-width="1.4"/>
        <!-- 2단 주름 -->
        <path d="M0 ${f(p1 - 1)} H${f(ww)} V${f(p2)} Q${f(ww * .5)} ${f(p2 + 3.6)} 0 ${f(p2)} Z" fill="url(#romanShadeGrad)"/>
        <path d="M0 ${f(p1 + 1.5)} H${f(ww)}" fill="none" stroke="#fffdf7" stroke-opacity=".35" stroke-width="1"/>
        <path d="M0 ${f(p2)} Q${f(ww * .5)} ${f(p2 + 3.6)} ${f(ww)} ${f(p2)}" fill="none" stroke="#635140" stroke-opacity=".32" stroke-width="1.5"/>
        <!-- 3단 하단 주름 + 미세 스티치 헴라인 -->
        <path d="M0 ${f(p2 - 1)} H${f(ww)} V${f(p3)} Q${f(ww * .5)} ${f(p3 + 3.2)} 0 ${f(p3)} Z" fill="url(#romanShadeGrad)"/>
        <path d="M0 ${f(p2 + 1.5)} H${f(ww)}" fill="none" stroke="#fffdf7" stroke-opacity=".38" stroke-width="1"/>
        <path d="M0 ${f(p3 - 2.6)} Q${f(ww * .5)} ${f(p3 + .4)} ${f(ww)} ${f(p3 - 2.6)}" fill="none" stroke="#99846d" stroke-opacity=".34" stroke-width=".9" stroke-dasharray="3 2.6"/>
        <path d="M0 ${f(p3)} Q${f(ww * .5)} ${f(p3 + 3.2)} ${f(ww)} ${f(p3)}" fill="none" stroke="#594737" stroke-opacity=".38" stroke-width="1.4"/>
        <!-- 우측 미세 당김줄 & 원목·황동 구슬 태슬 -->
        <path d="M${f(cordX)} ${f(p3 + 1)} V${f(cordEndY)}" stroke="#e9dcc4" stroke-opacity=".75" stroke-width="${compact ? 1.2 : 1.5}" stroke-linecap="round"/>
        <circle cx="${f(cordX)}" cy="${f(cordEndY + 2)}" r="${compact ? 2.2 : 2.8}" fill="url(#brass)" stroke="#684a22" stroke-width=".7"/>
        <path d="M${f(cordX - (compact ? 2.4 : 3.2))} ${f(cordEndY + 4.5)} Q${f(cordX)} ${f(cordEndY + (compact ? 11 : 14))} ${f(cordX + (compact ? 2.4 : 3.2))} ${f(cordEndY + 4.5)} Z" fill="#7c5438" stroke="#3f2718" stroke-width=".7"/>
      </g>`;
    })();

    const glassLine = `<path d="M${f(ww * .11)} 0H${f(ww * .18)}L${f(ww * .06)} ${f(wh)}H0Z" fill="#fff" opacity=".045"/>` +
      `<path d="M${f(ww * .225)} 0H${f(ww * .246)}L${f(ww * .126)} ${f(wh)}H${f(ww * .106)}Z" fill="#fff" opacity=".032"/>` +
      `<rect x="0" y="0" width="${f(ww)}" height="${f(wh)}" fill="none" stroke="#08101c" stroke-opacity=".28" stroke-width="3"/>`;

    // 건축용 황동 에스파뇰레트 창문 손잡이 (알약형 제거 -> 베벨 백플레이트 + L자 황동 레버)
    const latch = `<g transform="translate(${f(ww / 2)} ${f(wh * .54)})" pointer-events="none">
      <rect x="-4.5" y="-17.5" width="10" height="36" rx="2.8" fill="#0d0805" opacity=".24"/>
      <rect x="-5" y="-18" width="10" height="35" rx="2.6" fill="url(#latchGrad)" stroke="#7c5e34" stroke-width=".9"/>
      <rect x="-3.4" y="-16.4" width="6.8" height="31.8" rx="1.6" fill="none" stroke="#fff4d2" stroke-opacity=".42" stroke-width=".7"/>
      <circle cx="0" cy="-12.5" r="1.25" fill="#6b4e27"/>
      <circle cx="0" cy="12" r="1.25" fill="#6b4e27"/>
      <!-- L자 곡선 황동 레버 -->
      <circle cx="0" cy="-2" r="3.6" fill="#9a7540" stroke="#624620" stroke-width=".8"/>
      <path d="M0 -2 C2.8 -2 4.2 0 4 4 L3.4 15.5 C3.3 17.5 1.8 18.8 0 18.8 C-1.8 18.8 -2.8 17.5 -2.6 15.5 L-2.2 3 C-2.1 0 -1.5 -2 0 -2 Z" fill="url(#brass)" stroke="#624620" stroke-width=".8"/>
      <path d="M-.4 1 V14.5" stroke="#fff3ce" stroke-opacity=".68" stroke-width="1" stroke-linecap="round"/>
    </g>`;

    // 책장 옆면 뒤에서 반쯤 삐죽 나와 있는 이스터에그 포스트잇 (방명록 메모지·아지트 종이 톤과 동일)
    const buildOwnerPostit = (box) => {
      const s = box.w / 42;
      const sx = box.side === 'left' ? -s : s;
      return `<g class="owner-postit" role="button" tabindex="0" aria-label="책장 옆에 끼워둔 작은 포스트잇 열어보기" transform="translate(${f(box.x)} ${f(box.y)}) scale(${f(sx)} ${f(s)})">
        <rect x="20" y="-8" width="44" height="58" fill="transparent"/>
        <g class="ep-pivot">
          <g class="ep-flap">
            <!-- 벽면에 떨어지는 부드러운 그림자 -->
            <rect x="2.5" y="3.8" width="42" height="42" rx="2.8" fill="#091016" opacity=".28"/>
            <!-- 따뜻한 크림/파치먼트 네모 포스트잇 본체 (우하단 모서리가 살짝 접힌 정사각형) -->
            <path d="M2.8 0 H39.2 A2.8 2.8 0 0 1 42 2.8 V33.6 L33.6 42 H2.8 A2.8 2.8 0 0 1 0 39.2 V2.8 A2.8 2.8 0 0 1 2.8 0 Z" fill="url(#postitGrad)" stroke="#c7b089" stroke-opacity=".62" stroke-width=".9"/>
            <!-- 책장 안쪽(좌측)으로 들어갈수록 은은하게 짙어지는 깊이 음영 -->
            <path d="M2.8 0 H18 V42 H2.8 A2.8 2.8 0 0 1 0 39.2 V2.8 A2.8 2.8 0 0 1 2.8 0 Z" fill="url(#postitDepth)"/>
            <!-- 상단 종이 결 하이라이트 -->
            <line x1="3" y1="1.2" x2="39" y2="1.2" stroke="#fffdf7" stroke-opacity=".75" stroke-width=".9"/>
            <!-- 방명록 코르크보드 메모지와 맞춘 전체 폭 세피아 필기선 (나올수록 자연스럽게 이어져 보임) -->
            <path d="M8.5 12.5 H34.5 M8.5 19.5 H36 M8.5 26.5 H28.5" fill="none" stroke="#7d6b58" stroke-opacity=".62" stroke-width="2" stroke-linecap="round"/>
            <circle cx="34.5" cy="26.5" r="2.1" fill="#e0a448" opacity=".92"/>
            <!-- 우하단 살짝 접힌 종이 귀퉁이 -->
            <path d="M33.6 42 L33.6 35.6 A2 2 0 0 1 35.6 33.6 L42 33.6 Z" fill="#fffdf6" stroke="#c7b089" stroke-opacity=".62" stroke-width=".8" stroke-linejoin="round"/>
            <path d="M32.4 42 L33.6 34.4 L41.2 33.6 L33.6 42 Z" fill="#7c623d" opacity=".12"/>
          </g>
        </g>
      </g>`;
    };

    const postitBox = !isDecor ? (wide
      ? {
        // 평소엔 22px이 책장 뒤로 깊숙이 들어가고 14px만 은근히 삐죽, 호버 시 책장 밖으로 거의 온전히 스윽 나옴
        x: cabinets[0].x + cabinets[0].w - 22,
        y: Math.max(cabinets[0].y + 48, winTop + Math.min(52, winOuterH * .16)),
        w: 36,
        h: 36,
        side: 'right'
      }
      : {
        // 모바일: 오른쪽 책장 왼쪽 프레임 뒤로 16px 숨고 11px만 왼쪽으로 은근히 삐죽
        x: cabinets[0].x + 16,
        y: winTop + winOuterH + 4,
        w: 27,
        h: 27,
        side: 'left'
      }) : null;

    const curtainMarkup = '';

    const shelfMarkup = cabinets.map(renderCabinet).join('');

    /* ── 빌트인 책상 ── */
    let deskMarkup = '';
    if (wide) {
      const dw = deskRight - deskLeft;
      const apronY = deskTop + deskPlaneH;
      const apronH = sceneH - apronY;
      let grain = '';
      for (let i = 0; i < 7; i++) {
        const gy = apronY + 12 + rand() * Math.max(8, apronH - 24);
        const gx = deskLeft + rand() * dw * .45;
        const len = dw * (.18 + rand() * .34);
        const bend = 3 + rand() * 5;
        grain += `<path d="M${f(gx)} ${f(gy)} q ${f(len * .25)} ${f(-bend)} ${f(len * .5)} 0 t ${f(len * .5)} 0"/>`;
      }
      const drawerW = Math.min(240, centerW * .42);
      const drawerH = Math.min(54, Math.max(30, apronH - 22));
      const drawerX = centerMid - drawerW / 2;
      const drawerY = apronY + 10;

      deskMarkup = `<g class="built-in-desk" pointer-events="none">
        <rect x="${f(deskLeft)}" y="${f(deskTop)}" width="${f(dw)}" height="${f(deskPlaneH)}" rx="3" fill="url(#deskTopGrad)"/>
        <rect x="${f(deskLeft)}" y="${f(deskTop)}" width="${f(dw)}" height="2" fill="#fff4df" opacity=".24"/>
        <rect x="${f(deskLeft)}" y="${f(apronY)}" width="${f(dw)}" height="${f(apronH)}" fill="url(#deskGrad)"/>
        <rect x="${f(deskLeft)}" y="${f(apronY)}" width="${f(dw)}" height="2.5" fill="#140905" opacity=".32"/>
        <g fill="none" stroke="#1e0f09" stroke-opacity=".14" stroke-width="1.1" stroke-linecap="round">${grain}</g>
        <g class="desk-drawer">
          <rect x="${f(drawerX)}" y="${f(drawerY)}" width="${f(drawerW)}" height="${f(drawerH)}" rx="5" fill="url(#drawerGrad)" stroke="#170d08" stroke-opacity=".34"/>
          <rect x="${f(drawerX + 2)}" y="${f(drawerY + 2)}" width="${f(drawerW - 4)}" height="${f(drawerH - 4)}" rx="3.5" fill="none" stroke="#fff3dd" stroke-opacity=".12"/>
          <rect x="${f(centerMid - 18)}" y="${f(drawerY + drawerH / 2 - 2.5)}" width="36" height="5" rx="2.5" fill="url(#brass)"/>
        </g>
      </g>`;
    }

    /* ── 책상 위 스탠드(고정) · 커스텀 책상 슬롯 ── */
    let lampMarkup = '', mugMarkup = '', glowMarkup = '', deskItemMarkup = '';
    let mobShelfPagerMarkup = '';
    let deskClipDefs = '';
    let deskDecorOverlayMarkup = '';

    const renderDeskSlotItem = (deskBay, slotKey, cfg, phoneScale, plateY, plateH) => {
      if (!cfg) return '';
      const item = makeSlotItem(slotKey, cfg, 90);
      if (item.objectType === 'phone') {
        if (!motionIds.phone) motionIds.phone = item.id;
        if (!isDecor && item.note && !item.href) noteItemsById.set(item.id, item);
        return buildDeskPhoneAnchor(item, deskBay.cx, deskBay.surfaceY - 4, phoneScale, plateY, plateH, isDecor);
      }
      if (item.interactive && item.href) pageItems.push(item);
      return renderShelfEntry(deskBay, deskBay, item);
    };

    if (wide) {
      const deskSurfaceY = deskTop + deskPlaneH * .64;
      const maxLampH = Math.min(250, (deskTop - winTop) * .68);
      const lampScale = clamp(Math.min(centerW / 760, maxLampH / 270), .56, .88);
      const lampX = centerL + clamp(centerW * .115, 48, 88);
      const lampApronLocalY = (deskTop + deskPlaneH - deskSurfaceY) / lampScale;
      deskClipDefs += `<clipPath id="lampBeamClip"><rect x="-360" y="-420" width="960" height="${f(420 + lampApronLocalY)}"/></clipPath>`;

      glowMarkup = `<g clip-path="url(#lampAboveApronGlobal)" pointer-events="none">
        <ellipse class="glow" cx="${f(lampX + 98 * lampScale)}" cy="${f(deskSurfaceY + 4)}" rx="${f(Math.min(195, centerW * .26) * lampScale)}" ry="${f(15 * lampScale)}" fill="#ffdc98" opacity=".24" filter="url(#poolBlur)"/>
        <ellipse class="glow" cx="${f(lampX + 108 * lampScale)}" cy="${f(deskSurfaceY - 58 * lampScale)}" rx="${f(165 * lampScale)}" ry="${f(92 * lampScale)}" fill="url(#lampBounce)"/>
      </g>`;

      const deskZoneL = lampX + clamp(52 * lampScale, 36, 56);
      const deskZoneR = centerR - 6;
      const deskZoneW = Math.max(240, deskZoneR - deskZoneL);
      const dSlotW = deskZoneW / 3;
      const dBayH = clamp((deskTop - (boardBox ? boardBox.y + boardBox.h : winTop + winOuterH)) + 78, 108, 144);
      const apronY = deskTop + deskPlaneH;
      const availApron = Math.max(20, (isDecor ? sceneH : sceneH - 68) - apronY);
      const plateH = clamp(availApron - 6, 17, 20);
      const plateY = apronY + Math.max(2, (availApron - plateH) * .35);
      const phoneScale = clamp(dSlotW / 238, .48, .68);

      DESK_SLOT_KEYS.forEach((dk, idx) => {
        const dx = deskZoneL + idx * dSlotW;
        const deskBay = {
          id: dk,
          x: dx,
          y: deskSurfaceY - dBayH,
          w: dSlotW,
          h: dBayH,
          cx: dx + dSlotW / 2,
          surfaceY: deskSurfaceY,
          plankY: plateY - 2,
          plankH: plateH + 4
        };
        deskClipDefs += `<clipPath id="clip-${dk}"><rect x="${f(deskBay.x - 16)}" y="${f(deskBay.y - 46)}" width="${f(deskBay.w + 32)}" height="${f(deskBay.h + 74)}"/></clipPath>`;
        const cfg = activeSlots[dk];
        if (cfg) {
          deskItemMarkup += renderDeskSlotItem(deskBay, dk, cfg, phoneScale, plateY, plateH);
        }
        if (isDecor) {
          const dropBay = {
            ...deskBay,
            y: deskSurfaceY - Math.min(dBayH, 86),
            h: Math.min(dBayH, 86),
            plankH: Math.max(22, deskPlaneH * .7)
          };
          deskDecorOverlayMarkup += buildDecorSlotOverlay(dk, dropBay, Boolean(cfg));
        }
      });

      lampMarkup = `<g class="lamp" role="button" tabindex="0" aria-label="스탠드 켜고 끄기" aria-pressed="false" transform="translate(${f(lampX)} ${f(deskSurfaceY)}) scale(${f(lampScale)})">
        <rect x="-66" y="-26" width="136" height="36" rx="16" fill="transparent"/>
        <circle cx="44" cy="-232" r="72" fill="transparent"/>
        <ellipse class="object-shadow" cy="3" rx="68" ry="6.5" filter="url(#softBlur)"/>
        <path d="M-54 1Q-54-10-40-10H34Q50-10 53 1Z" fill="url(#lampGreen)"/>
        <ellipse cy="-9.5" rx="26" ry="3" fill="#fff" opacity=".13"/>
        <path d="M6-12L-18-126" fill="none" stroke="url(#brass)" stroke-width="7.2" stroke-linecap="round"/>
        <path d="M-18-126L46-236" fill="none" stroke="url(#brass)" stroke-width="6" stroke-linecap="round"/>
        <circle cx="6" cy="-12" r="7.8" fill="#b88d51"/>
        <circle cx="-18" cy="-126" r="7.8" fill="#c49b5c" stroke="#7e5b34" stroke-width="1.6"/>
        <g clip-path="url(#lampBeamClip)" pointer-events="none">
          <g transform="translate(46 -236) rotate(-36)">
            <path class="glow beam" d="M-48 43H48L174 395H-160Z" fill="url(#beam)" filter="url(#beamBlur)"/>
          </g>
        </g>
        <g transform="translate(46 -236) rotate(-36)">
          <ellipse class="glow" cy="68" rx="52" ry="30" fill="url(#lampHalo)" filter="url(#softBlur)"/>
          <ellipse class="bulb-glow" cy="45" rx="44" ry="14" fill="url(#lampHalo)" filter="url(#softBlur)"/>
          <path d="M-36-9Q0-25 36-9L56 42H-56Z" fill="url(#shadeGreen)"/>
          <path d="M-29-8Q0-20 29-8" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="1.5"/>
          <ellipse cy="42" rx="56" ry="8.5" fill="#203a33"/>
          <ellipse class="bulb" cy="42" rx="48" ry="6" fill="#f5e4b9"/>
          <rect x="-4" y="-25" width="8" height="11" rx="3" fill="#c9a369"/>
          <circle cy="-28" r="4" fill="#d8b77e"/>
        </g>
        <rect class="ring" x="-96" y="-304" width="236" height="314" rx="18"/>
      </g>`;

      mugMarkup = '';
    } else {
      // 모바일 코너 작업실: 좌측 스탠드(고정) + 중앙-우측 커스텀 책상 슬롯 (기본 desk-1) + 오른쪽엔 3단 책장이 책상 위에 직립
      const dw = deskRight - deskLeft;
      const apronY = deskTop + deskPlaneH;
      const apronH = deskH - deskPlaneH;
      const deskSurfaceY = deskTop + deskPlaneH * .54;
      const phoneX = mobLeftL + mobLeftW * .69;
      const drawerW = clamp(mobLeftW * .70, 128, 178);
      const drawerH = Math.max(24, apronH - 10);
      const drawerX = phoneX - drawerW / 2;
      const drawerY = apronY + (apronH - drawerH) / 2;
      const rxCorner = deskLeft === 0 ? 0 : 4;

      deskMarkup = `<g class="built-in-desk mobile-desk" pointer-events="none">
        <rect x="${f(deskLeft)}" y="${f(deskTop)}" width="${f(dw)}" height="${f(deskPlaneH)}" rx="${rxCorner}" fill="url(#deskTopGrad)"/>
        <rect x="${f(deskLeft)}" y="${f(deskTop)}" width="${f(dw)}" height="1.8" fill="#fff4df" opacity=".24"/>
        <rect x="${f(deskLeft)}" y="${f(apronY)}" width="${f(dw)}" height="${f(apronH)}" rx="${rxCorner}" fill="url(#deskGrad)"/>
        <rect x="${f(deskLeft)}" y="${f(apronY)}" width="${f(dw)}" height="2" fill="#140905" opacity=".34"/>
        <rect x="${f(deskLeft)}" y="${f(deskTop + deskH - 1.5)}" width="${f(dw)}" height="1.5" fill="#0d0604" opacity=".42"/>
      </g>`;

      const lampScale = clamp(mobLeftW / 400, .46, .62);
      const lampX = mobLeftL + clamp(mobLeftW * .19, 32, 58);
      const lampApronLocalY = (deskTop + deskPlaneH - deskSurfaceY) / lampScale;
      deskClipDefs += `<clipPath id="lampBeamClip"><rect x="-360" y="-420" width="960" height="${f(420 + lampApronLocalY)}"/></clipPath>`;

      glowMarkup = `<g clip-path="url(#lampAboveApronGlobal)" pointer-events="none">
        <ellipse class="glow" cx="${f(lampX + 86 * lampScale)}" cy="${f(deskSurfaceY + 3)}" rx="${f(Math.min(145, mobLeftW * .56) * lampScale)}" ry="${f(13 * lampScale)}" fill="#ffdc98" opacity=".24" filter="url(#poolBlur)"/>
        <ellipse class="glow" cx="${f(lampX + 92 * lampScale)}" cy="${f(deskSurfaceY - 48 * lampScale)}" rx="${f(132 * lampScale)}" ry="${f(76 * lampScale)}" fill="url(#lampBounce)"/>
      </g>`;

      lampMarkup = `<g class="lamp" role="button" tabindex="0" aria-label="스탠드 켜고 끄기" aria-pressed="false" transform="translate(${f(lampX)} ${f(deskSurfaceY)}) scale(${f(lampScale)})">
        <rect x="-66" y="-26" width="136" height="36" rx="16" fill="transparent"/>
        <circle cx="44" cy="-232" r="72" fill="transparent"/>
        <ellipse class="object-shadow" cy="3" rx="68" ry="6.5" filter="url(#softBlur)"/>
        <path d="M-54 1Q-54-10-40-10H34Q50-10 53 1Z" fill="url(#lampGreen)"/>
        <ellipse cy="-9.5" rx="26" ry="3" fill="#fff" opacity=".13"/>
        <path d="M6-12L-18-126" fill="none" stroke="url(#brass)" stroke-width="7.2" stroke-linecap="round"/>
        <path d="M-18-126L46-236" fill="none" stroke="url(#brass)" stroke-width="6" stroke-linecap="round"/>
        <circle cx="6" cy="-12" r="7.8" fill="#b88d51"/>
        <circle cx="-18" cy="-126" r="7.8" fill="#c49b5c" stroke="#7e5b34" stroke-width="1.6"/>
        <g clip-path="url(#lampBeamClip)" pointer-events="none">
          <g transform="translate(46 -236) rotate(-36)">
            <path class="glow beam" d="M-48 43H48L174 395H-160Z" fill="url(#beam)" filter="url(#beamBlur)"/>
          </g>
        </g>
        <g transform="translate(46 -236) rotate(-36)">
          <ellipse class="glow" cy="68" rx="52" ry="30" fill="url(#lampHalo)" filter="url(#softBlur)"/>
          <ellipse class="bulb-glow" cy="45" rx="44" ry="14" fill="url(#lampHalo)" filter="url(#softBlur)"/>
          <path d="M-36-9Q0-25 36-9L56 42H-56Z" fill="url(#shadeGreen)"/>
          <path d="M-29-8Q0-20 29-8" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="1.5"/>
          <ellipse cy="42" rx="56" ry="8.5" fill="#203a33"/>
          <ellipse class="bulb" cy="42" rx="48" ry="6" fill="#f5e4b9"/>
          <rect x="-4" y="-25" width="8" height="11" rx="3" fill="#c9a369"/>
          <circle cy="-28" r="4" fill="#d8b77e"/>
        </g>
        <rect class="ring" x="-96" y="-304" width="236" height="314" rx="18"/>
      </g>`;

      mugMarkup = '';

      // 모바일 책상 표시 슬롯: 모바일 레이아웃이면 전용 m-desk, 좁은 화면 PC 편집 중이면 선택한 PC 책상 슬롯
      const mobDeskKey = isMobileLayout
        ? MOBILE_DESK_KEY
        : ((isDecor && DESK_SLOT_KEYS.includes(decoratorState.selectedKey))
          ? decoratorState.selectedKey
          : (activeSlots['desk-1'] ? 'desk-1' : (activeSlots['desk-0'] ? 'desk-0' : (activeSlots['desk-2'] ? 'desk-2' : 'desk-1'))));

      const mobDeskW = clamp(mobLeftW * .60, 102, 146);
      const mobDeskH = clamp(mobDeskW * .80, 78, 108);
      const plateH = clamp(drawerH - 9, 19, 22);
      const plateY = drawerY + (drawerH - plateH) / 2;
      const phoneScale = clamp(mobLeftW / 340, .50, .66);
      const mobDeskBay = {
        id: 'desk-mob',
        x: phoneX - mobDeskW / 2,
        y: deskSurfaceY - mobDeskH,
        w: mobDeskW,
        h: mobDeskH,
        cx: phoneX,
        surfaceY: deskSurfaceY + 2,
        plankY: plateY - 2,
        plankH: plateH + 4
      };
      deskClipDefs += `<clipPath id="clip-desk-mob"><rect x="${f(mobDeskBay.x - 16)}" y="${f(mobDeskBay.y - 38)}" width="${f(mobDeskBay.w + 32)}" height="${f(mobDeskBay.h + 64)}"/></clipPath>`;

      const mobDeskCfg = activeSlots[mobDeskKey];
      if (mobDeskCfg) {
        deskItemMarkup = renderDeskSlotItem(mobDeskBay, mobDeskKey, mobDeskCfg, phoneScale, plateY, plateH);
      }
      if (isDecor) {
        const dropBay = {
          ...mobDeskBay,
          y: deskSurfaceY - Math.min(mobDeskH, 62),
          h: Math.min(mobDeskH, 62),
          plankH: Math.max(22, deskPlaneH * .72)
        };
        deskDecorOverlayMarkup += buildDecorSlotOverlay(mobDeskKey, dropBay, Boolean(mobDeskCfg));
      } else if (isMobileLayout && mobilePageCount > 1) {
        mobShelfPagerMarkup = buildMobileShelfPager(
          mobShelfX + mobShelfW / 2,
          drawerY + drawerH / 2,
          mobShelfW,
          drawerH,
          mobilePage,
          mobilePageCount
        );
      }
    }

    /* ── 최종 SVG 조립 ── */
    svg.setAttribute('viewBox', `0 0 ${f(vw)} ${f(sceneH)}`);
    svg.style.height = `${sceneH}px`;
    svg.innerHTML = `<defs>
      <linearGradient id="sky" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sky1)"/><stop offset="1" style="stop-color:var(--sky2)"/></linearGradient>
      <linearGradient id="wallGrad" x2="0" y2="1"><stop offset="0" style="stop-color:var(--wall1)"/><stop offset="1" style="stop-color:var(--wall2)"/></linearGradient>
      <radialGradient id="wallGlow" cx="50%" cy="36%" r="64%"><stop offset="0" stop-color="#fff8e8" stop-opacity=".16"/><stop offset=".55" stop-color="#fff8e8" stop-opacity=".035"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <linearGradient id="deskTopGrad" x2="0" y2="1"><stop offset="0" style="stop-color:var(--desk1)"/><stop offset="1" style="stop-color:var(--desk2)"/></linearGradient>
      <linearGradient id="deskGrad" x2="0" y2="1"><stop offset="0" style="stop-color:var(--desk2)"/><stop offset="1" stop-color="#2c1d15"/></linearGradient>
      <linearGradient id="drawerGrad" x2="0" y2="1"><stop offset="0" stop-color="#7c5940"/><stop offset=".55" stop-color="#654632"/><stop offset="1" stop-color="#4e3526"/></linearGradient>
      <linearGradient id="frameGrad" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset=".5" stop-color="#f2eadb"/><stop offset="1" stop-color="#d7cbb8"/></linearGradient>
      <linearGradient id="sillGrad" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#d6cab6"/></linearGradient>
      <linearGradient id="curtainGrad" x1="0" x2="1"><stop offset="0" stop-color="#e5dccb"/><stop offset=".48" stop-color="#fbf5e8"/><stop offset="1" stop-color="#d5cab7"/></linearGradient>
      <linearGradient id="romanShadeGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#faf3e6"/><stop offset=".55" stop-color="#ede2cf"/><stop offset="1" stop-color="#d7c8b0"/></linearGradient>
      <linearGradient id="rocketHull" x1="0" x2="1"><stop offset="0" stop-color="#fffdf8"/><stop offset=".38" stop-color="#f3eadb"/><stop offset=".75" stop-color="#cfc5b6"/><stop offset="1" stop-color="#8f8982"/></linearGradient>
      <linearGradient id="rocketNose" x1="0" x2="1"><stop offset="0" stop-color="#f07855"/><stop offset=".52" stop-color="#cf4e34"/><stop offset="1" stop-color="#8c2e1f"/></linearGradient>
      <linearGradient id="milkyWay" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#7c9bff" stop-opacity="0"/><stop offset=".35" stop-color="#9cb5ff" stop-opacity=".14"/><stop offset=".55" stop-color="#f5d4b0" stop-opacity=".12"/><stop offset=".85" stop-color="#997cff" stop-opacity=".08"/><stop offset="1" stop-color="#7c9bff" stop-opacity="0"/></linearGradient>
      <linearGradient id="rodGrad" x2="0" y2="1"><stop offset="0" stop-color="#b58d5c"/><stop offset="1" stop-color="#684b31"/></linearGradient>
      <linearGradient id="latchGrad" x1="0" x2="1"><stop offset="0" stop-color="#d2b27c"/><stop offset=".5" stop-color="#f3dbae"/><stop offset="1" stop-color="#a78555"/></linearGradient>
      <linearGradient id="postitGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbf3e1"/><stop offset=".55" stop-color="#f3e5c8"/><stop offset="1" stop-color="#e7d4b0"/></linearGradient>
      <linearGradient id="postitDepth" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5c4327" stop-opacity=".22"/><stop offset=".55" stop-color="#5c4327" stop-opacity=".08"/><stop offset="1" stop-color="#5c4327" stop-opacity="0"/></linearGradient>
      <linearGradient id="shelfFrame" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#866246"/><stop offset=".52" stop-color="#634632"/><stop offset="1" stop-color="#473022"/></linearGradient>
      <linearGradient id="smokedGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#171d24"/><stop offset=".42" stop-color="#0f141a"/><stop offset="1" stop-color="#090c11"/></linearGradient>
      <radialGradient id="ledHalo"><stop offset="0" stop-color="#f7fbff" stop-opacity=".18"/><stop offset=".6" stop-color="#e8f2ff" stop-opacity=".05"/><stop offset="1" stop-color="#e8f2ff" stop-opacity="0"/></radialGradient>
      <linearGradient id="corkGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ba8b5e"/><stop offset=".55" stop-color="#9e6f46"/><stop offset="1" stop-color="#875c37"/></linearGradient>
      <linearGradient id="shelfBack" x2="0" y2="1"><stop offset="0" stop-color="#261c17"/><stop offset=".55" stop-color="#31241d"/><stop offset="1" stop-color="#3b2b22"/></linearGradient>
      <linearGradient id="shelfLip" x2="0" y2="1"><stop offset="0" stop-color="#75563f"/><stop offset=".45" stop-color="#5f4432"/><stop offset="1" stop-color="#3b281e"/></linearGradient>
      <radialGradient id="shelfSpot" cx="50%" cy="18%" r="72%"><stop offset="0" stop-color="#ffe7b3" stop-opacity=".20"/><stop offset=".55" stop-color="#d49e6a" stop-opacity=".06"/><stop offset="1" stop-color="#8b5b3b" stop-opacity="0"/></radialGradient>
      <radialGradient id="planetFill" cx="32%" cy="25%" r="82%"><stop offset="0" stop-color="#ffe3a8"/><stop offset=".27" stop-color="#f5a25c"/><stop offset=".58" stop-color="#d96750"/><stop offset=".82" stop-color="#893b65"/><stop offset="1" stop-color="#302143"/></radialGradient>
      <radialGradient id="planetShade" cx="72%" cy="76%" r="72%"><stop offset=".34" stop-color="#080b22" stop-opacity="0"/><stop offset="1" stop-color="#080b22" stop-opacity=".72"/></radialGradient>
      <radialGradient id="planetHalo"><stop offset="0" stop-color="#ffc276" stop-opacity=".27"/><stop offset=".48" stop-color="#a983ff" stop-opacity=".1"/><stop offset="1" stop-color="#7589ff" stop-opacity="0"/></radialGradient>
      <radialGradient id="nebulaA"><stop offset="0" stop-color="#7a83ff" stop-opacity=".26"/><stop offset=".55" stop-color="#565aaf" stop-opacity=".08"/><stop offset="1" stop-color="#0c1230" stop-opacity="0"/></radialGradient>
      <radialGradient id="nebulaB"><stop offset="0" stop-color="#e08d87" stop-opacity=".16"/><stop offset="1" stop-color="#8c599a" stop-opacity="0"/></radialGradient>
      <linearGradient id="ringGrad" x1="0" x2="1"><stop offset="0" stop-color="#ffe9c2" stop-opacity=".12"/><stop offset=".3" stop-color="#ffe8be"/><stop offset=".72" stop-color="#ffd298"/><stop offset="1" stop-color="#e7a26b" stop-opacity=".22"/></linearGradient>
      <clipPath id="planetClip"><circle r="${f(pr)}"/></clipPath>
      <clipPath id="pane"><rect width="${f(ww)}" height="${f(wh)}" rx="2"/></clipPath>
      <clipPath id="deskPhoneScreenClip"><rect x="-58" y="-22" width="116" height="56" rx="9"/></clipPath>
      <clipPath id="shelfPhoneScreenClip"><rect x="-41" y="-179" width="82" height="172" rx="11"/></clipPath>
      ${clockBox ? `<clipPath id="clockGlassClip"><rect x="${f(clockBox.x + (compact ? 4.5 : 6))}" y="${f(clockBox.y + (compact ? 4.5 : 6))}" width="${f(Math.max(36, clockBox.w - (compact ? 9 : 12)))}" height="${f(Math.max(15, clockBox.h - (compact ? 9 : 12)))}" rx="${compact ? 2.5 : 3.5}"/></clipPath>` : ''}
      ${boardBox ? `<clipPath id="corkClip"><rect x="${f(boardBox.x + (compact ? 7 : 9))}" y="${f(boardBox.y + (compact ? 7 : 9))}" width="${f(Math.max(40, boardBox.w - (compact ? 14 : 18)))}" height="${f(Math.max(48, boardBox.h - (compact ? 30 : 36)))}" rx="2.5"/></clipPath>` : ''}
      ${clipDefs}
      ${deskClipDefs}
      <clipPath id="lampAboveApronGlobal"><rect x="0" y="0" width="${f(vw)}" height="${f(deskTop + deskPlaneH)}"/></clipPath>
      <linearGradient id="trailGrad" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#bcd4ff" stop-opacity=".08"/><stop offset=".48" stop-color="#fff3d9" stop-opacity=".64"/><stop offset="1" stop-color="#fff8e7" stop-opacity=".26"/></linearGradient>
      <linearGradient id="beam" x1="0" y1="0" x2=".32" y2="1"><stop offset="0" stop-color="#ffe8ad" stop-opacity=".28"/><stop offset=".42" stop-color="#ffe3a0" stop-opacity=".12"/><stop offset=".74" stop-color="#ffe3a0" stop-opacity=".03"/><stop offset="1" stop-color="#ffe3a0" stop-opacity="0"/></linearGradient>
      <radialGradient id="lampHalo" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffe3a0" stop-opacity=".36"/><stop offset=".45" stop-color="#ffd98e" stop-opacity=".11"/><stop offset=".78" stop-color="#ffd98e" stop-opacity=".02"/><stop offset="1" stop-color="#ffd98e" stop-opacity="0"/></radialGradient>
      <radialGradient id="lampBounce" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffe29c" stop-opacity=".15"/><stop offset=".42" stop-color="#ffd889" stop-opacity=".065"/><stop offset=".75" stop-color="#ffd889" stop-opacity=".015"/><stop offset="1" stop-color="#ffd889" stop-opacity="0"/></radialGradient>
      <linearGradient id="lampGreen" x1="0" x2="1"><stop offset="0" stop-color="#31584c"/><stop offset=".48" stop-color="#23463d"/><stop offset="1" stop-color="#152e2b"/></linearGradient>
      <linearGradient id="shadeGreen" x1="0" x2="1"><stop offset="0" stop-color="#365f52"/><stop offset=".45" stop-color="#2a4f44"/><stop offset="1" stop-color="#17332f"/></linearGradient>
      <linearGradient id="brass" x1="0" x2="1"><stop offset="0" stop-color="#e5c387"/><stop offset=".46" stop-color="#bd9257"/><stop offset="1" stop-color="#7c5a34"/></linearGradient>
      <linearGradient id="bookCover" x1="0" x2="1"><stop offset="0" stop-color="#b84a35"/><stop offset=".5" stop-color="#d05b40"/><stop offset="1" stop-color="#a63d30"/></linearGradient>
      <linearGradient id="pageLeft" x1="0" x2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset=".68" stop-color="#f5ead8"/><stop offset="1" stop-color="#d5c2a5"/></linearGradient>
      <linearGradient id="pageRight" x1="1" x2="0"><stop offset="0" stop-color="#fffaf0"/><stop offset=".7" stop-color="#f3e7d2"/><stop offset="1" stop-color="#d5c1a3"/></linearGradient>
      <linearGradient id="stackBlue" x1="0" x2="1"><stop offset="0" stop-color="#315e7a"/><stop offset="1" stop-color="#1c4059"/></linearGradient>
      <linearGradient id="stackGold" x1="0" x2="1"><stop offset="0" stop-color="#e8ba62"/><stop offset="1" stop-color="#c68d3c"/></linearGradient>
      <radialGradient id="clockOuter" cx="34%" cy="24%" r="85%"><stop offset="0" stop-color="#46627e"/><stop offset=".45" stop-color="#253750"/><stop offset="1" stop-color="#0e1c33"/></radialGradient>
      <linearGradient id="clockRim" x1="0" x2="1"><stop offset="0" stop-color="#e4c280"/><stop offset=".45" stop-color="#b68d52"/><stop offset="1" stop-color="#765b36"/></linearGradient>
      <radialGradient id="clockFace" cx="35%" cy="25%" r="90%"><stop offset="0" stop-color="#fffdf5"/><stop offset=".65" stop-color="#f6efe0"/><stop offset="1" stop-color="#d7cebd"/></radialGradient>
      <radialGradient id="clockCenter" cx="34%" cy="26%" r="85%"><stop offset="0" stop-color="#2e405c"/><stop offset="1" stop-color="#131f35"/></radialGradient>
      <linearGradient id="clockBase" x1="0" x2="1"><stop offset="0" stop-color="#31465f"/><stop offset=".45" stop-color="#1c2c44"/><stop offset="1" stop-color="#0c182b"/></linearGradient>
      <linearGradient id="mugGrad" x1="0" x2="1"><stop offset="0" stop-color="#fffdf6"/><stop offset=".58" stop-color="#f1ebdf"/><stop offset="1" stop-color="#cfc6b5"/></linearGradient>
      <linearGradient id="phoneBody" x1="0" x2="1"><stop offset="0" stop-color="#3b465c"/><stop offset=".45" stop-color="#1d2538"/><stop offset="1" stop-color="#0d1322"/></linearGradient>
      <linearGradient id="phoneScreen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffc45c"/><stop offset=".34" stop-color="#ef6657"/><stop offset=".67" stop-color="#c3419b"/><stop offset="1" stop-color="#5c49d8"/></linearGradient>
      <linearGradient id="phoneScreenShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#17112e" stop-opacity=".04"/><stop offset=".55" stop-color="#17112e" stop-opacity=".14"/><stop offset="1" stop-color="#17112e" stop-opacity=".68"/></linearGradient>
      <radialGradient id="phoneHalo"><stop offset="0" stop-color="#f57578" stop-opacity=".36"/><stop offset=".55" stop-color="#b455c8" stop-opacity=".12"/><stop offset="1" stop-color="#755adf" stop-opacity="0"/></radialGradient>
      <radialGradient id="camFlashGlow"><stop offset="0" stop-color="#fffef6" stop-opacity=".95"/><stop offset=".32" stop-color="#ffefc4" stop-opacity=".55"/><stop offset=".68" stop-color="#ffd996" stop-opacity=".16"/><stop offset="1" stop-color="#ffd996" stop-opacity="0"/></radialGradient>
      <radialGradient id="vignette" cx="50%" cy="46%" r="76%"><stop offset=".58" stop-color="#02060b" stop-opacity="0"/><stop offset="1" stop-color="#02060b" stop-opacity=".24"/></radialGradient>
      <filter id="softBlur" x="-60%" y="-120%" width="220%" height="340%"><feGaussianBlur stdDeviation="5"/></filter>
      <filter id="ledBlur" x="-30%" y="-40%" width="160%" height="180%"><feGaussianBlur stdDeviation="2.4"/></filter>
      <filter id="poolBlur" x="-60%" y="-450%" width="220%" height="1000%"><feGaussianBlur stdDeviation="15"/></filter>
      <filter id="beamBlur" x="-60%" y="-40%" width="220%" height="180%"><feGaussianBlur stdDeviation="11"/></filter>
    </defs>

    <rect width="${f(vw)}" height="${f(sceneH)}" fill="url(#wallGrad)"/>
    <rect width="${f(vw)}" height="${f(sceneH)}" fill="url(#wallGlow)"/>

    ${postitBox ? buildOwnerPostit(postitBox) : ''}
    ${shelfMarkup}
    ${decorMarkup}
    ${deskMarkup}

    <a class="sky" data-site="${esc(windowItem ? windowItem.id : 'orbital')}" href="${esc(sanitizeHref(windowItem && windowItem.href) || '#')}"${windowItem && windowItem.target ? ` target="${esc(windowItem.target)}"` : ''}${windowItem && windowItem.rel ? ` rel="${esc(windowItem.rel)}"` : ''} aria-label="${esc(windowItem ? windowItem.ariaLabel : 'ORBITAL')}">
      <g transform="translate(${f(wx)} ${f(wy)})">
        <!-- 벽면 그림자 & 입체 건축 창틀(외부 몰딩 + 코너 마이터 + 내부 깊이 음영) -->
        <rect x="${f(-winFrame + 4)}" y="${f(-winFrame + 8)}" width="${f(ww + winFrame * 2)}" height="${f(wh + winFrame * 2 + 4)}" rx="6" fill="#070e16" opacity=".28" filter="url(#softBlur)"/>
        <rect x="${-winFrame}" y="${-winFrame}" width="${f(ww + winFrame * 2)}" height="${f(wh + winFrame * 2)}" rx="4.5" fill="url(#frameGrad)" stroke="#b6a791" stroke-opacity=".55" stroke-width="1"/>
        <rect x="${f(-winFrame + 1.4)}" y="${f(-winFrame + 1.4)}" width="${f(ww + winFrame * 2 - 2.8)}" height="${f(wh + winFrame * 2 - 2.8)}" rx="3.2" fill="none" stroke="#fffdf7" stroke-opacity=".62" stroke-width="1.2"/>
        <!-- 창틀 4모서리 마이터 이음선 -->
        <g stroke="#b8a892" stroke-opacity=".42" stroke-width="1">
          <path d="M${-winFrame} ${-winFrame} L0 0 M${f(ww + winFrame)} ${-winFrame} L${f(ww)} 0 M${-winFrame} ${f(wh + winFrame)} L0 ${f(wh)} M${f(ww + winFrame)} ${f(wh + winFrame)} L${f(ww)} ${f(wh)}"/>
        </g>
        <!-- 안쪽 창틀 리세스(창이 벽 안쪽으로 들어간 깊이감) -->
        <rect x="-2.5" y="-2.5" width="${f(ww + 5)}" height="${f(wh + 5)}" rx="2.5" fill="#9c8e7a"/>
        <g clip-path="url(#pane)">
          <rect width="${f(ww)}" height="${f(wh)}" fill="url(#sky)"/>
          <g class="nebula">
            <path d="M${f(-ww * .1)} ${f(wh * .92)} L${f(ww * .95)} ${f(-wh * .08)} L${f(ww * 1.18)} ${f(wh * .18)} L${f(ww * .16)} ${f(wh * 1.12)} Z" fill="url(#milkyWay)"/>
            <circle cx="${f(ww * .26)}" cy="${f(wh * .42)}" r="${f(ww * .44)}" fill="url(#nebulaA)"/>
            <circle cx="${f(ww * .82)}" cy="${f(wh * .72)}" r="${f(ww * .30)}" fill="url(#nebulaB)"/>
          </g>
          ${orbitalGuides}
          <g class="stars" style="opacity:var(--star)">${stars.join('')}${extraStars}</g>
          ${planet}
          <g class="lift">
            <path class="trail" fill="url(#trailGrad)" opacity=".72"/>
            <!-- 세련된 레트로-아키텍처 우주선 (패널 라인·황동 창틀·리브 벨 노즐) -->
            <g class="rocket">
              <g class="thrust">
                <path class="flame-outer" d="M-8.5 29 C-11 45 -6 57 0 70 C6 57 11 45 8.5 29 Z" fill="#f58a3d" opacity=".82"/>
                <path class="flame" d="M-5 29 C-5.5 42 -2.5 51 0 58 C2.5 51 5.5 42 5 29 Z" fill="#fff2b5"/>
                <path d="M-2.2 29 C-2 37 -1 42 0 46 C1 42 2 37 2.2 29 Z" fill="#ffffff" opacity=".9"/>
              </g>
              <!-- 좌/우 스웹트 에어로 날개 (금속 리딩엣지 + 입체 명암) -->
              <path d="M-12.5 2 C-22 10 -29 22 -30 33 L-18 25 C-14.5 22 -12 18 -10.5 14 Z" fill="#8c3024" stroke="#5c1e16" stroke-width=".8"/>
              <path d="M-12.5 3 C-21 11 -27 21 -28.5 30" fill="none" stroke="#e89a7e" stroke-opacity=".42" stroke-width="1.2" stroke-linecap="round"/>
              <path d="M12.5 2 C22 10 29 22 30 33 L18 25 C14.5 22 12 18 10.5 14 Z" fill="#cf5236" stroke="#7d2b1d" stroke-width=".8"/>
              <path d="M12.5 3 C21 11 27 21 28.5 30" fill="none" stroke="#ffd2b8" stroke-opacity=".55" stroke-width="1.2" stroke-linecap="round"/>
              <!-- 슬림 테이퍼드 메탈 동체 -->
              <path d="M0 -68 C15 -48 18.5 -10 12.5 23 L-12.5 23 C-18.5 -10 -15 -48 0 -68 Z" fill="url(#rocketHull)" stroke="#6c655c" stroke-opacity=".55" stroke-width=".9"/>
              <!-- 버밀리온 노즈콘 + 금속 광택 -->
              <path d="M0 -68 C8.5 -56 12.8 -44 14.8 -33 Q0 -38.5 -14.8 -33 C-12.8 -44 -8.5 -56 0 -68 Z" fill="url(#rocketNose)"/>
              <path d="M-3 -62 C-7.5 -53 -10.5 -44 -11.8 -35.5" fill="none" stroke="#ffd8c4" stroke-opacity=".58" stroke-width="1.6" stroke-linecap="round"/>
              <!-- 동체 좌측 스페큘러 광택 & 리벳 패널 밴드 -->
              <path d="M-10.5 -28 C-12.5 -10 -12 6 -9.5 20" fill="none" stroke="#ffffff" stroke-opacity=".65" stroke-width="2" stroke-linecap="round"/>
              <path d="M-14.5 -32.8 Q0 -38 14.5 -32.8" fill="none" stroke="#5b3d30" stroke-opacity=".42" stroke-width="1.1"/>
              <path d="M-15.4 5 Q0 1.2 15.4 5" fill="none" stroke="#7c756b" stroke-opacity=".42" stroke-width="1"/>
              <path d="M-14.2 12.5 Q0 9.4 14.2 12.5" fill="none" stroke="#c95438" stroke-opacity=".72" stroke-width="2.2"/>
              <!-- 하단 티타늄 스커트 & 벨 엔진 노즐 -->
              <path d="M-12.8 20 Q0 16.5 12.8 20 L10.2 28.5 Q0 31.5 -10.2 28.5 Z" fill="#233749" stroke="#13212e" stroke-width=".8"/>
              <path d="M-7.5 28 L-9.5 33.5 Q0 35.8 9.5 33.5 L7.5 28 Z" fill="#182735" stroke="#4d6275" stroke-width=".7"/>
              <path d="M-6 31.5 Q0 33 6 31.5" fill="none" stroke="#ffb86c" stroke-opacity=".65" stroke-width="1.4"/>
              <!-- 중앙 수직 도살 핀(입체감) -->
              <path d="M0 10 L-2.4 26 H2.4 Z" fill="#b8422c"/>
              <path d="M0 10 L-1.8 26 H0 Z" fill="#e87958" opacity=".7"/>
              <!-- 황동 베젤 관측창 & 보조 텔레메트리 창 -->
              <circle cy="-14" r="9.2" fill="#13263a" stroke="url(#brass)" stroke-width="2.6"/>
              <circle cy="-14" r="7.4" fill="none" stroke="#091522" stroke-width="1"/>
              <path d="M-4.8 -17.8 A6 6 0 0 1 2.8 -19.2" fill="none" stroke="#b8ecff" stroke-opacity=".82" stroke-width="1.8" stroke-linecap="round"/>
              <circle cx="2.6" cy="-11.2" r="1.3" fill="#ffe2a8" opacity=".55"/>
              <circle cy="1.2" r="2.7" fill="#183148" stroke="url(#brass)" stroke-width="1.1"/>
              <circle cx="-.8" cy=".5" r=".8" fill="#bfefff" opacity=".8"/>
            </g>
          </g>
          ${glassLine}
          <!-- 중앙 창살(멀리언) + 좌/우 유리면 음영 -->
          <rect x="${f(ww / 2 - winFrame * .42 - 3.5)}" y="0" width="3.5" height="${f(wh)}" fill="#061020" opacity=".16"/>
          <rect x="${f(ww / 2 + winFrame * .42)}" y="0" width="2.5" height="${f(wh)}" fill="#061020" opacity=".09"/>
          <rect x="${f(ww / 2 - winFrame * .42)}" y="0" width="${f(winFrame * .84)}" height="${f(wh)}" fill="url(#frameGrad)"/>
          <path d="M${f(ww / 2 - winFrame * .42 + 1.2)} 0 V${f(wh)}" stroke="#fffdf7" stroke-opacity=".58" stroke-width="1.1"/>
          <path d="M${f(ww / 2 + winFrame * .42 - .8)} 0 V${f(wh)}" stroke="#a89882" stroke-opacity=".55" stroke-width="1"/>
          ${romanShade}
        </g>
        ${latch}
        <!-- 3D 건축 창턱(Sill): 상단 광택 + 하단 베벨 + 벽면 그림자 -->
        <rect x="${f(-winFrame - (compact ? 7 : 13))}" y="${f(wh + winFrame + (compact ? 5 : 7))}" width="${f(ww + winFrame * 2 + (compact ? 14 : 26))}" height="5" rx="2.5" fill="#061019" opacity=".26"/>
        <rect x="${f(-winFrame - (compact ? 7 : 13))}" y="${f(wh + winFrame - 3)}" width="${f(ww + winFrame * 2 + (compact ? 14 : 26))}" height="${compact ? 9 : 11}" rx="3.5" fill="url(#sillGrad)" stroke="#b3a48e" stroke-opacity=".55" stroke-width=".9"/>
        <path d="M${f(-winFrame - (compact ? 5 : 10))} ${f(wh + winFrame - 1.4)} H${f(ww + winFrame + (compact ? 5 : 10))}" stroke="#fffdf8" stroke-opacity=".75" stroke-width="1.3" stroke-linecap="round"/>
        ${orbitalPlate}
        <rect class="ring" x="${-winFrame - 4}" y="${-winFrame - 4}" width="${f(ww + winFrame * 2 + 8)}" height="${f(wh + winFrame * 2 + 8)}" rx="7"/>
      </g>
    </a>

    ${curtainMarkup}
    ${clockBox ? buildWallClock(clockBox, compact) : ''}
    ${boardBox ? buildGuestbookBoard(boardBox, compact) : ''}
    ${exBox ? buildExchange(exBox, compact) : ''}
    ${wide ? `<g class="sky-ring" transform="translate(${f(wx)} ${f(wy)})" pointer-events="none"><rect class="ring" x="${-winFrame - 4}" y="${-winFrame - 4}" width="${f(ww + winFrame * 2 + 8)}" height="${f(wh + winFrame * 2 + 8)}" rx="7"/></g>` : ''}
    ${glowMarkup}
    ${projectAnchorsMarkup}
    ${decorOverlayMarkup}
    ${compactLampMarkup}
    ${mugMarkup}
    ${lampMarkup}
    ${deskItemMarkup}
    ${mobShelfPagerMarkup}
    ${deskDecorOverlayMarkup}
    <rect width="${f(vw)}" height="${f(sceneH)}" fill="url(#vignette)" pointer-events="none"/>`;

    // 실제 글꼴 폭/높이 측정 후 명판 및 창문 좌측 칸 안에 정확히 맞춤
    for (const label of svg.querySelectorAll('.shelf-name')) {
      const maxW = parseFloat(label.dataset.maxw || '120');
      const maxH = parseFloat(label.dataset.maxh || '20');
      const fs = parseFloat(label.getAttribute('font-size'));
      const box = label.getBBox();
      const scale = Math.min(1, maxW / Math.max(1, box.width), maxH / Math.max(1, box.height));
      if (scale < 1) label.setAttribute('font-size', f(fs * scale));
    }
    for (const skyTxt of svg.querySelectorAll('.sky-name, .sky-sub, .book-spine-en')) {
      const maxW = parseFloat(skyTxt.dataset.maxw || '140');
      const minFs = parseFloat(skyTxt.dataset.minfs || '0');
      const fs = parseFloat(skyTxt.getAttribute('font-size'));
      let box = skyTxt.getBBox();
      if (box.width > maxW) {
        const nextFs = Math.max(minFs, fs * (maxW / box.width));
        skyTxt.setAttribute('font-size', f(nextFs));
        box = skyTxt.getBBox();
        if (minFs > 0 && box.width > maxW) {
          let txt = skyTxt.textContent || '';
          while (txt.length > 2 && skyTxt.getBBox().width > maxW) {
            txt = txt.slice(0, -1).trimEnd();
            skyTxt.textContent = txt + '…';
          }
        }
      }
    }

    fittedKey = fittedWidths();

    // 현재 페이지 기준 하단 도크 및 페이지네이션 렌더링 (링크·메모 오브젝트 표시)
    const seenDock = new Set();
    const dockItems = [windowItem, ...pageItems.filter(it => it.href), deskItem]
      .filter(it => {
        if (!it || seenDock.has(it.id)) return false;
        seenDock.add(it.id);
        return true;
      })
      .map((it, idx) => ({ ...it, num: String(idx + 1).padStart(2, '0') }));
    renderDock(dockItems, shelfPage, totalPages, compact);

    hideTooltip();

    for (const a of svg.querySelectorAll('a[data-site]')) {
      const id = a.dataset.site;
      const itemHint = siteItemsById.get(id) || null;
      const getMeta = () => resolveSiteMeta(id, itemHint);
      a.addEventListener('pointerenter', e => {
        if (e.pointerType === 'mouse' || e.pointerType === 'pen') setActiveSite(id);
      });
      a.addEventListener('pointerleave', () => {
        if (!previewSiteId) setActiveSite(null);
      });
      a.addEventListener('focus', () => setActiveSite(id));
      a.addEventListener('blur', () => {
        if (!previewSiteId) setActiveSite(null);
      });
      bindHoverTooltip(a, () => {
        const meta = getMeta();
        return {
          eyebrow: meta.eyebrow,
          title: meta.title,
          desc: meta.desc || '클릭해 프로젝트를 열어보세요.',
          hint: '↗'
        };
      });
      a.addEventListener('click', e => {
        if (decoratorState.active) {
          e.preventDefault();
          return;
        }
        const useTouchPreview = lastPointerType === 'touch'
          || (!lastWide)
          || matchMedia('(hover: none), (pointer: coarse)').matches;
        if (!useTouchPreview) return;
        if (previewSiteId === id) {
          setTimeout(closeMobilePreview, 80);
          return;
        }
        e.preventDefault();
        const meta = getMeta();
        openMobilePreview(meta);
        deskMotion.play(id);
      });
    }

    for (const noteNode of svg.querySelectorAll('g[data-note-id]')) {
      const id = noteNode.dataset.site;
      const noteItem = noteItemsById.get(noteNode.dataset.noteId);
      if (!noteItem) continue;
      noteNode.addEventListener('pointerenter', () => setActiveSite(id));
      noteNode.addEventListener('pointerleave', () => { if (!previewSiteId) setActiveSite(null); });
      noteNode.addEventListener('focus', () => setActiveSite(id));
      noteNode.addEventListener('blur', () => { if (!previewSiteId) setActiveSite(null); });
      bindHoverTooltip(noteNode, () => {
        if (noteItem.isBookshelf) {
          const cnt = Array.isArray(noteItem.books) ? noteItem.books.length : 0;
          return {
            eyebrow: 'STUDIO BOOKSHELF',
            title: noteItem.name || '내 서재 책꽂이',
            desc: noteItem.note || (cnt > 0 ? `${cnt}권의 책과 한줄평을 펼쳐볼 수 있어요.` : '좋아하는 책들을 모아둔 책꽂이예요.'),
            hint: cnt > 0 ? `${cnt}권` : '열기'
          };
        }
        const rawNote = String(noteItem.note || '').trim();
        return {
          eyebrow: 'STUDIO NOTE',
          title: noteItem.name || noteItem.ariaLabel,
          desc: rawNote.length > 74 ? rawNote.slice(0, 73).trimEnd() + '…' : rawNote,
          hint: '메모'
        };
      });
      const openItem = e => {
        closeMobilePreview();
        hideTooltip();
        if (noteItem.isBookshelf && typeof window.openStudioBookshelf === 'function') {
          const spineEl = e && e.target && typeof e.target.closest === 'function'
            ? e.target.closest('.shelf-book-spine')
            : null;
          const idx = spineEl ? Number(spineEl.dataset.bookIdx) : -1;
          window.openStudioBookshelf(noteItem, Number.isInteger(idx) && idx >= 0 ? idx : null);
        } else if (typeof window.openStudioNote === 'function') {
          window.openStudioNote(noteItem);
        }
      };
      noteNode.onclick = openItem;
      noteNode.onkeydown = e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openItem();
        }
      };
    }

    for (const audioNode of svg.querySelectorAll('g[data-audio-toggle="1"]')) {
      const isTurntable = audioNode.dataset.audioProp === 'turntable';
      const propName = audioNode.dataset.audioName || (isTurntable ? 'LP 턴테이블' : '아지트 배경음');
      bindHoverTooltip(audioNode, () => {
        const playing = isTurntable
          ? Boolean(window.studioAudio && window.studioAudio.isLpPlaying && window.studioAudio.isLpPlaying())
          : Boolean(window.studioAudio && window.studioAudio.isPlaying && window.studioAudio.isPlaying());
        return {
          eyebrow: 'WINTER BOOKSTORE BGM',
          title: propName,
          desc: playing ? '클릭하면 잔잔한 LP 피아노 배경음을 멈춰요.' : '클릭하면 겨울 책방 LP 피아노 배경음이 흘러나와요.',
          hint: playing ? '재생 중' : '재생'
        };
      });
      const toggleBgm = () => {
        closeMobilePreview();
        hideTooltip();
        if (!window.studioAudio) return;
        if (isTurntable && typeof window.studioAudio.toggleLp === 'function') {
          window.studioAudio.toggleLp();
        } else if (typeof window.studioAudio.toggle === 'function') {
          window.studioAudio.toggle();
        }
      };
      audioNode.onclick = toggleBgm;
      audioNode.onkeydown = e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleBgm();
        }
      };
    }

    const clockNode = motionIds.clock ? clock(svg) : null;
    const playBook = motionIds.book ? book(svg) : null;
    const lamp = svg.querySelector('.lamp');
    if (lamp) {
      bindHoverTooltip(lamp, () => {
        const isLit = svg.classList.contains('lit');
        return {
          eyebrow: 'DESK LAMP',
          title: '스탠드 조명',
          desc: isLit ? '클릭해 작업실 스탠드 조명을 끌 수 있어요.' : '클릭해 따뜻한 작업실 스탠드 조명을 켤 수 있어요.',
          hint: isLit ? 'ON' : 'OFF'
        };
      });
      lamp.onclick = () => {
        closeMobilePreview();
        toggleLamp();
      };
      lamp.onkeydown = e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          closeMobilePreview();
          toggleLamp();
        }
      };
    }

    for (const pgBtn of svg.querySelectorAll('.mob-pager-btn[data-mob-page-delta]')) {
      const delta = Number(pgBtn.dataset.mobPageDelta) || 1;
      const go = e => {
        if (e) e.stopPropagation();
        stepMobilePage(delta);
      };
      pgBtn.onclick = go;
      pgBtn.onkeydown = e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          go(e);
        }
      };
    }

    const exEl = svg.querySelector('.book-exchange');
    if (exEl) {
      bindHoverTooltip(exEl, () => ({
        eyebrow: 'BOOK SHARING',
        title: '책 나눔함',
        desc: '두고 가도, 받아 가도 좋아요.',
        hint: '열기'
      }));
      const openEx = () => {
        closeMobilePreview();
        hideTooltip();
        if (typeof window.openExchange === 'function') window.openExchange();
      };
      exEl.onclick = openEx;
      exEl.onkeydown = e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openEx();
        }
      };
    }

    const postitEl = svg.querySelector('.owner-postit');
    if (postitEl) {
      const openPostit = () => {
        closeMobilePreview();
        hideTooltip();
        if (typeof window.openOwnerPostit === 'function') window.openOwnerPostit(postitEl);
      };
      postitEl.onclick = openPostit;
      postitEl.onkeydown = e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openPostit();
        }
      };
    }

    const gbBoard = svg.querySelector('.guestbook-board');
    if (gbBoard) {
      bindHoverTooltip(gbBoard, () => ({
        eyebrow: 'WALL CORKBOARD',
        title: '방명록',
        desc: '아지트에 가벼운 인사나 떠오르는 생각을 남겨보세요.',
        hint: (typeof guestbookCount === 'number' && guestbookCount > 0) ? `${guestbookCount}개` : '열기'
      }));
      const openGb = () => {
        closeMobilePreview();
        hideTooltip();
        if (typeof window.openGuestbook === 'function') window.openGuestbook();
      };
      gbBoard.onclick = openGb;
      gbBoard.onkeydown = e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openGb();
        }
      };
      updateGuestbookBadge();
    }

    const shipScale = wide ? clamp(ww * .00162, .60, .92) : clamp(ww * .0022, .40, .62);
    deskMotion.start(svg, {
      rx, ry, sx, sy, ww, wh, shipScale,
      playBook,
      clock: clockNode,
      ids: motionIds,
      room: 110,
      initialHour: currentHour()
    });
    mobileTurnDir = 0;
    light();
  }

  function renderPreviewSvg(objectId, accent, useRelativeScale = false) {
    const type = OBJECT_BUILDERS[objectId] ? objectId : 'folio';
    const clipId = `prev-${type}${useRelativeScale ? '-rel' : ''}`;
    const previewBay = {
      id: clipId, x: 0, y: 0, w: 120, h: 96, cx: 60, surfaceY: 92, plankY: 92, plankH: 10,
      relScale: useRelativeScale ? getObjectScale(type, false) : 1
    };
    let body = OBJECT_BUILDERS[type](previewBay, { accent: accent || '' }, { seconds: '0' });
    if (type === 'book') {
      body = body.replace('<g class="page-l"></g><g class="page-r"></g>',
        `<g class="page-l">${leaf(0, 0)}</g><g class="page-r">${leaf(1, 0)}</g>`);
    }
    return `<svg viewBox="0 0 120 98" aria-hidden="true"><defs><clipPath id="clip-${clipId}"><rect width="120" height="98"/></clipPath></defs>${body}</svg>`;
  }

  function syncDecorOverlayClasses() {
    for (const el of svg.querySelectorAll('.decor-slot')) {
      const k = el.dataset.slotKey;
      el.classList.toggle('is-selected', k === decoratorState.selectedKey);
      el.classList.toggle('is-drop-target', k === decoratorState.hoverKey);
    }
  }

  function getSlotKeyAtPoint(clientX, clientY) {
    const pad = 8;
    for (const el of svg.querySelectorAll('.decor-slot')) {
      const r = el.getBoundingClientRect();
      if (clientX >= r.left - pad && clientX <= r.right + pad && clientY >= r.top - pad && clientY <= r.bottom + pad) {
        return el.dataset.slotKey || null;
      }
    }
    return null;
  }

  window.studioDesk = {
    CATALOG: OBJECT_CATALOG,
    getObjectScale,
    SLOT_META: STUDIO_SLOT_META,
    MOBILE_SLOT_META,
    MOBILE_SLOT_KEYS,
    MOBILE_ROW_COUNT,
    MOBILE_DESK_KEY,
    DESK_SLOT_KEYS,
    MOBILE_GROUPS: MOBILE_DECOR_GROUPS,
    BOOKSHELF_OBJECTS,
    WIDE_ROW_OBJECTS,
    MAX_SHELF_PAGES,
    SHELF_SLOT_KEYS: STUDIO_DISPLAY_ORDER,
    isWide: () => lastWide,
    getEditView: () => decoratorState.editView,
    isMobileSlotKey,
    isDeskSlotKey,
    getSvg: () => svg,
    redraw: () => draw(),
    getPageCount: getShelfPageCount,
    pageSlotKey,
    baseSlotKey,
    seedMobileFromPc,
    getShelfPage: (mode = 'pc') => (mode === 'mobile' ? mobilePage : shelfPage),
    setShelfPage(index, mode = 'pc') {
      const slots = customSlots || buildDefaultSlots();
      const count = getShelfPageCount(slots, mode);
      const next = clamp(Math.floor(Number(index) || 0), 0, count - 1);
      if (mode === 'mobile') mobilePage = next;
      else shelfPage = next;
      draw();
      return next;
    },
    isStaticWorkSlot,
    normHref,
    sanitizeHref,
    getWorkCategories,
    getDefaultWorks,
    getOwnerPostit,
    getDefaultSlots: () => JSON.parse(JSON.stringify(buildDefaultSlots())),
    getSlots: () => JSON.parse(JSON.stringify(customSlots || buildDefaultSlots())),
    cacheSlots(slotsObj) {
      if (slotsObj && typeof slotsObj === 'object') {
        writeShelfCache(normalizeSlots(slotsObj));
      }
    },
    applySlots(nextSlots, pageIndex, mode) {
      isInitialShelfLoading = false;
      customSlots = nextSlots ? normalizeSlots(nextSlots) : null;
      const active = customSlots || buildDefaultSlots();
      const targetMode = mode || (decoratorState.active ? decoratorState.editView : (lastWide ? 'pc' : 'mobile'));
      if (Number.isInteger(pageIndex)) {
        if (targetMode === 'mobile') mobilePage = pageIndex;
        else shelfPage = pageIndex;
      }
      shelfPage = clamp(shelfPage, 0, getShelfPageCount(active, 'pc') - 1);
      mobilePage = clamp(mobilePage, 0, getShelfPageCount(active, 'mobile') - 1);
      syncWorksFromSlots();
      draw();
    },
    setDecoratorState(patch) {
      const prevActive = decoratorState.active;
      const prevGroup = decoratorState.mobileGroup;
      const prevSel = decoratorState.selectedKey;
      const prevView = decoratorState.editView;
      decoratorState = { ...decoratorState, ...patch };
      if (decoratorState.active) {
        hideTooltip();
        closeMobilePreview();
      }
      const mobileDeskChanged = !lastWide && decoratorState.active && decoratorState.editView === 'pc' && (
        DESK_SLOT_KEYS.includes(prevSel) || DESK_SLOT_KEYS.includes(decoratorState.selectedKey)
      ) && prevSel !== decoratorState.selectedKey;
      if (decoratorState.active !== prevActive || decoratorState.mobileGroup !== prevGroup || decoratorState.editView !== prevView || mobileDeskChanged) {
        draw();
      } else {
        syncDecorOverlayClasses();
      }
    },
    getSlotKeyAtPoint,
    renderPreviewSvg
  };

  // 포인터 종류 추적 (터치/마우스 구분)
  svg.addEventListener('pointerdown', e => {
    lastPointerType = e.pointerType || '';
  }, { passive: true });

  // 모바일 책장 좌우 스와이프 페이지 전환 (방문객 모드 전용)
  let shelfSwipe = null;
  svg.addEventListener('touchstart', e => {
    if (decoratorState.active || !mobileShelfBounds || !e.touches || e.touches.length !== 1) {
      shelfSwipe = null;
      return;
    }
    const t = e.touches[0];
    const rect = svg.getBoundingClientRect();
    const vb = svg.viewBox && svg.viewBox.baseVal;
    if (!rect.width || !rect.height || !vb || !vb.width || !vb.height) return;
    const sx = ((t.clientX - rect.left) / rect.width) * vb.width;
    const sy = ((t.clientY - rect.top) / rect.height) * vb.height;
    const b = mobileShelfBounds;
    if (sx >= b.x && sx <= b.x + b.w && sy >= b.y && sy <= b.y + b.h) {
      shelfSwipe = { x: t.clientX, y: t.clientY, time: Date.now() };
    } else {
      shelfSwipe = null;
    }
  }, { passive: true });
  svg.addEventListener('touchend', e => {
    if (!shelfSwipe || !e.changedTouches || !e.changedTouches.length) {
      shelfSwipe = null;
      return;
    }
    const t = e.changedTouches[0];
    const dx = t.clientX - shelfSwipe.x;
    const dy = t.clientY - shelfSwipe.y;
    const dt = Date.now() - shelfSwipe.time;
    shelfSwipe = null;
    if (dt < 650 && Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.35) {
      lastSwipeAt = Date.now();
      stepMobilePage(dx < 0 ? 1 : -1);
    }
  }, { passive: true });
  svg.addEventListener('touchcancel', () => { shelfSwipe = null; }, { passive: true });
  svg.addEventListener('click', e => {
    if (Date.now() - lastSwipeAt < 350) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  // 직전 방문 캐시가 있으면 첫 페인트 전에 동기 복원해 기본 배치 깜빡임(FOUC) 방지
  const cachedRaw = readShelfCache();
  if (cachedRaw && Object.keys(cachedRaw).length > 0) {
    customSlots = normalizeSlots(cachedRaw);
  }
  const hasLiveSupabase = Boolean(window.studioAuth && window.studioAuth.isLive);
  isInitialShelfLoading = hasLiveSupabase && !customSlots;

  mountEl.append(svg);
  root.classList.add('drawn');
  initWorksArchive();
  syncWorksFromSlots();
  draw();
  requestAnimationFrame(() => root.classList.add('ready'));

  // Supabase에 저장된 커스텀 책장 배치를 로드해 실시간 반영 (캐시와 같으면 불필요한 재렌더 생략)
  if (hasLiveSupabase) {
    const markShelfLoaded = () => {
      root.dataset.shelfLoaded = '1';
    };
    const fallbackTimer = isInitialShelfLoading
      ? setTimeout(() => {
        if (!isInitialShelfLoading) return;
        isInitialShelfLoading = false;
        syncWorksFromSlots();
        draw();
        markShelfLoaded();
      }, 1800)
      : 0;

    window.studioAuth.sbFetch('studio_shelf?id=eq.1&select=slots')
      .then(rows => {
        clearTimeout(fallbackTimer);
        const hadLoading = isInitialShelfLoading;
        isInitialShelfLoading = false;
        if (Array.isArray(rows) && rows[0] && rows[0].slots && Object.keys(rows[0].slots).length > 0) {
          const next = normalizeSlots(rows[0].slots);
          const prevJson = customSlots ? JSON.stringify(customSlots) : '';
          const nextJson = JSON.stringify(next);
          writeShelfCache(next);
          if (hadLoading || prevJson !== nextJson) {
            customSlots = next;
            syncWorksFromSlots();
            draw();
          }
        } else if (hadLoading) {
          syncWorksFromSlots();
          draw();
        }
        markShelfLoaded();
      })
      .catch(() => {
        clearTimeout(fallbackTimer);
        if (isInitialShelfLoading) {
          isInitialShelfLoading = false;
          syncWorksFromSlots();
          draw();
        }
        markShelfLoaded();
      });
  } else {
    root.dataset.shelfLoaded = '1';
  }

  // 폰에서 자판이 올라오거나 스크롤로 주소창 높이만 바뀔 때는 SVG 전체를 다시 그리지 않는다
  const touch = matchMedia('(pointer: coarse)');
  const typing = () => Boolean(document.activeElement && document.activeElement.matches('input, textarea, [contenteditable="true"]'));
  const sameWidth = () => (document.documentElement.clientWidth || innerWidth) === drawnW;
  let resizeFrame = 0, resizeTimer = 0, resizeHeld = false;
  addEventListener('resize', () => {
    if (touch.matches && sameWidth()) {
      if (typing() && innerHeight <= drawnH) {
        resizeHeld = innerHeight < drawnH;
        return;
      }
      if (!decoratorState.active && Math.abs(innerHeight - drawnH) < 180) {
        return;
      }
    }
    resizeHeld = false;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(draw);
    }, 100);
  });
  if (typeof IntersectionObserver === 'function') {
    const studioIo = new IntersectionObserver(entries => {
      const visible = entries.some(e => e.isIntersecting);
      svg.classList.toggle('is-offscreen', !visible);
    }, { threshold: 0.02 });
    studioIo.observe(svg);
  }
  addEventListener('focusout', () => {
    if (!resizeHeld) return;
    setTimeout(() => { // 자판이 내려가며 높이가 돌아올 시간을 준다
      if (!resizeHeld || typing()) return;
      resizeHeld = false;
      if (!sameWidth() || innerHeight !== drawnH) draw();
    }, 400);
  });
  if (document.fonts) {
    // 한글 글꼴은 글자 묶음별로 나뉘어 있어, 글을 쓰다가 처음 나오는 글자를 칠 때마다 새 묶음이 온다
    const refit = () => requestAnimationFrame(() => { if (fittedWidths() !== fittedKey) draw(); });
    document.fonts.addEventListener('loadingdone', refit);
    document.fonts.ready.then(refit);
  }
  setInterval(() => { if (!document.hidden) light(); }, 20000);
  addEventListener('visibilitychange', () => { if (!document.hidden) light(); });
})();
