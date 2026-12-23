// 달빛이 드는 디자이너의 작업실.
// 창밖의 로켓은 ORBITAL, 책장 위 오브젝트는 락락 북리뷰 에디터 · Life Planner · @parallax.note로 이어진다.
(() => {
  'use strict';

  const root = document.documentElement;
  const stageEl = document.querySelector('.studio-stage');
  const mountEl = document.getElementById('studioMount');
  const dockEl = document.getElementById('dockList');
  const mainEl = document.getElementById('sites');
  const timeToggleBtn = document.getElementById('timeToggle');
  const timeLabelEl = document.getElementById('timeLabel');
  const lampToggleBtn = document.getElementById('lampToggle');

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const f = v => Number(v).toFixed(2);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // index.html의 #sites를 단일 소스로 사용한다.
  const siteOrder = [...mainEl.children].map(a => a.id);
  const site = Object.fromEntries([...mainEl.children].map(a => [a.id, {
    id: a.id,
    href: a.getAttribute('href'),
    target: a.getAttribute('target') || '',
    rel: a.getAttribute('rel') || '',
    ariaLabel: a.getAttribute('aria-label') || a.querySelector('strong').textContent.trim(),
    name: a.querySelector('strong').textContent.trim(),
    num: a.dataset.num || '',
    category: a.dataset.category || '',
    desc: a.dataset.desc || ''
  }]));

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
    { key: 'auto',   label: 'LIVE',   hour: null },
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

  const urlHourParam = new URLSearchParams(location.search).get('h');
  const hasUrlHour = urlHourParam !== null && !Number.isNaN(+urlHourParam);
  let timeModeIndex = 0;
  let lampByHand = null;

  const currentHour = () => {
    const mode = TIME_MODES[timeModeIndex];
    if (mode.hour !== null) return mode.hour;
    if (hasUrlHour) return ((+urlHourParam % 24) + 24) % 24;
    const d = new Date();
    return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
  };

  const formatClock = h => {
    const hh = Math.floor(h) % 24;
    const mm = Math.floor((h - Math.floor(h)) * 60);
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  };

  function light() {
    const h = currentHour();
    const i = Math.max(0, KEYS.findIndex((k, n) => n && h <= k[0]) - 1);
    const a = KEYS[i], b = KEYS[i + 1];
    const t = (h - a[0]) / (b[0] - a[0]);
    const c = n => mix(a[n], b[n], t);
    const sky1 = c(1), sky2 = c(2), wall1 = c(3), wall2 = c(4), desk1 = c(5), desk2 = c(6);
    const set = (key, value) => root.style.setProperty(key, value);

    const isLightWall = luminance(wall1) > 0.28;
    const wallInk = isLightWall ? '#14201c' : '#f5efe3';

    set('--sky1', sky1);
    set('--sky2', sky2);
    set('--wall1', wall1);
    set('--wall2', wall2);
    set('--desk1', desk1);
    set('--desk2', desk2);
    set('--star', (a[7] + (b[7] - a[7]) * t).toFixed(3));
    set('--ink', wallInk);
    set('--ink-muted', isLightWall ? 'rgba(18,30,26,.72)' : 'rgba(245,239,227,.7)');
    set('--sky-ink', ink([mix(sky1, sky2, .05), mix(sky1, sky2, .2)], '#0c2234'));
    set('--desk-ink', ink([desk1, desk2], '#fff8eb'));
    set('--accent', isLightWall ? '#8c531f' : '#e8b66c');
    set('--glass', isLightWall ? 'rgba(251,247,239,.84)' : 'rgba(12,18,22,.62)');
    set('--glass-border', isLightWall ? 'rgba(18,30,26,.16)' : 'rgba(255,248,234,.15)');
    set('--glass-hover', isLightWall ? 'rgba(18,30,26,.09)' : 'rgba(255,248,234,.12)');
    set('--card-bg', isLightWall ? 'rgba(255,252,245,.52)' : 'rgba(255,248,234,.045)');
    set('--card-border', isLightWall ? 'rgba(18,30,26,.14)' : 'rgba(255,248,234,.12)');
    set('--wall', wall1);

    const metaTheme = document.querySelector('meta[name=theme-color]');
    if (metaTheme) metaTheme.content = wall1;

    const on = lampByHand ?? (h >= 17.3 || h < 6.8);
    svg.classList.toggle('lit', on);
    const lamp = svg.querySelector('.lamp');
    if (lamp) lamp.setAttribute('aria-pressed', String(on));
    if (lampToggleBtn) lampToggleBtn.setAttribute('aria-pressed', String(on));

    if (timeLabelEl) {
      const mode = TIME_MODES[timeModeIndex];
      timeLabelEl.textContent = mode.key === 'auto' ? formatClock(h) : mode.label;
    }

    deskMotion.hour(h);
  }

  function toggleLamp() {
    lampByHand = !svg.classList.contains('lit');
    light();
  }

  if (lampToggleBtn) lampToggleBtn.addEventListener('click', toggleLamp);
  if (timeToggleBtn) {
    timeToggleBtn.addEventListener('click', () => {
      timeModeIndex = (timeModeIndex + 1) % TIME_MODES.length;
      // 시간대를 바꾸면 해당 시간대의 자연스러운 조명 기본값으로 전환
      lampByHand = null;
      light();
    });
  }

  /* ── 하단 프로젝트 도크 생성 및 양방향 하이라이트 ────────────────────── */
  const dockLinks = new Map();
  function buildDock() {
    if (!dockEl) return;
    dockEl.innerHTML = '';
    dockLinks.clear();
    for (const id of siteOrder) {
      const s = site[id];
      const a = document.createElement('a');
      a.className = 'dock-item';
      a.href = s.href;
      a.dataset.site = id;
      if (s.target) a.target = s.target;
      if (s.rel) a.rel = s.rel;
      a.setAttribute('aria-label', s.ariaLabel);
      a.innerHTML = `<span class="dock-num">${esc(s.num)}</span><span>${esc(s.name)}</span><span class="dock-arrow" aria-hidden="true">↗</span>`;

      const activate = () => {
        setActiveSite(id);
        deskMotion.play(id);
      };
      const deactivate = () => setActiveSite(null);
      a.addEventListener('pointerenter', activate);
      a.addEventListener('pointerleave', deactivate);
      a.addEventListener('focus', activate);
      a.addEventListener('blur', deactivate);
      dockEl.append(a);
      dockLinks.set(id, a);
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
      return [1.42, s => {
        const u = clamp(s / 1.42, 0, 1);
        const eased = u < .5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2;
        const angle = eased * Math.PI;
        const cos = Math.cos(angle), lift = Math.sin(angle) * .28;
        front.setAttribute('transform', `matrix(${f(Math.max(cos, .01))} ${f(-lift)} 0 1 0 0)`);
        back.setAttribute('transform', `matrix(${f(Math.max(-cos, .01))} ${f(lift)} 0 1 0 0)`);
        front.setAttribute('visibility', cos >= 0 ? 'visible' : 'hidden');
        back.setAttribute('visibility', cos < 0 ? 'visible' : 'hidden');
        for (const shade of turn.querySelectorAll('.shade')) shade.setAttribute('opacity', f(Math.sin(angle) * .17));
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
  // 모든 오브젝트는 bay의 내부 영역(x, y, w, h) 안에만 배치되며,
  // 선반 판(plank)은 각 칸 아래쪽에만 그려져 오브젝트를 절대 가로지르지 않는다.
  function renderCabinet(cabinet) {
    const { x, y, w, h, frame, bays, cols, dividerW } = cabinet;
    const innerX = x + frame, innerY = y + frame, innerW = w - frame * 2, innerH = h - frame * 2;

    // 각 칸 내부의 깊이감 있는 그림자 + 선반 앞면 판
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

    // 2열 책장(모바일)일 때 중앙 수직 기둥
    let dividers = '';
    if (cols > 1 && dividerW) {
      const colW = (innerW - dividerW * (cols - 1)) / cols;
      for (let c = 1; c < cols; c++) {
        const dx = innerX + c * colW + (c - 1) * dividerW;
        dividers += `<rect x="${f(dx)}" y="${f(innerY)}" width="${f(dividerW)}" height="${f(innerH)}" fill="url(#shelfFrame)"/>` +
          `<rect x="${f(dx)}" y="${f(innerY)}" width="1.2" height="${f(innerH)}" fill="#fff3dd" opacity=".14"/>`;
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

  // 오브젝트가 절대 칸 밖으로 나가지 않도록 안전 스케일 계산
  function fitInBay(bay, objW, objH, padXRatio = .09, padTopRatio = .12) {
    const padX = Math.max(10, bay.w * padXRatio);
    const padTop = Math.max(13, bay.h * padTopRatio);
    return Math.max(.12, Math.min((bay.w - padX * 2) / objW, (bay.h - padTop) / objH));
  }

  /* ── 큐레이션된 스튜디오 장식 소품 (비어 보이지 않고 디자이너 작업실다운 분위기) ── */
  function decorMonographs(bay) {
    // 가로 240 × 세로 112 기준, 원점 (0, 0) = 선반 바닥 중앙
    const s = fitInBay(bay, 240, 114, .08, .18);
    return `<g clip-path="url(#clip-${bay.id})" pointer-events="none">
      <g transform="translate(${f(bay.cx)} ${f(bay.surfaceY)}) scale(${f(s)})">
        <ellipse cy="-1" rx="106" ry="5" fill="#070403" opacity=".32" filter="url(#softBlur)"/>
        <!-- 세로 아트북 묶음 -->
        <rect x="-102" y="-102" width="22" height="102" rx="2.5" fill="#3a4c56"/>
        <rect x="-102" y="-86" width="22" height="5" fill="#d9b474" opacity=".85"/>
        <rect x="-78" y="-90" width="18" height="90" rx="2.2" fill="#c7b89e"/>
        <rect x="-78" y="-76" width="18" height="2" fill="#6b5d4e" opacity=".45"/>
        <rect x="-58" y="-108" width="24" height="108" rx="2.5" fill="#9c4f3d"/>
        <rect x="-58" y="-92" width="24" height="4" fill="#f3dfc1" opacity=".6"/>
        <rect x="-32" y="-84" width="17" height="84" rx="2" fill="#4f6b5f"/>
        <!-- 살짝 기댄 모노그래프 -->
        <g transform="translate(-4 0) rotate(-13)">
          <rect x="-10" y="-92" width="20" height="92" rx="2.2" fill="#dfd5c3"/>
          <rect x="-10" y="-76" width="20" height="6" fill="#2d3c47" opacity=".78"/>
        </g>
        <!-- 황동 북엔드 & 오브제 -->
        <path d="M20 0V-48Q20-52 24-52H28V-4H44V0Z" fill="url(#brass)"/>
        <rect x="46" y="-22" width="58" height="22" rx="3" fill="#2e3b48"/>
        <rect x="52" y="-36" width="46" height="14" rx="2.5" fill="#d8cbb5"/>
        <circle cx="75" cy="-47" r="11" fill="url(#brass)"/>
        <circle cx="71.5" cy="-50.5" r="3.2" fill="#fff4d8" opacity=".42"/>
      </g>
    </g>`;
  }

  function decorCeramicPlant(bay) {
    // 가로 230 × 세로 126 기준, 원점 (0, 0) = 선반 바닥 중앙
    const s = fitInBay(bay, 230, 128, .08, .14);
    return `<g clip-path="url(#clip-${bay.id})" pointer-events="none">
      <g transform="translate(${f(bay.cx)} ${f(bay.surfaceY)}) scale(${f(s)})">
        <ellipse cy="-1" rx="98" ry="5" fill="#070403" opacity=".32" filter="url(#softBlur)"/>
        <!-- 눕힌 스케치북 2권 -->
        <rect x="-98" y="-18" width="96" height="18" rx="3" fill="#dfd5c2"/>
        <rect x="-98" y="-14" width="96" height="3" fill="#b49d7e" opacity=".4"/>
        <rect x="-90" y="-33" width="80" height="15" rx="2.5" fill="#415b53"/>
        <rect x="-82" y="-28" width="32" height="4" rx="1" fill="#e9d29c" opacity=".65"/>
        <!-- 미니멀 세라믹 화병 & 유칼립투스 -->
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
          <!-- 세라믹 바디 -->
          <path d="M-22 0 C-30 -18 -27 -44 -14 -56 L-11 -68 H11 L14 -56 C27 -44 30 -18 22 0 Z" fill="url(#mugGrad)"/>
          <path d="M-11 -68 H11" stroke="#c8bcaa" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M-22 -24 Q0 -18 22 -24" fill="none" stroke="#c9b498" stroke-opacity=".45" stroke-width="1.6"/>
        </g>
      </g>
    </g>`;
  }

  function decorArchiveBox(bay) {
    // 좌측 하단 칸: 디자이너 포트폴리오 아카이브 박스 & 스튜디오 오브제
    const s = fitInBay(bay, 236, 120, .08, .18);
    return `<g clip-path="url(#clip-${bay.id})" pointer-events="none">
      <g transform="translate(${f(bay.cx)} ${f(bay.surfaceY)}) scale(${f(s)})">
        <ellipse cy="-1" rx="102" ry="5" fill="#070403" opacity=".32" filter="url(#softBlur)"/>
        <!-- 린넨 포트폴리오 보관함 -->
        <rect x="-102" y="-56" width="124" height="56" rx="4" fill="#32404a"/>
        <rect x="-102" y="-56" width="124" height="12" rx="3" fill="#3d4e5a"/>
        <rect x="-56" y="-34" width="32" height="14" rx="2" fill="#e9dec9" opacity=".9"/>
        <rect x="-48" y="-28" width="16" height="2.2" rx="1" fill="#5e5245" opacity=".7"/>
        <!-- 황동 라벨 링 -->
        <circle cx="-40" cy="-12" r="3.6" fill="none" stroke="#d9b474" stroke-width="1.6"/>
        <!-- 오른쪽 도자기 아치 오브제 + 소책자 -->
        <rect x="34" y="-96" width="19" height="96" rx="2.2" fill="#a55742"/>
        <rect x="55" y="-82" width="17" height="82" rx="2" fill="#dfd5c2"/>
        <path d="M78 0 V-42 A14 14 0 0 1 106 -42 V0 H97 V-40 A5 5 0 0 0 87 -40 V0 Z" fill="#d9cbb5"/>
      </g>
    </g>`;
  }

  /* ── 인터랙티브 오브젝트 빌더 ───────────────────────────────────────── */
  function buildBookInBay(bay) {
    const s = fitInBay(bay, 286, 200, .105, .12);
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

  function buildClockInBay(bay, seconds) {
    const s = fitInBay(bay, 234, 240, .09, .10);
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
        <path class="sec" style="animation-delay:-${seconds}s" d="M0 14V-76" fill="none" stroke="#da6b4c" stroke-width="1.7" stroke-linecap="round"/>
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

  function buildPhoneInBay(bay) {
    // 가로로 억지 회전하지 않고, 황동·월넛 거치대 위에 반듯하게 세운 스마트폰 + 뒤쪽 폴라로이드 책 카드
    // 바운딩 박스: width 186 (-93..93), height 204 (-204..0)
    const s = fitInBay(bay, 190, 206, .09, .10);
    return `<g clip-path="url(#clip-${bay.id})">
      <g transform="translate(${f(bay.cx)} ${f(bay.surfaceY)}) scale(${f(s)})">
        <ellipse cy="-1" rx="74" ry="6.5" fill="#070403" opacity=".38" filter="url(#softBlur)"/>
        <ellipse class="phone-halo" cy="-106" rx="84" ry="96" fill="url(#phoneHalo)"/>

        <!-- 뒤쪽 폴라로이드 북노트 카드 (살짝 기울인 에디토리얼 포인트) -->
        <g transform="translate(36 -24) rotate(9)">
          <rect x="-24" y="-110" width="66" height="84" rx="4" fill="#f5ede0"/>
          <rect x="-18" y="-104" width="54" height="54" rx="2" fill="#d88f6c"/>
          <path d="M-18 -64 Q-2 -80 14 -68 T36 -74 V-50 H-18 Z" fill="#5b4358" opacity=".68"/>
          <circle cx="22" cy="-90" r="6" fill="#fde3a7"/>
          <rect x="-14" y="-40" width="32" height="3.2" rx="1.5" fill="#8b7a68" opacity=".6"/>
          <rect x="-14" y="-33" width="20" height="2.4" rx="1.2" fill="#8b7a68" opacity=".4"/>
        </g>

        <g class="lift">
          <!-- 스마트폰 본체 (수직 정위치!) -->
          <g transform="translate(-8 -10)">
            <rect x="-48" y="-186" width="96" height="186" rx="16" fill="url(#phoneBody)"/>
            <rect x="-47" y="-185" width="94" height="184" rx="15.2" fill="none" stroke="#fff4e0" stroke-opacity=".22" stroke-width="1.2"/>

            <!-- 스크린 클립 -->
            <rect x="-41" y="-179" width="82" height="172" rx="11" fill="url(#phoneScreen)"/>
            <rect x="-41" y="-179" width="82" height="172" rx="11" fill="url(#phoneScreenShade)"/>
            <!-- 상단 다이나믹 아일랜드 -->
            <rect x="-14" y="-174" width="28" height="5.5" rx="2.75" fill="#0d111d"/>

            <!-- 미니 북스타그램 피드 UI -->
            <circle cx="-26" cy="-157" r="6.5" fill="#fff3dc" fill-opacity=".92"/>
            <circle cx="-26" cy="-157" r="4.2" fill="#d86c57"/>
            <rect x="-16" y="-160.5" width="42" height="3.6" rx="1.8" fill="#fffaf0" opacity=".92"/>
            <rect x="-16" y="-154" width="26" height="2.6" rx="1.3" fill="#fffaf0" opacity=".55"/>

            <!-- 2×2 북노트 썸네일 그리드 -->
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

            <!-- 하단 인스타 카메라 / 하트 바 -->
            <g transform="translate(-24 -64)">
              <g class="phone-heart">
                <path d="M0 5 C-6 0.5 -8.5 -3.5 -5 -6 C-2.5 -7.8 0 -5.2 0 -3.5 C0 -5.2 2.5 -7.8 5 -6 C8.5 -3.5 6 0.5 0 5 Z" fill="#ffdfd4"/>
              </g>
            </g>
            <rect x="-12" y="-66" width="44" height="3.2" rx="1.6" fill="#fffaf0" opacity=".68"/>
            <rect x="-12" y="-59" width="28" height="2.6" rx="1.3" fill="#fffaf0" opacity=".42"/>

            <!-- 카메라 엠블럼 -->
            <g transform="translate(0 -34)" fill="none" stroke="#fffaf3" stroke-opacity=".82" stroke-width="2">
              <rect x="-10" y="-10" width="20" height="20" rx="5.5"/>
              <circle r="4.5"/>
              <circle cx="5" cy="-5.2" r="1.2" fill="#fffaf3" stroke="none"/>
            </g>

            <!-- 유리 반사 시머 -->
            <g class="phone-sheen" opacity="0" transform="translate(-110 0)">
              <path d="M-24 -179 H-6 L-36 -7 H-54 Z" fill="#fff"/>
            </g>
            <path d="M-41-104L-18-179H-6L-41-66Z" fill="#fff" opacity=".08"/>
            <path d="M-18-13H18" stroke="#fff" stroke-opacity=".55" stroke-width="2.2" stroke-linecap="round"/>
          </g>
        </g>

        <!-- 황동·월넛 데스크톱 거치대 (선반 바닥 y=0에 밀착) -->
        <path d="M-46 0 L-38 -15 Q-36 -19 -30 -19 H14 Q20 -19 22 -15 L30 0 Z" fill="url(#brass)"/>
        <rect x="-40" y="-4" width="64" height="4" rx="2" fill="#5e4327" opacity=".45"/>
      </g>
    </g>`;
  }

  // 모바일 4번째 칸에 들어가는 컴팩트 스탠드 + 머그
  function buildCompactLampBay(bay) {
    const s = fitInBay(bay, 230, 210, .08, .10);
    return `<g clip-path="url(#clip-${bay.id})">
      <g class="lamp" role="button" tabindex="0" aria-label="스탠드 켜고 끄기" aria-pressed="false" transform="translate(${f(bay.cx)} ${f(bay.surfaceY)}) scale(${f(s)})">
        <rect x="-112" y="-204" width="224" height="204" fill="transparent"/>
        <ellipse class="glow" cx="12" cy="-6" rx="92" ry="14" fill="#ffdc98" opacity=".24" filter="url(#poolBlur)"/>
        <!-- 미니 머그 (우측) -->
        <g transform="translate(56 0)" pointer-events="none">
          <ellipse cy="-1" rx="34" ry="5" fill="#070403" opacity=".32" filter="url(#softBlur)"/>
          <g class="steam" fill="none" stroke="#fffaf0" stroke-width="3.6" stroke-linecap="round">
            <path d="M-8-58Q-15-69-8-79T-8-96"/><path d="M8-58Q1-69 8-79T8-96"/>
          </g>
          <path d="M24-38Q46-38 42-23T22-12" fill="none" stroke="#f2ece0" stroke-width="6.5"/>
          <path d="M-24-48H24V-10Q24 0 14 0H-14Q-24 0-24-10Z" fill="url(#mugGrad)"/>
          <ellipse cy="-48" rx="24" ry="5.5" fill="#fffdf5"/><ellipse cy="-48" rx="19" ry="3.5" fill="#5a3829"/>
        </g>
        <!-- 컴팩트 스탠드 (좌측) -->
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
  function shelfPlate(bay, id, family) {
    const s = site[id];
    const plateH = clamp(bay.plankH - 6, 18, 25);
    const plateY = bay.plankY + (bay.plankH - plateH) / 2;
    const plateW = Math.min(bay.w - 14, Math.max(118, bay.w * .78));
    const plateX = bay.cx - plateW / 2;
    const fs = clamp(plateH * .54, 11.5, 14.5);
    const baseline = plateY + plateH * .71;

    return `<g class="shelf-plate" pointer-events="none">
      <rect class="plate-bg" x="${f(plateX)}" y="${f(plateY)}" width="${f(plateW)}" height="${f(plateH)}" rx="${f(plateH / 2)}" fill="#140c08" fill-opacity=".22" stroke="#f5deb3" stroke-opacity=".26" stroke-width="1"/>
      <text class="name shelf-name shelf-name--${family}" data-label="${id}" data-maxw="${f(plateW - 18)}" data-maxh="${f(plateH - 4)}" x="${f(bay.cx)}" y="${f(baseline)}" font-size="${f(fs)}" text-anchor="middle">${esc(s.name)}</text>
    </g>`;
  }

  /* ── 메인 렌더링 ────────────────────────────────────────────────────── */
  function draw() {
    // 스크롤바 너비를 제외한 실제 가용 폭을 사용해 1px의 어긋남도 방지
    const vw = document.documentElement.clientWidth || innerWidth;
    const vh = innerHeight;
    const aspect = vw / Math.max(1, vh);
    const wide = vw >= 960 && aspect >= 1.15;
    const compact = !wide;

    if (stageEl) stageEl.classList.toggle('is-compact', compact);

    const headerEl = document.querySelector('.site-header');
    const headerH = (headerEl && headerEl.getBoundingClientRect().height) || (wide ? 68 : 60);
    const FRAME = 11;
    const seconds = (new Date().getSeconds() + new Date().getMilliseconds() / 1000).toFixed(2);

    let sceneH;
    let cabinets = [];
    let baysById = {};
    let winTop, winOuterLeft, winOuterW, winOuterH, wx, wy, ww, wh;
    let centerL = 0, centerR = 0, centerW = 0, centerMid = vw / 2;
    let deskTop = 0, deskH = 0, deskPlaneH = 22, deskLeft = 0, deskRight = 0;
    let curtainBand = 0;

    if (wide) {
      // PC/데스크톱: 뷰포트 100% 안에 딱 맞게 들어가는 건축적 빌트인 서재
      sceneH = Math.max(vh, 580);
      const stageTop = headerH + clamp(sceneH * .02, 12, 22);
      const dockReserve = 66; // 하단 플로팅 도크가 책상 앞판 하단에만 겹치도록 확보
      const designW = Math.min(vw, 1520);
      const sidePad = clamp(designW * .028, 22, 46);
      const stageLeft = (vw - designW) / 2 + sidePad;
      const stageRight = vw - stageLeft;
      const stageW = stageRight - stageLeft;

      // 양옆 책장 폭 & 가운데 창문·책상 폭
      const shelfW = clamp(stageW * .235, 240, 340);
      const gap = clamp(stageW * .022, 18, 34);
      const leftX = stageLeft;
      const rightX = stageRight - shelfW;

      centerL = leftX + shelfW + gap;
      centerR = rightX - gap;
      centerW = centerR - centerL;
      centerMid = (centerL + centerR) / 2;

      // 하단 빌트인 책상 (상판 22px + 서랍 앞판)
      deskH = clamp(sceneH * .145, 92, 132);
      deskPlaneH = clamp(deskH * .22, 18, 26);
      deskTop = sceneH - deskH;
      deskLeft = leftX - 6;
      deskRight = rightX + shelfW + 6;

      // 양옆 3단 건축 책장: 바닥이 책상 상판(deskTop)에 딱 맞게 안착!
      const shelfTop = stageTop;
      const shelfH = deskTop - shelfTop + 4;
      const plankH = clamp(shelfH * .054, 26, 34);
      const innerH = shelfH - FRAME * 2;
      const rowRatios = [0.27, 0.39, 0.34]; // 상단 데코 / 중단 메인 히어로 / 하단 워크스페이스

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

      // 가운데 창문: 헤더와 책상 사이 여유 공간 안에서 절대 충돌 없이 계산!
      curtainBand = clamp(centerW * .048, 22, 38);
      const availWinH = deskTop - stageTop - 36; // 위아래 최소 18px 이상 확실히 확보
      const maxWinW = Math.max(240, centerW - curtainBand * 2 - 28);
      winOuterW = clamp(Math.min(maxWinW, availWinH * 1.12), 240, 560);
      winOuterH = clamp(Math.min(availWinH, winOuterW * .90), 210, 470);
      // 창문은 책상보다 살짝 위쪽(약 42% 지점)에 균형 있게 배치
      winTop = stageTop + Math.max(12, (deskTop - stageTop - winOuterH) * .42);
      winOuterLeft = centerMid - winOuterW / 2;
      ww = winOuterW - FRAME * 2;
      wh = winOuterH - FRAME * 2;
      wx = winOuterLeft + FRAME;
      wy = winTop + FRAME;

      // dockReserve는 시각적으로 desk 앞판 하단에 겹치므로 deskTop 위 오브젝트와 절대 간섭하지 않음
      void dockReserve;
    } else {
      // 모바일 · 태블릿: 상단 창문 + 하단 2×2 갤러리 쇼케이스 책장
      const sidePad = clamp(vw * .045, 14, 36);
      const contentW = Math.min(vw - sidePad * 2, 720);
      const stageTop = headerH + 12;

      winOuterW = contentW;
      winOuterLeft = (vw - winOuterW) / 2;
      winTop = stageTop;
      wh = clamp(Math.min(contentW * .62, vh * .34), 196, 320);
      ww = winOuterW - FRAME * 2;
      winOuterH = wh + FRAME * 2;
      wx = winOuterLeft + FRAME;
      wy = winTop + FRAME;

      const shelfX = winOuterLeft;
      const shelfW = contentW;
      const shelfTop = winTop + winOuterH + clamp(vw * .055, 22, 34);
      const dividerW = 10;
      const innerW = shelfW - FRAME * 2;
      const colW = (innerW - dividerW) / 2;
      const bayH = clamp(colW * .86, 136, 215);
      const plankH = clamp(bayH * .175, 26, 32);
      const rowH = bayH + plankH;
      const shelfH = rowH * 2 + FRAME * 2;

      const bays = [];
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 2; c++) {
          const id = `grid-${r}-${c}`;
          const bx = shelfX + FRAME + c * (colW + dividerW);
          const by = shelfTop + FRAME + r * rowH;
          const bay = {
            id,
            x: bx,
            y: by,
            w: colW,
            h: bayH,
            cx: bx + colW / 2,
            surfaceY: by + bayH,
            plankY: by + bayH,
            plankH
          };
          bays.push(bay);
          baysById[id] = bay;
        }
      }
      cabinets = [{ key: 'grid', x: shelfX, y: shelfTop, w: shelfW, h: shelfH, frame: FRAME, cols: 2, dividerW, bays }];
      sceneH = Math.ceil(shelfTop + shelfH + 22);
    }

    // 오브젝트가 들어갈 칸 매핑
    const bayReview = wide ? baysById['left-1'] : baysById['grid-0-0'];
    const bayPlanner = wide ? baysById['right-1'] : baysById['grid-0-1'];
    const bayInstagram = wide ? baysById['right-2'] : baysById['grid-1-0'];
    const bayCompactLamp = compact ? baysById['grid-1-1'] : null;

    // 모든 칸의 엄격한 클립패스 (오브젝트/그림자/스포트라이트가 절대 칸을 벗어나지 못함)
    const clipDefs = Object.values(baysById).map(bay =>
      `<clipPath id="clip-${bay.id}"><rect x="${f(bay.x)}" y="${f(bay.y)}" width="${f(bay.w)}" height="${f(bay.h + 2)}"/></clipPath>`
    ).join('');

    /* ── 창문 안 우주 (ORBITAL) ── */
    const titlePx = wide ? clamp(ww * .068, 22, 32) : clamp(ww * .072, 20, 28);
    const pr = wide ? clamp(ww * .102, 34, 58) : clamp(ww * .108, 28, 48);
    const sx = ww * .75, sy = wh * .34;
    const rx = ww * .37, ry = wh * .62;
    const orbitalX = compact ? 18 : 24;
    const orbitalY = orbitalX + titlePx * .95;

    const orbitalLabel = `
      <text class="name sky-name" x="${f(orbitalX)}" y="${f(orbitalY)}" font-size="${f(titlePx)}" text-anchor="start">${esc(site.orbital.name)}</text>
      <text class="sky-sub" x="${f(orbitalX + 1)}" y="${f(orbitalY + clamp(titlePx * .64, 15, 20))}" font-size="${f(clamp(titlePx * .35, 9, 11))}" text-anchor="start">01 · INTERACTIVE ENGLISH</text>`;

    let seed = 3327;
    const rand = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296);
    const stars = [];
    for (let i = 0; i < 44; i++) {
      const x = 20 + rand() * (ww - 40);
      const y = 16 + rand() * (wh - 32);
      if (x < Math.min(240, ww * .42) && y < orbitalY + 26) continue;
      if (Math.hypot(x - sx, y - sy) < pr * 1.85) continue;
      stars.push(`<circle class="star" cx="${f(x)}" cy="${f(y)}" r="${f(.7 + rand() * 1.45)}" style="--dur:${f(3.2 + rand() * 4.2)}s;--delay:-${f(rand() * 7)}s"/>`);
    }
    const extraStars = `
      <path class="sparkle" d="M${f(ww * .58)} ${f(wh * .14)}v11M${f(ww * .58 - 5.5)} ${f(wh * .14 + 5.5)}h11" fill="none" stroke="#fff2d8" stroke-width="1.5" stroke-linecap="round"/>
      <path class="sparkle" d="M${f(ww * .9)} ${f(wh * .64)}v9M${f(ww * .9 - 4.5)} ${f(wh * .64 + 4.5)}h9" fill="none" stroke="#fff2d8" stroke-width="1.3" stroke-linecap="round"/>`;

    const ringBack = `<g transform="rotate(-18)"><ellipse rx="${f(pr * 1.82)}" ry="${f(pr * .41)}" fill="none" stroke="url(#ringGrad)" stroke-width="${f(pr * .085)}" opacity=".55"/><ellipse rx="${f(pr * 1.99)}" ry="${f(pr * .47)}" fill="none" stroke="#fff0d0" stroke-opacity=".2" stroke-width="1.2"/></g>`;
    const ringFront = `<g transform="rotate(-18)"><path d="M${f(-pr * 1.82)} 0 A ${f(pr * 1.82)} ${f(pr * .41)} 0 0 0 ${f(pr * 1.82)} 0" fill="none" stroke="url(#ringGrad)" stroke-width="${f(pr * .095)}" stroke-linecap="round"/></g>`;
    const planet = `<g transform="translate(${f(sx)} ${f(sy)})">
      <circle r="${f(pr * 2.65)}" fill="url(#planetHalo)"/>
      <g class="planet">
        ${ringBack}
        <circle r="${f(pr)}" fill="url(#planetFill)"/>
        <g clip-path="url(#planetClip)">
          <ellipse cx="${f(pr * .08)}" cy="${f(-pr * .32)}" rx="${f(pr * 1.1)}" ry="${f(pr * .2)}" fill="#ffe1a2" opacity=".18" transform="rotate(-16)"/>
          <ellipse cx="${f(-pr * .1)}" cy="${f(pr * .25)}" rx="${f(pr * 1.15)}" ry="${f(pr * .27)}" fill="#603259" opacity=".25" transform="rotate(-16)"/>
          <ellipse cx="${f(-pr * .28)}" cy="${f(-pr * .37)}" rx="${f(pr * .48)}" ry="${f(pr * .2)}" fill="#fff8e8" opacity=".2" transform="rotate(-30 ${f(-pr * .28)} ${f(-pr * .37)})" filter="url(#softBlur)"/>
          <circle r="${f(pr)}" fill="url(#planetShade)"/>
        </g>
        ${ringFront}
      </g>
    </g>`;

    const glassLine = `<path d="M${f(ww * .11)} 0H${f(ww * .175)}L${f(ww * .06)} ${f(wh)}H0Z" fill="#fff" opacity=".042"/>` +
      `<path d="M${f(ww * .22)} 0H${f(ww * .238)}L${f(ww * .122)} ${f(wh)}H${f(ww * .104)}Z" fill="#fff" opacity=".032"/>`;
    const latch = `<g transform="translate(${f(ww / 2)} ${f(wh * .52)})">
      <rect x="-6" y="-21" width="12" height="42" rx="6" fill="url(#latchGrad)"/>
      <circle cy="-8" r="2.5" fill="#77644d"/><circle cy="8.5" r="2.5" fill="#77644d"/>
    </g>`;

    // 커튼: 창틀 아래 턱(sill) 높이에서 깔끔하게 끝나도록 제어해 책상 위로 절대 침범하지 않음!
    const curtainMarkup = wide ? (() => {
      const cw = curtainBand - 4;
      const cTop = winTop - 6;
      const cBottom = Math.min(winTop + winOuterH + 4, deskTop - 10);
      const cH = Math.max(80, cBottom - cTop);
      const sxScale = cw / 54;
      const drape = (x, flip) => `<g transform="translate(${f(x)} ${f(cTop)}) scale(${f(flip * sxScale)} 1)">
        <path d="M0 0 H54 C58 ${f(cH * .34)} 52 ${f(cH * .68)} 44 ${f(cH)} H4 C0 ${f(cH * .68)} 3 ${f(cH * .32)} 0 0 Z" fill="url(#curtainGrad)"/>
        <path d="M15 4 C19 ${f(cH * .34)} 16 ${f(cH * .68)} 13 ${f(cH - 2)} M34 3 C38 ${f(cH * .34)} 34 ${f(cH * .68)} 29 ${f(cH - 2)}" fill="none" stroke="#6d5a48" stroke-opacity=".14" stroke-width="4.2"/>
        <path d="M8 2 C11 ${f(cH * .34)} 8 ${f(cH * .66)} 6 ${f(cH - 3)}" fill="none" stroke="#fffaf0" stroke-opacity=".42" stroke-width="1.8"/>
      </g>`;
      return `<g pointer-events="none">
        <rect x="${f(winOuterLeft - curtainBand - 5)}" y="${f(winTop - 12)}" width="${f(winOuterW + curtainBand * 2 + 10)}" height="5.5" rx="2.75" fill="url(#rodGrad)"/>
        <circle cx="${f(winOuterLeft - curtainBand - 5)}" cy="${f(winTop - 9.25)}" r="4.8" fill="#a27d55"/>
        <circle cx="${f(winOuterLeft + winOuterW + curtainBand + 5)}" cy="${f(winTop - 9.25)}" r="4.8" fill="#a27d55"/>
        ${drape(winOuterLeft - curtainBand + 2, 1)}
        ${drape(winOuterLeft + winOuterW + curtainBand - 2, -1)}
      </g>`;
    })() : '';

    /* ── 책장 & 데코 소품 ── */
    const shelfMarkup = cabinets.map(renderCabinet).join('');
    const decorMarkup = wide
      ? decorMonographs(baysById['left-0']) + decorArchiveBox(baysById['left-2']) + decorCeramicPlant(baysById['right-0'])
      : '';

    /* ── 빌트인 책상 (입체 상판 + 서랍 + 우드 그레인) ── */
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
        <!-- 책상 상판 (입체감 있는 밝은 월넛 면) -->
        <rect x="${f(deskLeft)}" y="${f(deskTop)}" width="${f(dw)}" height="${f(deskPlaneH)}" rx="3" fill="url(#deskTopGrad)"/>
        <rect x="${f(deskLeft)}" y="${f(deskTop)}" width="${f(dw)}" height="2" fill="#fff4df" opacity=".24"/>
        <!-- 책상 앞판 -->
        <rect x="${f(deskLeft)}" y="${f(apronY)}" width="${f(dw)}" height="${f(apronH)}" fill="url(#deskGrad)"/>
        <rect x="${f(deskLeft)}" y="${f(apronY)}" width="${f(dw)}" height="2.5" fill="#140905" opacity=".32"/>
        <g fill="none" stroke="#1e0f09" stroke-opacity=".14" stroke-width="1.1" stroke-linecap="round">${grain}</g>
        <!-- 중앙 서랍 -->
        <g class="desk-drawer">
          <rect x="${f(drawerX)}" y="${f(drawerY)}" width="${f(drawerW)}" height="${f(drawerH)}" rx="5" fill="url(#drawerGrad)" stroke="#170d08" stroke-opacity=".34"/>
          <rect x="${f(drawerX + 2)}" y="${f(drawerY + 2)}" width="${f(drawerW - 4)}" height="${f(drawerH - 4)}" rx="3.5" fill="none" stroke="#fff3dd" stroke-opacity=".12"/>
          <rect x="${f(centerMid - 18)}" y="${f(drawerY + drawerH / 2 - 2.5)}" width="36" height="5" rx="2.5" fill="url(#brass)"/>
        </g>
      </g>`;
    }

    /* ── 책상 위 스탠드 & 머그 (PC: 창문·커튼과 겹치지 않는 좌우 코너에 정갈하게 배치) ── */
    let lampMarkup = '', mugMarkup = '', glowMarkup = '';
    if (wide) {
      const deskSurfaceY = deskTop + deskPlaneH * .62;
      const maxLampH = Math.min(250, (deskTop - winTop) * .68);
      const lampScale = clamp(Math.min(centerW / 760, maxLampH / 270), .56, .88);
      const lampX = centerL + clamp(centerW * .135, 58, 108);
      const mugScale = clamp(centerW / 780, .66, .90);
      const mugX = centerR - clamp(centerW * .11, 48, 92);

      glowMarkup = `
        <ellipse class="glow" cx="${f(lampX + 95 * lampScale)}" cy="${f(deskSurfaceY + 4)}" rx="${f(Math.min(210, centerW * .28) * lampScale)}" ry="${f(16 * lampScale)}" fill="#ffdc98" opacity=".2" filter="url(#poolBlur)"/>
        <circle class="glow" cx="${f(lampX + 92 * lampScale)}" cy="${f(deskSurfaceY - 220 * lampScale)}" r="${f(300 * lampScale)}" fill="url(#lampHalo)"/>`;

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
        <g transform="translate(46 -236) rotate(-36)">
          <path class="glow beam" d="M-50 42H50L164 340H-152Z" fill="url(#beam)" filter="url(#beamBlur)"/>
          <circle class="glow" cy="43" r="54" fill="url(#lampHalo)"/>
          <circle class="bulb-glow" cy="44" r="38" fill="#ffd88c"/>
          <path d="M-36-9Q0-25 36-9L56 42H-56Z" fill="url(#shadeGreen)"/>
          <path d="M-29-8Q0-20 29-8" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="1.5"/>
          <ellipse cy="42" rx="56" ry="8.5" fill="#203a33"/>
          <ellipse class="bulb" cy="42" rx="48" ry="6" fill="#f5e4b9"/>
          <rect x="-4" y="-25" width="8" height="11" rx="3" fill="#c9a369"/>
          <circle cy="-28" r="4" fill="#d8b77e"/>
        </g>
        <rect class="ring" x="-96" y="-304" width="236" height="314" rx="18"/>
      </g>`;

      mugMarkup = `<g pointer-events="none" transform="translate(${f(mugX)} ${f(deskSurfaceY)}) scale(${f(mugScale)})">
        <!-- 황동 펜 트레이 & 만년필 -->
        <g transform="translate(-82 2)">
          <ellipse cy="2" rx="44" ry="4" fill="#070403" opacity=".25" filter="url(#softBlur)"/>
          <rect x="-42" y="-5" width="84" height="7" rx="3.5" fill="url(#brass)"/>
          <rect x="-32" y="-9.5" width="56" height="4.5" rx="2.2" fill="#1d2c3a"/>
          <path d="M24 -9.5 L34 -7.25 L24 -5 Z" fill="#e2c082"/>
        </g>
        <!-- 세라믹 머그 -->
        <ellipse class="object-shadow" cy="2" rx="42" ry="5.5" filter="url(#softBlur)"/>
        <g class="steam" fill="none" stroke="#fffaf0" stroke-width="4" stroke-linecap="round">
          <path d="M-10-66Q-19-79-10-90T-10-112"/><path d="M10-66Q1-79 10-90T10-112"/><path d="M0-66Q-8-77 0-87T0-104" opacity=".55"/>
        </g>
        <path d="M30-42Q54-42 50-26T28-14" fill="none" stroke="#f5efe3" stroke-width="7.2"/>
        <path d="M-29-55H29V-12Q29 0 17 0H-17Q-29 0-29-12Z" fill="url(#mugGrad)"/>
        <path d="M-29-55H-16V0H-17Q-29 0-29-12Z" fill="#000" opacity=".07"/>
        <ellipse cy="-55" rx="29" ry="6.2" fill="#fffdf5"/><ellipse cy="-55" rx="23.5" ry="4.2" fill="#5a3829"/>
      </g>`;
    }

    /* ── 인터랙티브 칸 앵커 조립 ── */
    const bayHit = bay => `<rect x="${f(bay.x)}" y="${f(bay.y)}" width="${f(bay.w)}" height="${f(bay.h + bay.plankH)}" rx="4" fill="transparent"/>`;
    const baySpot = bay => `<g clip-path="url(#clip-${bay.id})" pointer-events="none">
      <ellipse class="bay-spot" cx="${f(bay.cx)}" cy="${f(bay.y + bay.h * .36)}" rx="${f(bay.w * .54)}" ry="${f(bay.h * .52)}" fill="url(#shelfSpot)"/>
    </g>`;
    const bayRing = bay => `<rect class="ring" x="${f(bay.x + 2)}" y="${f(bay.y + 2)}" width="${f(bay.w - 4)}" height="${f(bay.h + bay.plankH - 4)}" rx="6"/>`;

    const bookAnchor = `<a class="desk-book" data-site="review" href="${esc(site.review.href)}" aria-label="${esc(site.review.ariaLabel)}">
      ${bayHit(bayReview)}${baySpot(bayReview)}${buildBookInBay(bayReview)}${shelfPlate(bayReview, 'review', 'serif')}${bayRing(bayReview)}
    </a>`;

    const plannerAnchor = `<a class="desk-planner" data-site="planner" href="${esc(site.planner.href)}" aria-label="${esc(site.planner.ariaLabel)}">
      ${bayHit(bayPlanner)}${baySpot(bayPlanner)}${buildClockInBay(bayPlanner, seconds)}${shelfPlate(bayPlanner, 'planner', 'sans')}${bayRing(bayPlanner)}
    </a>`;

    const phoneAnchor = `<a class="instagram-phone" data-site="instagram" href="${esc(site.instagram.href)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(site.instagram.ariaLabel)}">
      ${bayHit(bayInstagram)}${baySpot(bayInstagram)}${buildPhoneInBay(bayInstagram)}${shelfPlate(bayInstagram, 'instagram', 'sans')}${bayRing(bayInstagram)}
    </a>`;

    const compactLampMarkup = bayCompactLamp
      ? `${baySpot(bayCompactLamp)}${buildCompactLampBay(bayCompactLamp)}
         <text x="${f(bayCompactLamp.cx)}" y="${f(bayCompactLamp.plankY + bayCompactLamp.plankH * .66)}" font-size="11" font-family="var(--sans)" font-weight="600" letter-spacing=".12em" fill="#f5deb3" opacity=".62" text-anchor="middle" pointer-events="none">STUDIO LAMP</text>`
      : '';

    /* ── 최종 SVG 마크업 조합 ── */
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
      <linearGradient id="rodGrad" x2="0" y2="1"><stop offset="0" stop-color="#b58d5c"/><stop offset="1" stop-color="#684b31"/></linearGradient>
      <linearGradient id="latchGrad" x1="0" x2="1"><stop offset="0" stop-color="#d2b27c"/><stop offset=".5" stop-color="#f3dbae"/><stop offset="1" stop-color="#a78555"/></linearGradient>
      <linearGradient id="shelfFrame" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#866246"/><stop offset=".52" stop-color="#634632"/><stop offset="1" stop-color="#473022"/></linearGradient>
      <linearGradient id="shelfBack" x2="0" y2="1"><stop offset="0" stop-color="#261c17"/><stop offset=".55" stop-color="#31241d"/><stop offset="1" stop-color="#3b2b22"/></linearGradient>
      <linearGradient id="shelfLip" x2="0" y2="1"><stop offset="0" stop-color="#75563f"/><stop offset=".45" stop-color="#5f4432"/><stop offset="1" stop-color="#3b281e"/></linearGradient>
      <radialGradient id="shelfSpot" cx="50%" cy="22%" r="72%"><stop offset="0" stop-color="#ffe7b3" stop-opacity=".28"/><stop offset=".55" stop-color="#d49e6a" stop-opacity=".09"/><stop offset="1" stop-color="#8b5b3b" stop-opacity="0"/></radialGradient>
      <radialGradient id="planetFill" cx="32%" cy="25%" r="82%"><stop offset="0" stop-color="#ffe3a8"/><stop offset=".27" stop-color="#f5a25c"/><stop offset=".58" stop-color="#d96750"/><stop offset=".82" stop-color="#893b65"/><stop offset="1" stop-color="#302143"/></radialGradient>
      <radialGradient id="planetShade" cx="72%" cy="76%" r="72%"><stop offset=".34" stop-color="#080b22" stop-opacity="0"/><stop offset="1" stop-color="#080b22" stop-opacity=".72"/></radialGradient>
      <radialGradient id="planetHalo"><stop offset="0" stop-color="#ffc276" stop-opacity=".27"/><stop offset=".48" stop-color="#a983ff" stop-opacity=".1"/><stop offset="1" stop-color="#7589ff" stop-opacity="0"/></radialGradient>
      <radialGradient id="nebulaA"><stop offset="0" stop-color="#7a83ff" stop-opacity=".26"/><stop offset=".55" stop-color="#565aaf" stop-opacity=".08"/><stop offset="1" stop-color="#0c1230" stop-opacity="0"/></radialGradient>
      <radialGradient id="nebulaB"><stop offset="0" stop-color="#e08d87" stop-opacity=".16"/><stop offset="1" stop-color="#8c599a" stop-opacity="0"/></radialGradient>
      <linearGradient id="ringGrad" x1="0" x2="1"><stop offset="0" stop-color="#ffe9c2" stop-opacity=".12"/><stop offset=".3" stop-color="#ffe8be"/><stop offset=".72" stop-color="#ffd298"/><stop offset="1" stop-color="#e7a26b" stop-opacity=".22"/></linearGradient>
      <clipPath id="planetClip"><circle r="${f(pr)}"/></clipPath>
      <clipPath id="pane"><rect width="${f(ww)}" height="${f(wh)}" rx="2"/></clipPath>
      ${clipDefs}
      <linearGradient id="trailGrad" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#bcd4ff" stop-opacity=".08"/><stop offset=".48" stop-color="#fff3d9" stop-opacity=".64"/><stop offset="1" stop-color="#fff8e7" stop-opacity=".26"/></linearGradient>
      <linearGradient id="rocketHull" x1="0" x2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset=".55" stop-color="#f7ead6"/><stop offset="1" stop-color="#bdb8b0"/></linearGradient>
      <linearGradient id="beam" x1="0" y1="0" x2=".38" y2="1"><stop offset="0" stop-color="#ffe8ad" stop-opacity=".34"/><stop offset=".55" stop-color="#ffe3a0" stop-opacity=".13"/><stop offset="1" stop-color="#ffe3a0" stop-opacity=".01"/></linearGradient>
      <radialGradient id="lampHalo"><stop offset="0" stop-color="#ffe3a0" stop-opacity=".5"/><stop offset=".5" stop-color="#ffd98e" stop-opacity=".15"/><stop offset="1" stop-color="#ffd98e" stop-opacity="0"/></radialGradient>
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
      <radialGradient id="vignette" cx="50%" cy="46%" r="76%"><stop offset=".58" stop-color="#02060b" stop-opacity="0"/><stop offset="1" stop-color="#02060b" stop-opacity=".24"/></radialGradient>
      <filter id="softBlur" x="-60%" y="-120%" width="220%" height="340%"><feGaussianBlur stdDeviation="5"/></filter>
      <filter id="poolBlur" x="-40%" y="-300%" width="180%" height="700%"><feGaussianBlur stdDeviation="15"/></filter>
      <filter id="beamBlur" x="-35%" y="-20%" width="170%" height="150%"><feGaussianBlur stdDeviation="11"/></filter>
    </defs>

    <!-- 건축 벽면 -->
    <rect width="${f(vw)}" height="${f(sceneH)}" fill="url(#wallGrad)"/>
    <rect width="${f(vw)}" height="${f(sceneH)}" fill="url(#wallGlow)"/>

    <!-- 책장 & 책상 -->
    ${shelfMarkup}
    ${decorMarkup}
    ${deskMarkup}

    <!-- 창문 (ORBITAL) -->
    <a class="sky" data-site="orbital" href="${esc(site.orbital.href)}" aria-label="${esc(site.orbital.ariaLabel)}">
      <g transform="translate(${f(wx)} ${f(wy)})">
        <rect x="${f(-FRAME + 5)}" y="${f(-FRAME + 9)}" width="${f(ww + FRAME * 2)}" height="${f(wh + FRAME * 2)}" rx="${FRAME + 2}" fill="#070e16" opacity=".24" filter="url(#softBlur)"/>
        <rect x="${-FRAME}" y="${-FRAME}" width="${f(ww + FRAME * 2)}" height="${f(wh + FRAME * 2)}" rx="5" fill="url(#frameGrad)"/>
        <rect x="${-FRAME}" y="${-FRAME}" width="${f(ww + FRAME * 2)}" height="${f(wh + FRAME * 2)}" rx="5" fill="none" stroke="#fffaf0" stroke-opacity=".36" stroke-width="1.2"/>
        <g clip-path="url(#pane)">
          <rect width="${f(ww)}" height="${f(wh)}" fill="url(#sky)"/>
          <g class="nebula">
            <circle cx="${f(ww * .26)}" cy="${f(wh * .36)}" r="${f(ww * .42)}" fill="url(#nebulaA)"/>
            <circle cx="${f(ww * .8)}" cy="${f(wh * .72)}" r="${f(ww * .27)}" fill="url(#nebulaB)"/>
          </g>
          <g class="stars" fill="#fff6e6" style="opacity:var(--star)">${stars.join('')}${extraStars}</g>
          ${planet}
          <g class="lift">
            <path class="trail" fill="url(#trailGrad)" opacity=".7"/>
            <g class="rocket">
              <g class="thrust">
                <path class="flame-outer" d="M-9 28Q-11 46-5 55Q0 64 0 69Q3 54 8 43L9 28Z" fill="#ff9f4c" opacity=".86"/>
                <path class="flame" d="M-5 28Q-4 43 0 52Q4 41 5 28Z" fill="#fff2ad"/>
              </g>
              <path d="M-15-2L-33 32Q-17 26-11 16Z" fill="#a83c2c"/>
              <path d="M15-2L33 32Q17 26 11 16Z" fill="#d05a33"/>
              <path d="M0-69C23-46 24-3 14 27Q7 34 0 33Q-7 34-14 27C-24-3-23-46 0-69Z" fill="url(#rocketHull)"/>
              <path d="M0-69C13-53 18-31 14 26Q8 32 0 32Z" fill="#8a8c8c" opacity=".2"/>
              <path d="M0-69C9-58 14-46 17-33Q0-41-17-33C-14-46-9-58 0-69Z" fill="#df5b3a"/>
              <path d="M-16 22Q0 15 16 22L12 33Q0 38-12 33Z" fill="#1e3b51"/>
              <circle cy="-11" r="10.2" fill="#162d45" stroke="#d3e4d8" stroke-width="2.4"/>
              <circle cx="-2.5" cy="-13" r="3" fill="#bdebe3" opacity=".86"/>
              <path d="M-10-30Q0-36 10-30" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.5" stroke-linecap="round"/>
            </g>
          </g>
          ${glassLine}
          ${orbitalLabel}
          <rect x="${f(ww / 2 - FRAME * .45)}" y="0" width="${f(FRAME * .9)}" height="${f(wh)}" fill="url(#frameGrad)"/>
          <rect x="${f(ww / 2 - FRAME * .45 - 4)}" y="0" width="4" height="${f(wh)}" fill="#061124" opacity=".11"/>
        </g>
        ${latch}
        <rect x="${f(-FRAME - 14)}" y="${f(wh + FRAME - 3)}" width="${f(ww + FRAME * 2 + 28)}" height="10" rx="4" fill="url(#sillGrad)"/>
        <rect x="${f(-FRAME - 14)}" y="${f(wh + FRAME + 7)}" width="${f(ww + FRAME * 2 + 28)}" height="3" rx="1.5" fill="#061019" opacity=".22"/>
        <rect class="ring" x="${-FRAME - 4}" y="${-FRAME - 4}" width="${f(ww + FRAME * 2 + 8)}" height="${f(wh + FRAME * 2 + 8)}" rx="7"/>
      </g>
    </a>

    ${curtainMarkup}
    ${wide ? `<g class="sky-ring" transform="translate(${f(wx)} ${f(wy)})" pointer-events="none"><rect class="ring" x="${-FRAME - 4}" y="${-FRAME - 4}" width="${f(ww + FRAME * 2 + 8)}" height="${f(wh + FRAME * 2 + 8)}" rx="7"/></g>` : ''}
    ${glowMarkup}
    ${bookAnchor}
    ${plannerAnchor}
    ${phoneAnchor}
    ${compactLampMarkup}
    ${mugMarkup}
    ${lampMarkup}
    <rect width="${f(vw)}" height="${f(sceneH)}" fill="url(#vignette)" pointer-events="none"/>`;

    // 실제 폰트로 측정해 명판 안에 깔끔하게 수납
    for (const label of svg.querySelectorAll('.shelf-name')) {
      const maxW = parseFloat(label.dataset.maxw || '120');
      const maxH = parseFloat(label.dataset.maxh || '20');
      const fs = parseFloat(label.getAttribute('font-size'));
      const box = label.getBBox();
      const scale = Math.min(1, maxW / Math.max(1, box.width), maxH / Math.max(1, box.height));
      if (scale < 1) label.setAttribute('font-size', f(fs * scale));
    }

    // SVG 앵커 ↔ 하단 도크 양방향 하이라이트 연결
    for (const a of svg.querySelectorAll('a[data-site]')) {
      const id = a.dataset.site;
      a.addEventListener('pointerenter', () => setActiveSite(id));
      a.addEventListener('pointerleave', () => setActiveSite(null));
      a.addEventListener('focus', () => setActiveSite(id));
      a.addEventListener('blur', () => setActiveSite(null));
    }

    const clockNode = clock(svg);
    const playBook = book(svg);
    const lamp = svg.querySelector('.lamp');
    if (lamp) {
      lamp.onclick = toggleLamp;
      lamp.onkeydown = e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleLamp();
        }
      };
    }

    const shipScale = wide ? clamp(ww * .00148, .66, .98) : clamp(ww * .0019, .54, .84);
    deskMotion.start(svg, {
      rx, ry, sx, sy, ww, wh, shipScale,
      playBook,
      clock: clockNode,
      room: 110,
      initialHour: currentHour()
    });
    light();
  }

  mountEl.append(svg);
  root.classList.add('drawn');
  buildDock();
  draw();
  requestAnimationFrame(() => root.classList.add('ready'));

  let resizeFrame = 0;
  addEventListener('resize', () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(draw);
  });
  if (document.fonts) {
    document.fonts.addEventListener('loadingdone', () => requestAnimationFrame(draw));
    document.fonts.ready.then(() => requestAnimationFrame(draw));
  }
  setInterval(light, 20000);
  addEventListener('visibilitychange', () => { if (!document.hidden) light(); });
})();
