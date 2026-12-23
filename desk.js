// 달빛이 드는 책상. 창밖의 로켓은 ORBITAL, 펼친 책은 북리뷰 에디터, 시계는 Life Planner로 이어진다.
(() => {
  'use strict';

  const root = document.documentElement;
  const main = document.getElementById('sites');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const f = v => v.toFixed(2);
  const site = Object.fromEntries([...main.children].map(a => [a.id, {
    href: a.getAttribute('href'),
    name: a.querySelector('strong').textContent.trim()
  }]));
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.id = 'desk';
  svg.setAttribute('role', 'group');
  svg.setAttribute('aria-label', '프로젝트와 북스타그램');

  // [시, 하늘 위, 하늘 아래, 벽 위, 벽 아래, 책상 위, 책상 아래, 별]
  const KEYS = [
    [0, '#080e26', '#1a2b56', '#27363e', '#17232c', '#6b4c39', '#463126', 1],
    [5, '#080e26', '#1a2b56', '#27363e', '#17232c', '#6b4c39', '#463126', 1],
    [6.5, '#626e9e', '#e3aa8b', '#9c9794', '#777a80', '#7d5740', '#583c30', .35],
    [8.5, '#78a4c1', '#d7e2d8', '#c0cfc3', '#9bb3a7', '#987050', '#704e37', 0],
    [16, '#79a1bd', '#dce3d4', '#bdcdc0', '#99b1a5', '#98714f', '#705038', 0],
    [18.2, '#6b598c', '#f0a174', '#c4a596', '#a18c90', '#8d6044', '#634530', .25],
    [20, '#131a3f', '#3d4b81', '#33434c', '#22323b', '#6d4c38', '#493327', 1],
    [24, '#080e26', '#1a2b56', '#27363e', '#17232c', '#6b4c39', '#463126', 1]
  ];

  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, t) => {
    const x = rgb(a), y = rgb(b);
    return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
  };
  const luminance = c => rgb(c).map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
    .reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
  const contrast = (a, b) => {
    const x = luminance(a), y = luminance(b);
    return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
  };
  const ink = (backgrounds, candidate) => {
    const worst = c => Math.min(...backgrounds.map(bg => contrast(bg, c)));
    if (worst(candidate) >= 4.6) return candidate;
    return worst('#000000') >= worst('#ffffff') ? '#000000' : '#ffffff';
  };

  const fixed = new URLSearchParams(location.search).get('h');
  const hour = () => {
    if (fixed !== null && !Number.isNaN(+fixed)) return ((+fixed % 24) + 24) % 24;
    const d = new Date();
    return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
  };
  let lampByHand = null;

  function light() {
    const h = hour();
    const i = Math.max(0, KEYS.findIndex((k, n) => n && h <= k[0]) - 1);
    const a = KEYS[i], b = KEYS[i + 1];
    const t = (h - a[0]) / (b[0] - a[0]);
    const c = n => mix(a[n], b[n], t);
    const sky1 = c(1), sky2 = c(2), wall1 = c(3), wall2 = c(4), desk1 = c(5), desk2 = c(6);
    const set = (key, value) => root.style.setProperty(key, value);

    set('--sky1', sky1); set('--sky2', sky2);
    set('--wall1', wall1); set('--wall2', wall2);
    set('--desk1', desk1); set('--desk2', desk2);
    set('--star', a[7] + (b[7] - a[7]) * t);
    set('--ink', ink([wall1, wall2], '#15221d'));
    set('--sky-ink', ink([mix(sky1, sky2, .03), mix(sky1, sky2, .16)], '#0c2234'));
    set('--desk-ink', ink([desk1, desk2], '#fff9ee'));
    set('--wall', wall1);
    document.querySelector('meta[name=theme-color]').content = wall1;

    const on = lampByHand ?? (h >= 17.3 || h < 6.8);
    svg.classList.toggle('lit', on);
    const lamp = svg.querySelector('.lamp');
    if (lamp) lamp.setAttribute('aria-pressed', String(on));
    deskMotion.hour(h);
  }

  /* ── labels: only the project name, wrapped naturally on small screens ── */
  function textWidth(text, size) {
    let width = 0;
    for (const ch of text) {
      if (ch === ' ') width += size * .3;
      else if (/[\u1100-\u11ff\u3000-\u9fff\uac00-\ud7af]/.test(ch)) width += size * .94;
      else if (/[iljtfrI]/.test(ch)) width += size * .32;
      else if (/[A-Z]/.test(ch)) width += size * .64;
      else if (/[a-z]/.test(ch)) width += size * .53;
      else width += size * .52;
    }
    return width;
  }
  function wrapLabel(text, maxWidth, size) {
    const lines = [];
    let line = '';
    for (const word of text.split(/\s+/)) {
      const next = line ? `${line} ${word}` : word;
      if (line && textWidth(next, size) > maxWidth) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    if (line) lines.push(line);
    return lines;
  }
  function trackedWidth(text, size, tracking) {
    return textWidth(text, size) + tracking * size * Math.max(0, [...text].length - 1);
  }
  function fitShelfLabel(text, maxWidth, size, tracking = -.02) {
    const widthOf = (value, fs) => textWidth(value, fs) + tracking * fs * Math.max(0, [...value].length - 1);
    let lines = [text], fs = size;
    const full = widthOf(text, size);
    if (full > maxWidth) {
      const shrunk = size * maxWidth / full;
      if (shrunk >= Math.max(12, size * .78)) {
        fs = Math.floor(shrunk * 10) / 10;
      } else {
        const dotted = text.match(/^([^\s]+?)(\.[^\s]+)$/);
        lines = dotted ? [dotted[1], dotted[2]] : wrapLabel(text, maxWidth, size);
        const widest = Math.max(...lines.map(line => widthOf(line, size)));
        if (widest > maxWidth) fs = Math.max(10, Math.floor(size * maxWidth / widest * 10) / 10);
      }
    }
    return { lines, fs, lineH: fs * 1.16 };
  }
  function shelfBackground({ x, y, w, h, rows, cellW, cellH }) {
    const inset = 11;
    const innerX = x + inset, innerY = y + inset, innerW = w - inset * 2, innerH = h - inset * 2;
    let planks = '';
    for (let r = 0; r < rows; r++) {
      const py = innerY + (r + 1) * cellH - 5;
      planks += `<rect x="${f(innerX)}" y="${f(py)}" width="${f(innerW)}" height="5" fill="url(#shelfPlank)"/>` +
        `<rect x="${f(innerX)}" y="${f(py)}" width="${f(innerW)}" height="1" fill="#fff" opacity=".16"/>` +
        `<rect x="${f(innerX)}" y="${f(py + 5)}" width="${f(innerW)}" height="3" fill="#120a07" opacity=".32"/>`;
    }
    return `<g class="shelf" pointer-events="none">
      <rect x="${f(x + 5)}" y="${f(y + 7)}" width="${f(w)}" height="${f(h)}" rx="12" fill="#070d0b" opacity=".28" filter="url(#softBlur)"/>
      <rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="11" fill="url(#shelfFrame)"/>
      <rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="11" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="1"/>
      <rect x="${f(innerX)}" y="${f(innerY)}" width="${f(innerW)}" height="${f(innerH)}" rx="2" fill="url(#shelfBack)"/>
      <rect x="${f(innerX)}" y="${f(innerY)}" width="${f(innerW)}" height="${f(innerH)}" rx="2" fill="none" stroke="#090604" stroke-opacity=".5" stroke-width="2"/>
      <rect x="${f(innerX)}" y="${f(innerY)}" width="${f(innerW)}" height="7" fill="#080605" opacity=".24"/>
      ${planks}
      <rect x="${f(x + 2)}" y="${f(y + 3)}" width="5" height="${f(h - 10)}" rx="2.5" fill="#fff" opacity=".06"/>
    </g>`;
  }
  /* ── book page illustrations ─────────────────────────────────────────── */
  const LEFT = 'M0-4C-34-26-92-28-126-15V-138C-92-150-34-148 0-127Z';
  const RIGHT = 'M0-4C34-26 92-28 126-15V-138C92-150 34-148 0-127Z';
  const pageLine = (d, color = '#806d58', w = 4.6, opacity = 1) =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" opacity="${opacity}"/>`;
  const starShape = (x, y, r = 8.2) => {
    const pts = Array.from({ length: 10 }, (_, i) => {
      const rr = i % 2 ? r * .43 : r, a = i * Math.PI / 5;
      return `${f(x + Math.sin(a) * rr)} ${f(y - Math.cos(a) * rr)}`;
    }).join('L');
    return `<path d="M${pts}Z" fill="#e3ad48"/>`;
  };
  const PAGES = [
    [
      pageLine('M-108-115Q-67-124-23-115', '#594a3d', 5.4) +
      pageLine('M-108-94Q-65-101-29-94', '#c56348', 4.2, .85) +
      pageLine('M-109-74Q-65-81-15-74', '#8d7b67', 3, .65) +
      pageLine('M-109-56Q-61-63-21-56', '#8d7b67', 3, .65) +
      pageLine('M-109-39Q-71-45-32-39', '#8d7b67', 3, .65) +
      pageLine('M-109-22Q-75-27-45-22', '#8d7b67', 3, .65),
      pageLine('M19-112Q57-121 103-113', '#594a3d', 5.2) +
      pageLine('M20-91Q64-100 102-92', '#d49f3e', 6.5, .92) +
      pageLine('M21-70Q57-78 91-71', '#8d7b67', 3, .65) +
      pageLine('M22-53Q54-59 83-53', '#8d7b67', 3, .65) +
      pageLine('M22-36Q44-40 65-36', '#8d7b67', 3, .65) +
      starShape(93, -40, 8.5)
    ],
    [
      `<g transform="translate(-105 -129) rotate(-3)"><rect width="76" height="50" rx="3" fill="#a7cbd4"/><circle cx="57" cy="16" r="7" fill="#f3cb66"/><path d="M0 42Q19 20 38 37T76 32V50H0Z" fill="#4c8c7b"/><path d="M0 45Q26 31 48 43T76 42V50H0Z" fill="#397365"/></g>` +
      pageLine('M-108-63Q-65-70-19-63', '#8d7b67', 3, .65) +
      pageLine('M-108-46Q-69-53-29-46', '#8d7b67', 3, .65) +
      pageLine('M-108-29Q-77-34-47-29', '#8d7b67', 3, .65),
      [0, 1, 2, 3, 4].map(i => starShape(21 + i * 17, -111 - [0, 3, 5, 6, 6][i], 6.6)).join('') +
      pageLine('M20-80Q57-88 93-80', '#c56348', 4.2, .86) +
      pageLine('M21-61Q61-69 101-61', '#8d7b67', 3, .65) +
      pageLine('M22-43Q58-50 90-43', '#8d7b67', 3, .65) +
      pageLine('M22-25Q47-30 70-25', '#8d7b67', 3, .65)
    ],
    [
      pageLine('M-108-116Q-67-124-23-116', '#594a3d', 5.2) +
      pageLine('M-108-95Q-61-102-19-95', '#d6a13d', 6.2, .9) +
      pageLine('M-109-73Q-67-80-21-73', '#8d7b67', 3, .65) +
      pageLine('M-109-55Q-63-62-25-55', '#8d7b67', 3, .65) +
      pageLine('M-109-37Q-75-43-43-37', '#8d7b67', 3, .65) +
      pageLine('M-109-20Q-81-25-58-20', '#8d7b67', 3, .65),
      pageLine('M20-112Q56-120 98-112', '#594a3d', 5.2) +
      pageLine('M21-90Q58-98 94-90', '#8d7b67', 3, .65) +
      `<g transform="translate(24 -70) rotate(2)"><path d="M0 0H76V42H0Z" fill="#e5b251"/><path d="M0 42Q18 19 38 36T76 28V42Z" fill="#b64f39"/><circle cx="57" cy="13" r="7" fill="#fff1cd"/><path d="M13 13C3 8 5 1 10 2C12 2 13 4 13 6C13 4 14 2 16 2C21 1 23 8 13 13Z" fill="#4f3b33"/></g>`
    ]
  ];
  const leaf = (side, i) => `<path d="${side ? RIGHT : LEFT}" fill="url(#${side ? 'pageRight' : 'pageLeft'})"/>` +
    PAGES[i % 3][side];

  function book(svg) {
    const L = svg.querySelector('.page-l');
    const R = svg.querySelector('.page-r');
    const turn = svg.querySelector('.turn');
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
        const cos = Math.cos(angle), lift = Math.sin(angle) * .32;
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
    [0, 3, '#1e2b56'], [3, 6, '#7886b9'], [6, 9, '#e2ae55'], [9, 12, '#de8166'],
    [12, 15, '#74b6a9'], [15, 18, '#b6cb76'], [18, 21, '#ae6658'], [21, 24, '#655293']
  ];
  const polar = (r, deg) => {
    const a = (deg - 90) * Math.PI / 180;
    return `${f(r * Math.cos(a))} ${f(r * Math.sin(a))}`;
  };
  function donut(rIn, rOut, a0, a1, fill, cls = 'slot') {
    const start = a0 / 24 * 360 + 1.1, end = a1 / 24 * 360 - 1.1;
    return `<path class="${cls}" fill="${fill}" d="M${polar(rOut, start)} A ${rOut} ${rOut} 0 0 1 ${polar(rOut, end)} ` +
      `L${polar(rIn, end)} A ${rIn} ${rIn} 0 0 0 ${polar(rIn, start)}Z"/>`;
  }
  const slotMarkup = SLOTS.map(s => donut(59, 93, s[0], s[1], s[2])).join('');
  const tickMarkup = Array.from({ length: 24 }, (_, i) => {
    const major = i % 6 === 0;
    return `<line x1="${f((major ? 96.3 : 98.3) * Math.cos((i * 15 - 90) * Math.PI / 180))}" ` +
      `y1="${f((major ? 96.3 : 98.3) * Math.sin((i * 15 - 90) * Math.PI / 180))}" ` +
      `x2="${f((major ? 103 : 101.6) * Math.cos((i * 15 - 90) * Math.PI / 180))}" ` +
      `y2="${f((major ? 103 : 101.6) * Math.sin((i * 15 - 90) * Math.PI / 180))}"/>`;
  }).join('');
  function clock(svg) {
    const hand = svg.querySelector('.hand');
    const sliceEls = [...svg.querySelectorAll('.slot')];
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

  /* ── 오브젝트 책장과 창문 ───────────────────────────────────────────── */
  function draw() {
    const vw = innerWidth, vh = innerHeight;
    const aspect = vw / vh;
    const wide = vw >= 1000 && aspect >= 1.2;
    const compact = !wide;
    const headerH = document.querySelector('header').getBoundingClientRect().height || (wide ? 72 : 64);
    const FRAME = 11, PLANK = 5;
    const titlePx = wide ? clamp(vw * .0236, 26, 34) : clamp(vw * .062, 20, 30);
    const sidePad = wide ? clamp(vw * .02, 18, 34) : clamp(vw * .035, 12, 40);
    const contentW = vw - sidePad * 2;
    const contentTop = headerH + (wide ? 16 : 14);
    const instagram = site.instagram || { href: 'https://www.instagram.com/parallax.note/', name: '@parallax.note' };

    // [열 수, 행 수] — 오브젝트가 차지하는 칸의 크기
    const itemSpecs = {
      review: { w: 2, h: 2, family: 'serif', tracking: -.026 },
      planner: { w: 2, h: 2, family: 'sans', tracking: -.018 },
      instagram: { w: 1, h: 2, family: 'sans', tracking: -.015 }
    };

    let cellW, cellH, shelfW, shelfH, shelfTop, visibleRows, sceneH;
    let shelves, shelfByKey, placements;
    let centerL = 0, centerR = 0, centerW = 0, centerMid = vw / 2;
    let deskTop = 0, deskH = 0, deskLeft = 0, deskRight = 0;
    let winTop, winOuterLeft, winOuterW, winOuterH, wx, wy, ww, wh, curtainBand = 0;

    if (wide) {
      // PC: 양옆에 각각 3열 × 10행 책장. 총 60칸. 창문은 작게, 책상은 가운데.
      const towerH = vh - contentTop;
      cellH = Math.floor((towerH - 2 * FRAME) / 10);
      const designW = Math.min(vw, 1600);
      const designLeft = (vw - designW) / 2;
      shelfW = clamp(designW * .205, 250, 330);
      cellW = Math.floor((shelfW - 2 * FRAME) / 3);
      shelfW = 3 * cellW + 2 * FRAME;
      shelfH = 10 * cellH + 2 * FRAME;
      shelfTop = contentTop;
      visibleRows = 10;
      const sideInset = clamp(designW * .02, 16, 34);
      const gap = clamp(designW * .012, 14, 18);
      const leftX = designLeft + sideInset, rightX = vw - designLeft - sideInset - shelfW;
      shelves = [
        { x: leftX, y: shelfTop, w: shelfW, h: shelfH, rows: 10 },
        { x: rightX, y: shelfTop, w: shelfW, h: shelfH, rows: 10 }
      ];
      shelfByKey = { left: shelves[0], right: shelves[1] };
      centerL = leftX + shelfW + gap;
      centerR = rightX - gap;
      centerW = centerR - centerL;
      centerMid = (centerL + centerR) / 2;
      deskH = clamp(vh * .105, 78, 102);
      deskTop = vh - deskH;
      deskLeft = centerL - 8;
      deskRight = centerR + 8;
      curtainBand = clamp(centerW * .04, 16, 30);
      winOuterW = Math.min(centerW - 70, clamp(centerW * .72, 330, 560));
      winOuterH = clamp(winOuterW * .95, 300, 520);
      winTop = contentTop + (deskTop - contentTop - winOuterH) * .45;
      winOuterLeft = centerMid - winOuterW / 2;
      ww = winOuterW - 2 * FRAME;
      wh = winOuterH - 2 * FRAME;
      wx = centerMid - ww / 2;
      wy = winTop + FRAME;
      placements = {
        review: { shelf: 'left', col: 0, row: 3 },
        instagram: { shelf: 'left', col: 2, row: 3 },
        planner: { shelf: 'right', col: 1, row: 3 }
      };
      sceneH = vh;
    } else {
      // 모바일·세로 화면: 위에 창문, 아래에 4열 책장. 최대 15행 = 60칸.
      winOuterW = Math.min(contentW, 900);
      winOuterLeft = (vw - winOuterW) / 2;
      winTop = contentTop;
      wh = clamp(Math.min(vw * .66, vh * .36), 220, 360);
      ww = winOuterW - 2 * FRAME;
      winOuterH = wh + 2 * FRAME;
      wx = winOuterLeft + FRAME;
      wy = winTop + FRAME;
      cellW = clamp((contentW - 2 * FRAME) / 4, 58, 96);
      cellH = Math.round(cellW * .9);
      shelfW = 4 * cellW + 2 * FRAME;
      const shelfX = (vw - shelfW) / 2;
      shelfTop = winTop + winOuterH + clamp(vw * .08, 20, 44);
      placements = {
        review: { shelf: 'single', col: 0, row: 0 },
        planner: { shelf: 'single', col: 2, row: 0 },
        instagram: { shelf: 'single', col: 0, row: 2 }
      };
      const usedRows = Math.max(...Object.entries(placements).map(([id, p]) => p.row + itemSpecs[id].h));
      visibleRows = Math.min(15, Math.max(4, usedRows + 1));
      shelfH = visibleRows * cellH + 2 * FRAME;
      shelves = [{ x: shelfX, y: shelfTop, w: shelfW, h: shelfH, rows: visibleRows }];
      shelfByKey = { single: shelves[0] };
      sceneH = Math.max(vh, Math.ceil(shelfTop + shelfH + 24));
    }

    // 각 오브젝트의 칸, 이름표, 그림이 놓일 높이
    const slots = {};
    for (const id of Object.keys(itemSpecs)) {
      const spec = itemSpecs[id], p = placements[id], sh = shelfByKey[p.shelf];
      const x = sh.x + FRAME + p.col * cellW;
      const y = sh.y + FRAME + p.row * cellH;
      const w = spec.w * cellW, h = spec.h * cellH;
      const bottom = y + h - PLANK;
      const labelBase = compact ? clamp(cellH * .25, 13, 18) : clamp(cellH * .24, 14, 18);
      const label = fitShelfLabel(site[id].name, w - 16, labelBase, spec.tracking);
      const lineH = label.fs * 1.16;
      const lastBaseline = bottom - 7;
      const firstBaseline = lastBaseline - (label.lines.length - 1) * lineH;
      const labelTop = firstBaseline - label.fs * .92;
      slots[id] = {
        x, y, w, h, bottom, cx: x + w / 2, objBase: labelTop - 6,
        family: spec.family,
        label: { ...label, lineH, firstBaseline, lastBaseline, labelTop }
      };
    }

    const pr = wide ? clamp(ww * .085, 40, 66) : clamp(ww * .10, 30, 52);
    const sx = ww * .74, sy = wh * .33;
    const rx = ww * .4, ry = wh * .60;
    const seconds = (new Date().getSeconds() + new Date().getMilliseconds() / 1000).toFixed(2);
    const orbitalX = compact ? 22 : 28;
    const orbitalY = orbitalX + titlePx;
    const orbitalLabel = `<text class="name sky-name" x="${orbitalX}" y="${orbitalY}" font-size="${f(titlePx)}" text-anchor="start">${esc(site.orbital.name)}</text>`;

    // 창밖 별 — ORBITAL 글자가 놓일 왼쪽 위는 비워 둔다.
    let seed = 3327;
    const rand = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296);
    const stars = [];
    for (let i = 0; i < 40; i++) {
      const x = 26 + rand() * (ww - 52);
      const y = 18 + rand() * (wh - 36);
      if (x < Math.min(265, ww * .34) && y < titlePx * 2.35) continue;
      if (Math.hypot(x - sx, y - sy) < pr * 1.9) continue;
      stars.push(`<circle class="star" cx="${f(x)}" cy="${f(y)}" r="${f(.75 + rand() * 1.5)}" ` +
        `style="--dur:${f(3.2 + rand() * 4.2)}s;--delay:-${f(rand() * 7)}s"/>`);
    }
    const extraStars = compact ? '' :
      `<path class="sparkle" d="M${f(ww * .59)} ${f(wh * .12)}v13M${f(ww * .59 - 6.5)} ${f(wh * .12 + 6.5)}h13" fill="none" stroke="#fff2d8" stroke-width="1.6" stroke-linecap="round"/>` +
      `<path class="sparkle" d="M${f(ww * .91)} ${f(wh * .58)}v10M${f(ww * .91 - 5)} ${f(wh * .58 + 5)}h10" fill="none" stroke="#fff2d8" stroke-width="1.4" stroke-linecap="round"/>`;

    const ringBack = `<g transform="rotate(-18)"><ellipse rx="${f(pr * 1.82)}" ry="${f(pr * .42)}" fill="none" stroke="url(#ringGrad)" stroke-width="${f(pr * .085)}" opacity=".55"/><ellipse rx="${f(pr * 1.99)}" ry="${f(pr * .48)}" fill="none" stroke="#fff0d0" stroke-opacity=".2" stroke-width="1.2"/></g>`;
    const ringFront = `<g transform="rotate(-18)"><path d="M${f(-pr * 1.82)} 0 A ${f(pr * 1.82)} ${f(pr * .42)} 0 0 0 ${f(pr * 1.82)} 0" fill="none" stroke="url(#ringGrad)" stroke-width="${f(pr * .095)}" stroke-linecap="round"/></g>`;
    const planet = `<g transform="translate(${f(sx)} ${f(sy)})">
      <circle r="${f(pr * 2.7)}" fill="url(#planetHalo)"/>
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

    const glassLine = `<path d="M${f(ww * .12)} 0H${f(ww * .19)}L${f(ww * .065)} ${f(wh)}H0Z" fill="#fff" opacity=".045"/>` +
      `<path d="M${f(ww * .24)} 0H${f(ww * .255)}L${f(ww * .13)} ${f(wh)}H${f(ww * .115)}Z" fill="#fff" opacity=".035"/>`;
    const latch = `<g transform="translate(${f(ww / 2)} ${f(wh * .53)})"><rect x="-7" y="-24" width="14" height="48" rx="7" fill="url(#latchGrad)"/><circle cy="-9" r="3" fill="#77644d"/><circle cy="10" r="3" fill="#77644d"/></g>`;
    const curtainMarkup = wide ? (() => {
      const cw = curtainBand - 6, cTop = winTop - 4, cH = winOuterH + 18, sxScale = cw / 62;
      const curtain = (x, flip) => `<g transform="translate(${f(x)} ${f(cTop)}) scale(${f(flip * sxScale)} 1)">` +
        `<path d="M0 0H62C68 ${f(cH * .32)} 60 ${f(cH * .62)} 48 ${f(cH + 42)}H6C0 ${f(cH * .62)} 4 ${f(cH * .3)} 0 0Z" fill="url(#curtainGrad)"/>` +
        `<path d="M17 4C22 ${f(cH * .32)} 18 ${f(cH * .62)} 15 ${f(cH + 38)}M39 3C44 ${f(cH * .32)} 39 ${f(cH * .62)} 33 ${f(cH + 40)}" fill="none" stroke="#6d5a48" stroke-opacity=".14" stroke-width="5"/>` +
        `<path d="M10 2C13 ${f(cH * .32)} 10 ${f(cH * .6)} 7 ${f(cH + 34)}" fill="none" stroke="#fffaf0" stroke-opacity=".45" stroke-width="2"/></g>`;
      return `<g pointer-events="none">
        <rect x="${f(winOuterLeft - curtainBand - 4)}" y="${f(winTop - 10)}" width="${f(winOuterW + curtainBand * 2 + 8)}" height="6" rx="3" fill="url(#rodGrad)"/>
        <circle cx="${f(winOuterLeft - curtainBand - 4)}" cy="${f(winTop - 7)}" r="5" fill="#8f6e4c"/>
        <circle cx="${f(winOuterLeft + winOuterW + curtainBand + 4)}" cy="${f(winTop - 7)}" r="5" fill="#8f6e4c"/>
        ${curtain(winOuterLeft - curtainBand + 3, 1)}
        ${curtain(winOuterLeft + winOuterW + curtainBand - 3, -1)}
      </g>`;
    })() : '';

    /* ── shelf backs ── */
    const shelfMarkup = shelves.map(shelf => shelfBackground({ ...shelf, cellW, cellH })).join('');

    /* ── central desk (wide) ── */
    let deskMarkup = '';
    if (wide) {
      const dw = deskRight - deskLeft;
      let grain = '';
      for (let i = 0; i < 8; i++) {
        const gy = deskTop + 14 + rand() * Math.max(10, deskH - 26);
        const gx = deskLeft + rand() * dw * .45;
        const len = dw * (.2 + rand() * .35);
        const bend = 4 + rand() * 7;
        grain += `<path d="M${f(gx)} ${f(gy)} q ${f(len * .25)} ${f(-bend)} ${f(len * .5)} 0 t ${f(len * .5)} 0"/>`;
      }
      deskMarkup = `<rect x="${f(deskLeft)}" y="${f(deskTop)}" width="${f(dw)}" height="${f(deskH)}" fill="url(#deskGrad)"/>
        <rect x="${f(deskLeft)}" y="${f(deskTop)}" width="${f(dw)}" height="3" fill="#fff" opacity=".2"/>
        <rect x="${f(deskLeft)}" y="${f(deskTop + 3)}" width="${f(dw)}" height="1.4" fill="#160b07" opacity=".22"/>
        <g fill="none" stroke="#211009" stroke-opacity=".16" stroke-width="1.1" stroke-linecap="round">${grain}</g>
        ${(() => {
          const drawerW = Math.min(236, dw * .32), drawerH = deskH - 26;
          const drawerX = centerMid - drawerW / 2, drawerY = deskTop + 14;
          return `<g class="desk-drawer">
            <rect x="${f(drawerX)}" y="${f(drawerY)}" width="${f(drawerW)}" height="${f(drawerH)}" rx="5" fill="url(#drawerGrad)" stroke="#170d08" stroke-opacity=".38"/>
            <rect x="${f(drawerX + 2)}" y="${f(drawerY + 2)}" width="${f(drawerW - 4)}" height="${f(drawerH - 4)}" rx="3.5" fill="none" stroke="#fff" stroke-opacity=".13"/>
            <circle cx="${f(centerMid)}" cy="${f(drawerY + drawerH / 2)}" r="4.6" fill="#d5b27a" stroke="#6a4e31" stroke-width="1.2"/>
          </g>`;
        })()}
        <rect x="${f(deskLeft)}" y="${f(deskTop + deskH - 15)}" width="${f(dw)}" height="15" fill="#0e0705" opacity=".08"/>`;
    }

    /* ── book ── */
    const openBook = `<ellipse class="object-shadow" cy="-62" rx="153" ry="13" filter="url(#softBlur)"/>
      <g transform="translate(0 -70)">
        <path d="M-134-12C-92-26-36-22 0-1 36-22 92-26 134-12v9C92-16 36-12 0 8-36-12-92-16-134-3z" fill="url(#bookCover)"/>
        <path d="M-131-2C-90-13-38-10 0 10 38-10 90-13 131-2" fill="none" stroke="#7e2d24" stroke-opacity=".42" stroke-width="2.4"/>
        <path d="${LEFT}" transform="translate(0 5)" fill="#c9b79b"/>
        <path d="${RIGHT}" transform="translate(0 5)" fill="#d0bea2"/>
        <path d="${LEFT}" fill="url(#pageLeft)"/>
        <path d="${RIGHT}" fill="url(#pageRight)"/>
        <path d="M0-127V-3" fill="none" stroke="#8e765b" stroke-opacity=".32" stroke-width="12" filter="url(#softBlur)"/>
        <g class="page-l"></g><g class="page-r"></g>
        <path d="M3-126C5-92 2-64 6-39L12-48L19-35C16-68 12-99 10-126Z" fill="#263c89"/>
        <path d="M3-126C5-92 2-64 6-39" fill="none" stroke="#6c82db" stroke-opacity=".75" stroke-width="1.5"/>
        <path d="M0-128V-3" fill="none" stroke="#fff9eb" stroke-opacity=".38" stroke-width="1.4"/>
        <g class="turn"></g>
      </g>`;
    const bookStack = `<g transform="translate(0 -31)">
      <rect x="-134" y="-36" width="268" height="36" rx="4.5" fill="url(#stackBlue)"/>
      <path d="M-134-7H134" stroke="#e4b765" stroke-width="5"/>
      <path d="M-108-34V-2M92-34V-2" stroke="#f2ebdb" stroke-width="5.5" opacity=".9"/>
      <rect x="-108" y="-64" width="216" height="29" rx="4" fill="url(#stackGold)"/>
      <path d="M-88-63V-36" stroke="#a64933" stroke-width="5.5"/>
      <path d="M-104-60H104" stroke="#fff4d4" stroke-opacity=".48" stroke-width="2"/>
    </g>`;
    const bs = Math.min((slots.review.w - 10) / 306, (slots.review.objBase - slots.review.y - 2) / 192);
    const bookFigure = `<ellipse cy="-2" rx="130" ry="7" fill="#080403" opacity=".35" filter="url(#softBlur)"/>
      <g class="lift"><g transform="translate(0 31)">${bookStack}${openBook}</g></g>`;
    const bookMarkup = `<g transform="translate(${f(slots.review.cx)} ${f(slots.review.objBase)}) scale(${f(bs)})">${bookFigure}</g>`;

    /* ── clock ── */
    const clockFigure = `<ellipse class="object-shadow" cy="-5" rx="100" ry="10" filter="url(#softBlur)"/>
      <path d="M-54 0L-37-42Q-35-49-26-49H26Q35-49 37-42L54 0Z" fill="url(#clockBase)"/>
      <path d="M-43-3H43" stroke="#c6a166" stroke-opacity=".5" stroke-width="1.4"/>
      <g transform="translate(0 -126)">
        <circle r="117" fill="#071327" opacity=".25" filter="url(#softBlur)"/>
        <circle r="112" fill="url(#clockOuter)"/>
        <circle r="111" fill="none" stroke="url(#clockRim)" stroke-width="2" opacity=".7"/>
        <circle r="103" fill="url(#clockFace)"/>
        <circle r="103" fill="none" stroke="#5d4b3d" stroke-opacity=".15" stroke-width="2"/>
        ${slotMarkup}
        <g fill="none" stroke="#273048" stroke-linecap="round" opacity=".68">${tickMarkup}</g>
        <circle r="56" fill="url(#clockCenter)"/>
        <circle r="56" fill="none" stroke="#f9f1e2" stroke-opacity=".2" stroke-width="1.2"/>
        <path class="sec" style="animation-delay:-${seconds}s" d="M0 15V-80" fill="none" stroke="#da6b4c" stroke-width="1.7" stroke-linecap="round"/>
        <g class="hand"><path d="M-4.2 15L-4-59L-9-59L0-84L9-59L4-59L4.2 15Z" fill="#1c2a43"/><circle cy="-76" r="5.3" fill="#d7e77a" stroke="#1c2a43" stroke-width="2"/></g>
        <circle r="16" fill="#1a2942"/><circle r="6.2" fill="#d7e77a"/>
        <path d="M-80-44A91 91 0 0 1 -27-94" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2.4" stroke-linecap="round"/>
      </g>`;
    const cs = Math.min((slots.planner.w - 10) / 238, (slots.planner.objBase - slots.planner.y - 2) / 244);
    const clockMarkup = `<g transform="translate(${f(slots.planner.cx)} ${f(slots.planner.objBase)}) scale(${f(cs)})"><g class="lift">${clockFigure}</g></g>`;

    /* ── phone ── */
    const phoneFigure = `<ellipse class="phone-halo" cy="-104" rx="70" ry="120" fill="url(#phoneHalo)"/>
      <ellipse cy="3" rx="42" ry="5" fill="#080403" opacity=".32" filter="url(#softBlur)"/>
      <g class="lift">
        <rect x="-50" y="-205" width="100" height="205" rx="18" fill="url(#phoneBody)"/>
        <rect x="-49" y="-204" width="98" height="203" rx="17.5" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="1.2"/>
        <rect x="-43" y="-198" width="86" height="188" rx="12" fill="url(#phoneScreen)"/>
        <rect x="-43" y="-198" width="86" height="188" rx="12" fill="url(#phoneScreenShade)"/>
        <rect x="-17" y="-193" width="34" height="6" rx="3" fill="#101321" opacity=".9"/>
        <g class="phone-camera" fill="none" stroke="#fffaf3" stroke-width="3.4">
          <rect x="-18" y="-148" width="36" height="36" rx="9.5"/><circle cy="-130" r="8.2"/><circle cx="8" cy="-140" r="2.3" fill="#fffaf3" stroke="none"/>
        </g>
        <path d="M-43-115L-18-198H-4L-43-71Z" fill="#fff" opacity=".07"/>
        <path d="M-30-15H30" stroke="#fff" stroke-opacity=".55" stroke-width="2.4" stroke-linecap="round"/>
      </g>`;
    // 살짝 기울인 휴대폰의 회전된 경계까지 칸 안에 들어오도록 계산한다.
    const phoneTilt = 4 * Math.PI / 180;
    const phoneBoxW = 100 * Math.cos(phoneTilt) + 205 * Math.sin(phoneTilt);
    const phoneBoxH = 205 * Math.cos(phoneTilt) + 100 * Math.sin(phoneTilt);
    const ps = Math.min((slots.instagram.w - 6) / phoneBoxW, (slots.instagram.objBase - slots.instagram.y - 4) / phoneBoxH);
    const phoneBase = slots.instagram.objBase - 2 - 50 * Math.sin(phoneTilt) * ps;
    const phoneMarkup = `<g transform="translate(${f(slots.instagram.cx)} ${f(phoneBase)}) rotate(-4) scale(${f(ps)})">${phoneFigure}</g>`;

    /* ── labels & anchors ── */
    const shelfLabel = (id) => {
      const s = slots[id], l = s.label;
      return `<text class="name shelf-name shelf-name--${s.family}" x="${f(s.cx)}" y="${f(l.firstBaseline)}" font-size="${f(l.fs)}" text-anchor="middle">` +
        l.lines.map((line, i) => `<tspan x="${f(s.cx)}" dy="${i ? f(l.lineH) : 0}">${esc(line)}</tspan>`).join('') + '</text>';
    };
    const slotHit = s => `<rect x="${f(s.x)}" y="${f(s.y)}" width="${f(s.w)}" height="${f(s.h)}" rx="10" fill="transparent"/>`;
    const slotRing = s => `<rect class="ring" x="${f(s.x + 4)}" y="${f(s.y + 4)}" width="${f(s.w - 8)}" height="${f(s.h - 8)}" rx="11"/>`;
    const slotHalo = s => `<ellipse cx="${f(s.cx)}" cy="${f(s.y + s.h * .4)}" rx="${f(s.w * .48)}" ry="${f(s.h * .34)}" fill="url(#shelfSpot)" pointer-events="none"/>`;

    const bookAnchor = `<a class="desk-book" data-site="review" href="${site.review.href}" aria-label="${esc(site.review.name)}">
      ${slotHit(slots.review)}${slotHalo(slots.review)}${bookMarkup}${shelfLabel('review')}${slotRing(slots.review)}
    </a>`;
    const plannerAnchor = `<a class="desk-planner" data-site="planner" href="${site.planner.href}" aria-label="${esc(site.planner.name)}">
      ${slotHit(slots.planner)}${slotHalo(slots.planner)}${clockMarkup}${shelfLabel('planner')}${slotRing(slots.planner)}
    </a>`;
    const phoneAnchor = `<a class="instagram-phone" data-site="instagram" href="${esc(instagram.href)}" target="_blank" rel="noopener noreferrer" aria-label="북스타그램 ${esc(instagram.name)} (새 창)">
      ${slotHit(slots.instagram)}${slotHalo(slots.instagram)}${phoneMarkup}${shelfLabel('instagram')}${slotRing(slots.instagram)}
    </a>`;

    /* ── lamp & mug on the central desk (wide only) ── */
    let lampMarkup = '', mugMarkup = '', glowMarkup = '', lampX = 0, mugX = 0;
    if (wide) {
      const lampScale = clamp(centerW / 755, .7, 1);
      lampX = centerL + 100 * lampScale;
      mugX = centerMid + centerW * .24;
      glowMarkup = `<ellipse class="glow" cx="${f(lampX + 126 * lampScale)}" cy="${f(deskTop + 9 * lampScale)}" rx="${f(Math.min(250, centerW * .3) * lampScale)}" ry="${f(18 * lampScale)}" fill="#ffdc98" opacity=".18" filter="url(#poolBlur)"/>
        <circle class="glow" cx="${f(lampX + 120 * lampScale)}" cy="${f(deskTop - 245 * lampScale)}" r="${f(360 * lampScale)}" fill="url(#lampHalo)"/>`;
      lampMarkup = `<g class="lamp" role="button" tabindex="0" aria-label="스탠드 켜고 끄기" aria-pressed="false" transform="translate(${f(lampX)} ${f(deskTop)}) scale(${f(lampScale)})">
        <rect x="-66" y="-28" width="138" height="38" rx="16" fill="transparent"/>
        <circle cx="41" cy="-244" r="74" fill="transparent"/>
        <ellipse class="object-shadow" cy="4" rx="72" ry="7" filter="url(#softBlur)"/>
        <path d="M-57 1Q-57-10-42-10H36Q53-10 56 1Z" fill="url(#lampGreen)"/>
        <ellipse cy="-9.5" rx="28" ry="3.2" fill="#fff" opacity=".12"/>
        <path d="M8-12L-17-130" fill="none" stroke="url(#brass)" stroke-width="7.5" stroke-linecap="round"/>
        <path d="M-17-130L49-244" fill="none" stroke="url(#brass)" stroke-width="6.2" stroke-linecap="round"/>
        <circle cx="8" cy="-12" r="8.2" fill="#b88d51"/>
        <circle cx="-17" cy="-130" r="8.2" fill="#c49b5c" stroke="#7e5b34" stroke-width="1.8"/>
        <g transform="translate(49 -244) rotate(-36)">
          <path class="glow beam" d="M-54 46H54L180 378H-166Z" fill="url(#beam)" filter="url(#beamBlur)"/>
          <circle class="glow" cy="46" r="58" fill="url(#lampHalo)"/>
          <circle class="bulb-glow" cy="47" r="42" fill="#ffd88c"/>
          <path d="M-38-10Q0-27 38-10L59 44H-59Z" fill="url(#shadeGreen)"/>
          <path d="M-31-9Q0-22 31-9" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="1.6"/>
          <ellipse cy="44" rx="59" ry="9" fill="#203a33"/>
          <ellipse class="bulb" cy="44" rx="51" ry="6.5" fill="#f5e4b9"/>
          <rect x="-4.5" y="-27" width="9" height="12" rx="3" fill="#c9a369"/>
          <circle cy="-30" r="4.4" fill="#d8b77e"/>
        </g>
        <rect class="ring" x="-110" y="-322" width="270" height="330" rx="20"/>
      </g>`;
      mugMarkup = `<g pointer-events="none" transform="translate(${f(mugX)} ${f(deskTop)})">
        <ellipse class="object-shadow" cy="2" rx="48" ry="6" filter="url(#softBlur)"/>
        <g class="steam" fill="none" stroke="#fffaf0" stroke-width="4.5" stroke-linecap="round">
          <path d="M-11-72Q-21-86-11-98T-11-121"/><path d="M11-72Q1-86 11-98T11-121"/><path d="M0-72Q-9-83 0-94T0-112" opacity=".55"/>
        </g>
        <path d="M34-46Q62-46 57-28T31-15" fill="none" stroke="#f5efe3" stroke-width="8"/>
        <path d="M-33-60H33V-13Q33 0 20 0H-20Q-33 0-33-13Z" fill="url(#mugGrad)"/>
        <path d="M-33-60H-19V0H-20Q-33 0-33-13Z" fill="#000" opacity=".07"/>
        <ellipse cy="-60" rx="33" ry="7" fill="#fffdf5"/><ellipse cy="-60" rx="27" ry="4.6" fill="#5a3829"/>
      </g>`;
    }

    /* ── window, shelves, desk, objects ── */
    svg.setAttribute('viewBox', `0 0 ${f(vw)} ${f(sceneH)}`);
    svg.style.height = `${sceneH}px`;
    svg.innerHTML = `<defs>
      <linearGradient id="sky" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sky1)"/><stop offset="1" style="stop-color:var(--sky2)"/></linearGradient>
      <linearGradient id="wallGrad" x2="0" y2="1"><stop offset="0" style="stop-color:var(--wall1)"/><stop offset="1" style="stop-color:var(--wall2)"/></linearGradient>
      <radialGradient id="wallGlow" cx="50%" cy="38%" r="65%"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".58" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <linearGradient id="deskGrad" x2="0" y2="1"><stop offset="0" style="stop-color:var(--desk1)"/><stop offset="1" style="stop-color:var(--desk2)"/></linearGradient>
      <linearGradient id="drawerGrad" x2="0" y2="1"><stop offset="0" stop-color="#8d694a"/><stop offset=".52" stop-color="#79583f"/><stop offset="1" stop-color="#654633"/></linearGradient>
      <linearGradient id="frameGrad" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset=".48" stop-color="#f3ecdd"/><stop offset="1" stop-color="#d9cebb"/></linearGradient>
      <linearGradient id="sillGrad" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#d9cdb9"/></linearGradient>
      <linearGradient id="curtainGrad" x1="0" x2="1"><stop offset="0" stop-color="#e6ddce"/><stop offset=".46" stop-color="#fbf5e9"/><stop offset="1" stop-color="#d7cdba"/></linearGradient>
      <linearGradient id="rodGrad" x2="0" y2="1"><stop offset="0" stop-color="#9b7650"/><stop offset="1" stop-color="#5d432e"/></linearGradient>
      <linearGradient id="latchGrad" x1="0" x2="1"><stop offset="0" stop-color="#d2b27c"/><stop offset=".5" stop-color="#f3dbae"/><stop offset="1" stop-color="#a78555"/></linearGradient>
      <linearGradient id="shelfFrame" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b6749"/><stop offset=".5" stop-color="#694a35"/><stop offset="1" stop-color="#4c3426"/></linearGradient>
      <linearGradient id="shelfBack" x2="0" y2="1"><stop offset="0" stop-color="#33261f"/><stop offset="1" stop-color="#433027"/></linearGradient>
      <linearGradient id="shelfPlank" x2="0" y2="1"><stop offset="0" stop-color="#b58c65"/><stop offset=".5" stop-color="#805d43"/><stop offset="1" stop-color="#4c3426"/></linearGradient>
      <radialGradient id="shelfSpot"><stop offset="0" stop-color="#ffe6ad" stop-opacity=".16"/><stop offset=".6" stop-color="#c79464" stop-opacity=".06"/><stop offset="1" stop-color="#8b5b3b" stop-opacity="0"/></radialGradient>
      <radialGradient id="planetFill" cx="32%" cy="25%" r="82%"><stop offset="0" stop-color="#ffe3a8"/><stop offset=".27" stop-color="#f5a25c"/><stop offset=".58" stop-color="#d96750"/><stop offset=".82" stop-color="#893b65"/><stop offset="1" stop-color="#302143"/></radialGradient>
      <radialGradient id="planetShade" cx="72%" cy="76%" r="72%"><stop offset=".34" stop-color="#080b22" stop-opacity="0"/><stop offset="1" stop-color="#080b22" stop-opacity=".72"/></radialGradient>
      <radialGradient id="planetHalo"><stop offset="0" stop-color="#ffc276" stop-opacity=".27"/><stop offset=".48" stop-color="#a983ff" stop-opacity=".1"/><stop offset="1" stop-color="#7589ff" stop-opacity="0"/></radialGradient>
      <radialGradient id="nebulaA"><stop offset="0" stop-color="#7a83ff" stop-opacity=".26"/><stop offset=".55" stop-color="#565aaf" stop-opacity=".08"/><stop offset="1" stop-color="#0c1230" stop-opacity="0"/></radialGradient>
      <radialGradient id="nebulaB"><stop offset="0" stop-color="#e08d87" stop-opacity=".16"/><stop offset="1" stop-color="#8c599a" stop-opacity="0"/></radialGradient>
      <linearGradient id="ringGrad" x1="0" x2="1"><stop offset="0" stop-color="#ffe9c2" stop-opacity=".12"/><stop offset=".3" stop-color="#ffe8be"/><stop offset=".72" stop-color="#ffd298"/><stop offset="1" stop-color="#e7a26b" stop-opacity=".22"/></linearGradient>
      <clipPath id="planetClip"><circle r="${f(pr)}"/></clipPath>
      <clipPath id="pane"><rect width="${f(ww)}" height="${f(wh)}" rx="2"/></clipPath>
      <linearGradient id="trailGrad" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#bcd4ff" stop-opacity=".08"/><stop offset=".48" stop-color="#fff3d9" stop-opacity=".64"/><stop offset="1" stop-color="#fff8e7" stop-opacity=".26"/></linearGradient>
      <linearGradient id="rocketHull" x1="0" x2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset=".55" stop-color="#f7ead6"/><stop offset="1" stop-color="#bdb8b0"/></linearGradient>
      <linearGradient id="beam" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#ffe8ad" stop-opacity=".36"/><stop offset=".55" stop-color="#ffe3a0" stop-opacity=".14"/><stop offset="1" stop-color="#ffe3a0" stop-opacity=".02"/></linearGradient>
      <radialGradient id="lampHalo"><stop offset="0" stop-color="#ffe3a0" stop-opacity=".55"/><stop offset=".5" stop-color="#ffd98e" stop-opacity=".18"/><stop offset="1" stop-color="#ffd98e" stop-opacity="0"/></radialGradient>
      <linearGradient id="lampGreen" x1="0" x2="1"><stop offset="0" stop-color="#31584c"/><stop offset=".48" stop-color="#23463d"/><stop offset="1" stop-color="#152e2b"/></linearGradient>
      <linearGradient id="shadeGreen" x1="0" x2="1"><stop offset="0" stop-color="#365f52"/><stop offset=".45" stop-color="#2a4f44"/><stop offset="1" stop-color="#17332f"/></linearGradient>
      <linearGradient id="brass" x1="0" x2="1"><stop offset="0" stop-color="#e0bc80"/><stop offset=".42" stop-color="#b58a51"/><stop offset="1" stop-color="#765532"/></linearGradient>
      <linearGradient id="bookCover" x1="0" x2="1"><stop offset="0" stop-color="#b84a35"/><stop offset=".5" stop-color="#d05b40"/><stop offset="1" stop-color="#a63d30"/></linearGradient>
      <linearGradient id="pageLeft" x1="0" x2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset=".68" stop-color="#f5ead8"/><stop offset="1" stop-color="#d5c2a5"/></linearGradient>
      <linearGradient id="pageRight" x1="1" x2="0"><stop offset="0" stop-color="#fffaf0"/><stop offset=".7" stop-color="#f3e7d2"/><stop offset="1" stop-color="#d5c1a3"/></linearGradient>
      <radialGradient id="clockOuter" cx="34%" cy="24%" r="85%"><stop offset="0" stop-color="#46627e"/><stop offset=".45" stop-color="#253750"/><stop offset="1" stop-color="#0e1c33"/></radialGradient>
      <linearGradient id="clockRim" x1="0" x2="1"><stop offset="0" stop-color="#e0bd7b"/><stop offset=".45" stop-color="#b38a50"/><stop offset="1" stop-color="#765b36"/></linearGradient>
      <radialGradient id="clockFace" cx="35%" cy="25%" r="90%"><stop offset="0" stop-color="#fffdf5"/><stop offset=".65" stop-color="#f6efe0"/><stop offset="1" stop-color="#d7cebd"/></radialGradient>
      <radialGradient id="clockCenter" cx="34%" cy="26%" r="85%"><stop offset="0" stop-color="#2e405c"/><stop offset="1" stop-color="#131f35"/></radialGradient>
      <linearGradient id="clockBase" x1="0" x2="1"><stop offset="0" stop-color="#31465f"/><stop offset=".45" stop-color="#1c2c44"/><stop offset="1" stop-color="#0c182b"/></linearGradient>
      <radialGradient id="vignette" cx="50%" cy="46%" r="76%"><stop offset=".55" stop-color="#02060b" stop-opacity="0"/><stop offset="1" stop-color="#02060b" stop-opacity=".28"/></radialGradient>
      <filter id="softBlur" x="-60%" y="-120%" width="220%" height="340%"><feGaussianBlur stdDeviation="5"/></filter>
      <filter id="poolBlur" x="-40%" y="-300%" width="180%" height="700%"><feGaussianBlur stdDeviation="15"/></filter>
      <filter id="beamBlur" x="-35%" y="-20%" width="170%" height="150%"><feGaussianBlur stdDeviation="11"/></filter>
    </defs>

    <rect width="${f(vw)}" height="${f(sceneH)}" fill="url(#wallGrad)"/>
    <rect width="${f(vw)}" height="${f(sceneH)}" fill="url(#wallGlow)"/>
    <rect width="${f(vw)}" height="${f(sceneH)}" fill="url(#vignette)"/>

    ${shelfMarkup}
    ${deskMarkup}

    <a class="sky" data-site="orbital" href="${site.orbital.href}" aria-label="${esc(site.orbital.name)}">
      <g transform="translate(${f(wx)} ${f(wy)})">
        <rect x="${f(-FRAME + 5)}" y="${f(-FRAME + 9)}" width="${f(ww + FRAME * 2)}" height="${f(wh + FRAME * 2)}" rx="${FRAME + 3}" fill="#081019" opacity=".25" filter="url(#softBlur)"/>
        <rect x="${-FRAME}" y="${-FRAME}" width="${f(ww + FRAME * 2)}" height="${f(wh + FRAME * 2)}" rx="5" fill="url(#frameGrad)"/>
        <rect x="${-FRAME}" y="${-FRAME}" width="${f(ww + FRAME * 2)}" height="${f(wh + FRAME * 2)}" rx="5" fill="none" stroke="#fffaf0" stroke-opacity=".32" stroke-width="1.2"/>
        <g clip-path="url(#pane)">
          <rect width="${f(ww)}" height="${f(wh)}" fill="url(#sky)"/>
          <g class="nebula"><circle cx="${f(ww * .26)}" cy="${f(wh * .36)}" r="${f(ww * .42)}" fill="url(#nebulaA)"/><circle cx="${f(ww * .8)}" cy="${f(wh * .72)}" r="${f(ww * .27)}" fill="url(#nebulaB)"/></g>
          <g class="stars" fill="#fff6e6" style="opacity:var(--star)">${stars.join('')}${extraStars}</g>
          ${planet}
          <g class="lift">
            <path class="trail" fill="url(#trailGrad)" opacity=".7"/>
            <g class="rocket">
              <g class="thrust"><path class="flame-outer" d="M-9 28Q-11 46-5 55Q0 64 0 69Q3 54 8 43L9 28Z" fill="#ff9f4c" opacity=".86"/><path class="flame" d="M-5 28Q-4 43 0 52Q4 41 5 28Z" fill="#fff2ad"/></g>
              <path d="M-15-2L-33 32Q-17 26-11 16Z" fill="#a83c2c"/><path d="M15-2L33 32Q17 26 11 16Z" fill="#d05a33"/>
              <path d="M0-69C23-46 24-3 14 27Q7 34 0 33Q-7 34-14 27C-24-3-23-46 0-69Z" fill="url(#rocketHull)"/>
              <path d="M0-69C13-53 18-31 14 26Q8 32 0 32Z" fill="#8a8c8c" opacity=".2"/>
              <path d="M0-69C9-58 14-46 17-33Q0-41-17-33C-14-46-9-58 0-69Z" fill="#df5b3a"/>
              <path d="M-16 22Q0 15 16 22L12 33Q0 38-12 33Z" fill="#1e3b51"/>
              <circle cy="-11" r="10.2" fill="#162d45" stroke="#d3e4d8" stroke-width="2.4"/><circle cx="-2.5" cy="-13" r="3" fill="#bdebe3" opacity=".86"/>
              <path d="M-10-30Q0-36 10-30" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.5" stroke-linecap="round"/>
            </g>
          </g>
          ${glassLine}
          ${orbitalLabel}
          <rect x="${f(ww / 2 - FRAME * .5)}" y="0" width="${FRAME}" height="${f(wh)}" fill="url(#frameGrad)"/>
          <rect x="${f(ww / 2 - FRAME * .5 - 4)}" y="0" width="4" height="${f(wh)}" fill="#061124" opacity=".11"/>
        </g>
        ${latch}
        <rect x="${f(-FRAME - 14)}" y="${f(wh + FRAME - 3)}" width="${f(ww + FRAME * 2 + 28)}" height="11" rx="4" fill="url(#sillGrad)"/>
        <rect x="${f(-FRAME - 14)}" y="${f(wh + FRAME + 8)}" width="${f(ww + FRAME * 2 + 28)}" height="3" rx="1.5" fill="#061019" opacity=".22"/>
        <rect class="ring" x="${-FRAME - 5}" y="${-FRAME - 5}" width="${f(ww + FRAME * 2 + 10)}" height="${f(wh + FRAME * 2 + 10)}" rx="8"/>
      </g>
    </a>

    ${curtainMarkup}
    ${wide ? `<g class="sky-ring" transform="translate(${f(wx)} ${f(wy)})" pointer-events="none"><rect class="ring" x="${-FRAME - 5}" y="${-FRAME - 5}" width="${f(ww + FRAME * 2 + 10)}" height="${f(wh + FRAME * 2 + 10)}" rx="8"/></g>` : ''}
    ${glowMarkup}
    ${bookAnchor}
    ${plannerAnchor}
    ${phoneAnchor}
    ${mugMarkup}
    ${lampMarkup}
    <rect width="${f(vw)}" height="${f(sceneH)}" fill="url(#vignette)" pointer-events="none"/>
  `;

    const extraDefs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    extraDefs.innerHTML = `<linearGradient id="stackBlue" x1="0" x2="1"><stop offset="0" stop-color="#315e7a"/><stop offset="1" stop-color="#1c4059"/></linearGradient>
      <linearGradient id="stackGold" x1="0" x2="1"><stop offset="0" stop-color="#e8ba62"/><stop offset="1" stop-color="#c68d3c"/></linearGradient>
      <linearGradient id="mugGrad" x1="0" x2="1"><stop offset="0" stop-color="#fffdf6"/><stop offset=".58" stop-color="#f1ebdf"/><stop offset="1" stop-color="#cfc6b5"/></linearGradient>
      <linearGradient id="phoneBody" x1="0" x2="1"><stop offset="0" stop-color="#3b465c"/><stop offset=".45" stop-color="#1d2538"/><stop offset="1" stop-color="#0d1322"/></linearGradient>
      <linearGradient id="phoneScreen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffc45c"/><stop offset=".34" stop-color="#ef6657"/><stop offset=".67" stop-color="#c3419b"/><stop offset="1" stop-color="#5c49d8"/></linearGradient>
      <linearGradient id="phoneScreenShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#17112e" stop-opacity="0"/><stop offset=".55" stop-color="#17112e" stop-opacity=".06"/><stop offset="1" stop-color="#17112e" stop-opacity=".64"/></linearGradient>
      <radialGradient id="phoneHalo"><stop offset="0" stop-color="#f57578" stop-opacity=".34"/><stop offset=".55" stop-color="#b455c8" stop-opacity=".12"/><stop offset="1" stop-color="#755adf" stop-opacity="0"/></radialGradient>`;
    svg.prepend(extraDefs);

    const clockNode = clock(svg);
    const playBook = book(svg);
    const lamp = svg.querySelector('.lamp');
    if (lamp) {
      const flip = () => {
        lampByHand = !svg.classList.contains('lit');
        light();
      };
      lamp.onclick = flip;
      lamp.onkeydown = e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          flip();
        }
      };
    }

    const shipScale = wide ? clamp(ww * .00138, .72, 1.04) : clamp(ww * .00195, .58, .88);
    deskMotion.start(svg, { rx, ry, sx, sy, ww, wh, shipScale, playBook, clock: clockNode, room: 110 });
    light();
  }


  document.body.append(svg);
  root.classList.add('drawn');
  draw();

  let resizeFrame = 0;
  addEventListener('resize', () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(draw);
  });
  setInterval(light, 20000);
  addEventListener('visibilitychange', () => { if (!document.hidden) light(); });
})();
