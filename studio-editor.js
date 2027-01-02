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

  // ── 1-A) 책장 옆면 이스터에그 포스트잇 (떼어지며 중앙 확대 → 닫으면 원래 자리로 다시 붙음) ──
  const postitModal = document.getElementById('ownerPostitModal');
  const postitCard = document.getElementById('ownerPostitCard');
  const postitCloseBtn = document.getElementById('opCloseBtn');
  const postitViewEl = document.getElementById('opView');
  const postitTitleEl = document.getElementById('opTitle');
  const postitBodyEl = document.getElementById('opBody');
  const postitSignEl = document.getElementById('opSign');
  const postitEditBtn = document.getElementById('opEditBtn');
  const postitForm = document.getElementById('opForm');
  const postitEditTitle = document.getElementById('opEditTitle');
  const postitEditBody = document.getElementById('opEditBody');
  const postitEditSign = document.getElementById('opEditSign');
  const postitEditStatus = document.getElementById('opEditStatus');
  const postitCancelEditBtn = document.getElementById('opCancelEditBtn');
  const postitSaveBtn = document.getElementById('opSaveBtn');
  let postitAnimRunning = false;
  let postitEditing = false;

  function getWallPostitEl() {
    const svgEl = desk && desk.getSvg ? desk.getSvg() : document.getElementById('desk');
    return svgEl ? svgEl.querySelector('.owner-postit') : null;
  }

  function renderOwnerPostitContent() {
    const data = (desk && desk.getOwnerPostit)
      ? desk.getOwnerPostit()
      : { title: '발견해 주셔서 감사합니다!', body: '', sign: '— 락락' };
    if (postitTitleEl) postitTitleEl.textContent = data.title || '발견해 주셔서 감사합니다!';
    if (postitBodyEl) postitBodyEl.textContent = data.body || '';
    if (postitSignEl) postitSignEl.textContent = data.sign || '— 락락';
    const isOwner = Boolean(auth && auth.isOwner && auth.isOwner());
    if (postitEditBtn) postitEditBtn.hidden = !isOwner;
  }

  function setPostitEditMode(on) {
    postitEditing = Boolean(on);
    if (postitViewEl) postitViewEl.hidden = postitEditing;
    if (postitForm) postitForm.hidden = !postitEditing;
    if (postitEditStatus) {
      postitEditStatus.textContent = '';
      postitEditStatus.classList.remove('is-error');
    }
    if (postitEditing) {
      const data = (desk && desk.getOwnerPostit) ? desk.getOwnerPostit() : { title: '', body: '', sign: '— 락락' };
      if (postitEditTitle) postitEditTitle.value = data.title || '';
      if (postitEditBody) postitEditBody.value = data.body || '';
      if (postitEditSign) postitEditSign.value = data.sign || '— 락락';
      setTimeout(() => { if (postitEditBody) postitEditBody.focus(); }, 30);
    }
  }

  function openOwnerPostit(anchorEl, startInEdit = false) {
    if (!postitModal || !postitCard || postitAnimRunning) return;
    const wallEl = anchorEl || getWallPostitEl();
    const srcRect = wallEl ? wallEl.getBoundingClientRect() : null;

    renderOwnerPostitContent();
    setPostitEditMode(Boolean(startInEdit && auth && auth.isOwner && auth.isOwner()));
    postitAnimRunning = true;

    if (wallEl) {
      wallEl.classList.remove('is-restuck');
      wallEl.classList.add('is-peeled');
    }

    postitCard.classList.add('is-turning');
    postitModal.hidden = false;
    postitModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('gb-open');

    const dstRect = postitCard.getBoundingClientRect();
    requestAnimationFrame(() => postitModal.classList.add('is-open'));

    if (srcRect && srcRect.width > 0 && dstRect.width > 0 && typeof postitCard.animate === 'function') {
      const dx = (srcRect.left + srcRect.width / 2) - (dstRect.left + dstRect.width / 2);
      const dy = (srcRect.top + srcRect.height / 2) - (dstRect.top + dstRect.height / 2);
      const sc = Math.max(0.11, Math.min(0.22, srcRect.height / dstRect.height));
      const fromRight = srcRect.left > innerWidth * 0.5;
      const pullX = fromRight ? -18 : 18;
      const startYaw = fromRight ? -24 : 24;

      const anim = postitCard.animate([
        {
          transform: `translate3d(${dx}px, ${dy}px, 0px) scale(${sc}) rotateY(${startYaw}deg) rotateZ(${fromRight ? 3 : -3}deg)`,
          opacity: 0.9,
          boxShadow: '0 4px 10px rgba(4,9,14,.24)'
        },
        {
          transform: `translate3d(${dx * 0.35 + pullX}px, ${dy * 0.35 - 10}px, 0px) scale(0.76) rotateY(${startYaw * 0.35}deg) rotateZ(${fromRight ? -1.8 : 0.8}deg)`,
          opacity: 1,
          boxShadow: '0 30px 62px rgba(4,9,14,.40)',
          offset: 0.48
        },
        {
          transform: 'translate3d(0px, 0px, 0px) scale(1) rotateY(0deg) rotateZ(-1deg)',
          opacity: 1,
          boxShadow: '0 26px 58px rgba(4,9,14,.46), 0 4px 14px rgba(4,9,14,.20)'
        }
      ], {
        duration: 480,
        easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
        fill: 'none'
      });
      setTimeout(() => postitCard.classList.remove('is-turning'), 160);
      anim.onfinish = () => {
        postitCard.classList.remove('is-turning');
        postitAnimRunning = false;
        if (!postitEditing && postitCloseBtn) postitCloseBtn.focus();
      };
      anim.oncancel = () => {
        postitCard.classList.remove('is-turning');
        postitAnimRunning = false;
      };
    } else {
      postitCard.classList.remove('is-turning');
      postitAnimRunning = false;
      setTimeout(() => { if (!postitEditing && postitCloseBtn) postitCloseBtn.focus(); }, 60);
    }
  }

  function closeOwnerPostit() {
    if (!postitModal || !postitCard || postitModal.hidden || postitAnimRunning) return;
    postitAnimRunning = true;
    setPostitEditMode(false);

    const wallEl = getWallPostitEl();
    const srcRect = wallEl ? wallEl.getBoundingClientRect() : null;
    const dstRect = postitCard.getBoundingClientRect();

    postitCard.classList.add('is-turning');
    postitModal.classList.remove('is-open');
    postitModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('gb-open');

    const finishStickBack = () => {
      postitModal.hidden = true;
      postitCard.classList.remove('is-turning');
      postitAnimRunning = false;
      const latestWall = getWallPostitEl();
      if (latestWall) {
        latestWall.classList.remove('is-peeled');
        latestWall.classList.add('is-restuck');
        setTimeout(() => latestWall.classList.remove('is-restuck'), 380);
      }
    };

    if (srcRect && srcRect.width > 0 && dstRect.width > 0 && typeof postitCard.animate === 'function') {
      const dx = (srcRect.left + srcRect.width / 2) - (dstRect.left + dstRect.width / 2);
      const dy = (srcRect.top + srcRect.height / 2) - (dstRect.top + dstRect.height / 2);
      const sc = Math.max(0.11, Math.min(0.22, srcRect.height / dstRect.height));
      const toRight = srcRect.left > innerWidth * 0.5;
      const endYaw = toRight ? -24 : 24;

      const anim = postitCard.animate([
        {
          transform: 'translate3d(0px, 0px, 0px) scale(1) rotateY(0deg) rotateZ(-1deg)',
          opacity: 1,
          boxShadow: '0 26px 58px rgba(4,9,14,.46)'
        },
        {
          transform: `translate3d(${dx * 0.55}px, ${dy * 0.55 - 8}px, 0px) scale(0.52) rotateY(${endYaw * 0.5}deg) rotateZ(${toRight ? 1.5 : -1.5}deg)`,
          opacity: 0.96,
          boxShadow: '0 16px 32px rgba(4,9,14,.28)',
          offset: 0.52
        },
        {
          transform: `translate3d(${dx}px, ${dy}px, 0px) scale(${sc}) rotateY(${endYaw}deg) rotateZ(${toRight ? 3 : -3}deg)`,
          opacity: 0.55,
          boxShadow: '0 3px 8px rgba(4,9,14,.18)'
        }
      ], {
        duration: 380,
        easing: 'cubic-bezier(0.32, 0, 0.2, 1)',
        fill: 'forwards'
      });
      anim.onfinish = () => {
        finishStickBack();
        anim.cancel();
      };
      anim.oncancel = () => {
        if (!postitModal.hidden) finishStickBack();
      };
    } else {
      setTimeout(finishStickBack, 200);
    }
  }

  window.openOwnerPostit = openOwnerPostit;
  if (postitCloseBtn) postitCloseBtn.addEventListener('click', closeOwnerPostit);
  if (postitModal) {
    postitModal.addEventListener('click', e => {
      if (e.target === postitModal) closeOwnerPostit();
    });
  }
  if (postitEditBtn) {
    postitEditBtn.addEventListener('click', () => setPostitEditMode(true));
  }
  if (postitCancelEditBtn) {
    postitCancelEditBtn.addEventListener('click', () => setPostitEditMode(false));
  }
  if (postitForm) {
    postitForm.addEventListener('submit', async e => {
      e.preventDefault();
      if (!auth || !auth.isOwner || !auth.isOwner() || !desk) return;
      const title = postitEditTitle ? postitEditTitle.value.trim().slice(0, 60) : '';
      const body = postitEditBody ? postitEditBody.value.trim().slice(0, 500) : '';
      const sign = postitEditSign ? postitEditSign.value.trim().slice(0, 30) : '';
      if (!title || !body) {
        if (postitEditStatus) {
          postitEditStatus.textContent = '제목과 내용을 모두 입력해 주세요.';
          postitEditStatus.classList.add('is-error');
        }
        return;
      }
      const previousSlots = desk.getSlots();
      const nextSlots = desk.getSlots();
      nextSlots._ownerPostit = { title, body, sign: sign || '— 락락' };
      if (postitSaveBtn) {
        postitSaveBtn.disabled = true;
        postitSaveBtn.textContent = '저장 중...';
      }
      if (postitEditStatus) {
        postitEditStatus.textContent = '';
        postitEditStatus.classList.remove('is-error');
      }
      try {
        await auth.sbFetch('rpc/studio_save_shelf', {
          method: 'POST',
          body: JSON.stringify({ p_slots: buildCompactSavePayload(nextSlots) })
        }, true);
        if (desk.cacheSlots) desk.cacheSlots(nextSlots);
        desk.applySlots(nextSlots);
        const wallEl = getWallPostitEl();
        if (wallEl) wallEl.classList.add('is-peeled');
        renderOwnerPostitContent();
        setPostitEditMode(false);
      } catch (err) {
        desk.applySlots(previousSlots);
        const wallEl = getWallPostitEl();
        if (wallEl) wallEl.classList.add('is-peeled');
        if (postitEditStatus) {
          postitEditStatus.textContent = `저장 실패: ${formatSaveError(err)}`;
          postitEditStatus.classList.add('is-error');
        }
      } finally {
        if (postitSaveBtn) {
          postitSaveBtn.disabled = false;
          postitSaveBtn.textContent = '저장';
        }
      }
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
  const sbOrderHintEl = document.getElementById('sbOrderHint');
  let activeBookshelfItem = null;
  let libraryOrderSaving = false;
  let libraryDragState = null;
  let libraryDragEndedAt = 0;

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

  function safeBookCover(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    if (/^https?:\/\//i.test(s)) return s.slice(0, 600);
    if (/^data:image\/(?:webp|jpeg|jpg|png);base64,[A-Za-z0-9+/=]+$/i.test(s) && s.length <= 48000) {
      return s;
    }
    return '';
  }

  function createBookThumbNode(b) {
    const coverSrc = safeBookCover(b && b.cover);
    if (coverSrc) {
      const wrap = document.createElement('span');
      wrap.className = 'sbe-cover-thumb';
      wrap.style.background = (b && b.color) || '#8f3d32';
      const img = document.createElement('img');
      img.src = coverSrc;
      img.alt = '';
      img.loading = 'lazy';
      img.draggable = false;
      img.addEventListener('error', () => { img.remove(); });
      const dot = document.createElement('span');
      dot.className = 'sbe-cover-spine-dot';
      dot.style.background = (b && b.color) || '#8f3d32';
      dot.title = '책등 색상';
      wrap.append(img, dot);
      return wrap;
    }
    const sw = document.createElement('span');
    sw.className = 'sbe-swatch';
    sw.style.background = (b && b.color) || '#8f3d32';
    return sw;
  }

  function rgbToHex(r, g, b) {
    const toHex = n => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }

  function extractCoverPaletteFromCanvas(canvas) {
    try {
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return [];
      const { width, height } = canvas;
      const data = ctx.getImageData(0, 0, width, height).data;
      const buckets = new Map();
      let whiteCount = 0, darkCount = 0, totalPx = 0;
      let darkR = 0, darkG = 0, darkB = 0;

      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 180) continue;
        const r = data[i], g = data[i + 1], b = data[i + 2];
        totalPx++;
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        const sat = max === 0 ? 0 : (max - min) / max;

        if (lum > 224 && sat < 0.16) {
          whiteCount++;
          continue;
        }
        if (lum < 36 && sat < 0.24) {
          darkCount++;
          darkR += r; darkG += g; darkB += b;
        }

        const key = `${Math.round(r / 28)}-${Math.round(g / 28)}-${Math.round(b / 28)}`;
        let entry = buckets.get(key);
        if (!entry) {
          entry = { r: 0, g: 0, b: 0, n: 0, satSum: 0 };
          buckets.set(key, entry);
        }
        entry.r += r; entry.g += g; entry.b += b; entry.n++; entry.satSum += sat;
      }

      if (!totalPx) return [];

      const palette = [];
      const rgbList = [];
      const pushColor = (r, g, b) => {
        const rr = Math.max(0, Math.min(255, Math.round(r)));
        const gg = Math.max(0, Math.min(255, Math.round(g)));
        const bb = Math.max(0, Math.min(255, Math.round(b)));
        for (const prev of rgbList) {
          const dist = Math.hypot(prev[0] - rr, prev[1] - gg, prev[2] - bb);
          if (dist < 46) return false;
        }
        rgbList.push([rr, gg, bb]);
        palette.push(rgbToHex(rr, gg, bb));
        return true;
      };

      // 1순위: 표지 전체 면적의 대부분이 흰색/어두운 배경이면 실제 책등처럼 그 배경색을 우선 추천
      if (whiteCount / totalPx >= 0.42) {
        pushColor(242, 238, 230); // 깔끔한 종이 미색 화이트 (#f2eee6)
      } else if (darkCount / totalPx >= 0.48 && darkCount > 0) {
        pushColor(Math.max(28, darkR / darkCount), Math.max(26, darkG / darkCount), Math.max(28, darkB / darkCount));
      }

      // 2순위: 면적 + 적당한 채도 순으로 표지 속 대표/포인트 컬러 최대 4개 추출
      const ranked = [...buckets.values()].map(e => {
        const avgSat = e.satSum / e.n;
        return {
          r: e.r / e.n,
          g: e.g / e.n,
          b: e.b / e.n,
          score: e.n * (0.75 + avgSat * 0.9)
        };
      }).sort((a, b) => b.score - a.score);

      for (const c of ranked) {
        if (palette.length >= 4) break;
        pushColor(c.r, c.g, c.b);
      }

      if (!palette.length && whiteCount > 0) pushColor(242, 238, 230);
      return palette;
    } catch (_) {}
    return [];
  }

  function extractPaletteFromCoverUrl(url) {
    return new Promise(resolve => {
      if (!url) return resolve([]);
      const img = new Image();
      if (/^https?:\/\//i.test(url)) img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = 28;
          canvas.height = 40;
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          if (!ctx) return resolve([]);
          ctx.drawImage(img, 0, 0, 28, 40);
          resolve(extractCoverPaletteFromCanvas(canvas));
        } catch (_) {
          resolve([]);
        }
      };
      img.onerror = () => resolve([]);
      img.src = url;
    });
  }

  function buildCompactSavePayload(slotsObj) {
    if (!slotsObj || typeof slotsObj !== 'object') return {};
    const out = {};
    let hasAnyDesk = false;
    const deskKeys = (desk && desk.DESK_SLOT_KEYS) || ['desk-0', 'desk-1', 'desk-2'];

    const compactSlot = cfg => {
      if (!cfg || typeof cfg !== 'object') return null;
      const c = { object: cfg.object };
      if (cfg.id && !String(cfg.id).startsWith('slot-')) c.id = cfg.id;
      if (cfg.name) c.name = cfg.name;
      if (cfg.href) c.href = cfg.href;
      if (cfg.note) c.note = cfg.note;
      if (cfg.accent) c.accent = cfg.accent;
      if (cfg.showInWorks) c.showInWorks = true;
      if (cfg.category) c.category = cfg.category;
      if (cfg.desc) c.desc = cfg.desc;
      if (cfg.story) c.story = cfg.story;
      if (Array.isArray(cfg.bookIds) && cfg.bookIds.length) {
        // bookIds만 저장하고 중복 books(표지 포함)는 제외 — 로드 시 _booksMaster에서 자동 복원됨
        c.bookIds = cfg.bookIds;
      } else if (Array.isArray(cfg.books) && cfg.books.length) {
        c.books = cfg.books;
      }
      return c;
    };

    for (const [k, v] of Object.entries(slotsObj)) {
      if (k === '_shelfPageCount' || k === '_mobilePageCount') {
        out[k] = v;
      } else if (k === '_booksMaster' && Array.isArray(v)) {
        out._booksMaster = v.map(b => {
          const cb = { id: b.id, title: b.title, color: b.color || '#8f3d32' };
          if (b.author) cb.author = b.author;
          if (b.comment) cb.comment = b.comment;
          if (b.link) cb.link = b.link;
          if (b.tag) cb.tag = b.tag;
          if (b.cover) cb.cover = b.cover;
          return cb;
        });
      } else if (k === '_works' && Array.isArray(v)) {
        out._works = v
          .filter(w => w && String(w.name || '').trim() && sanitizeWorkHref(w.href))
          .map(w => {
            const cw = { id: w.id, name: String(w.name).trim(), href: sanitizeWorkHref(w.href) };
            if (w.category) cw.category = w.category;
            if (w.desc) cw.desc = w.desc;
            if (w.story) cw.story = w.story;
            if (w.cta) cw.cta = w.cta;
            return cw;
          });
      } else if (k === '_ownerPostit' && v && typeof v === 'object') {
        const title = String(v.title || '').trim().slice(0, 60);
        const body = String(v.body || '').trim().slice(0, 500);
        const sign = String(v.sign || '').trim().slice(0, 30);
        if (title || body) out._ownerPostit = { title, body, sign };
      } else if (v && typeof v === 'object' && v.object) {
        const compacted = compactSlot(v);
        if (compacted) {
          out[k] = compacted;
          if (deskKeys.includes(k)) hasAnyDesk = true;
        }
      }
    }
    // 책상 슬롯이 전부 비어 있어도 기존 데이터로 인식되도록 키 1개 유지
    if (!hasAnyDesk) out['desk-1'] = null;
    return out;
  }

  function formatSaveError(err) {
    const msg = (err && err.message) || '알 수 없는 오류';
    if (msg.includes('너무 큽니다')) {
      return `${msg} (직접 파일 업로드 대신 '🔍 표지 검색'이나 이미지 URL을 쓰면 용량을 거의 차지하지 않아요!)`;
    }
    return msg;
  }

  function compressCoverFile(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type || !file.type.startsWith('image/')) {
        return reject(new Error('이미지 파일만 업로드할 수 있습니다.'));
      }
      const objUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(objUrl);
        try {
          // 카드 표지 썸네일(52x74) 기준 2배 레티나 선명도 + 초경량 용량(~3~4.5KB)
          const maxW = 116, maxH = 168;
          const ratio = Math.min(1, maxW / Math.max(1, img.naturalWidth), maxH / Math.max(1, img.naturalHeight));
          const w = Math.max(24, Math.round(img.naturalWidth * ratio));
          const h = Math.max(32, Math.round(img.naturalHeight * ratio));

          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          if (!ctx) return reject(new Error('캔버스를 초기화할 수 없습니다.'));
          ctx.drawImage(img, 0, 0, w, h);

          // 대표 책등 색 & 포인트 팔레트 추출용 소형 캔버스
          const sampleCanvas = document.createElement('canvas');
          sampleCanvas.width = 28;
          sampleCanvas.height = 40;
          const sctx = sampleCanvas.getContext('2d', { willReadFrequently: true });
          if (sctx) sctx.drawImage(img, 0, 0, 28, 40);
          const palette = extractCoverPaletteFromCanvas(sampleCanvas);
          const color = palette[0] || null;

          const tryEncode = (mime, q) => {
            try {
              const out = canvas.toDataURL(mime, q);
              return out && out.startsWith(`data:${mime}`) ? out : '';
            } catch (_) {
              return '';
            }
          };

          let dataUrl = '';
          const attempts = [
            ['image/webp', 0.72, 6800],
            ['image/webp', 0.56, 6800],
            ['image/webp', 0.42, 7600],
            ['image/jpeg', 0.66, 7600],
            ['image/jpeg', 0.48, 8600]
          ];
          for (const [mime, q, limit] of attempts) {
            const candidate = tryEncode(mime, q);
            if (candidate && candidate.length <= limit) {
              dataUrl = candidate;
              break;
            }
          }
          if (!dataUrl) {
            // 최후 fallback: 더 작게 리사이즈
            const sm = document.createElement('canvas');
            sm.width = Math.round(w * 0.75);
            sm.height = Math.round(h * 0.75);
            const smCtx = sm.getContext('2d');
            if (smCtx) {
              smCtx.drawImage(img, 0, 0, sm.width, sm.height);
              dataUrl = sm.toDataURL('image/webp', 0.5) || sm.toDataURL('image/jpeg', 0.5);
            }
          }
          if (!dataUrl || dataUrl.length > 14000) {
            return reject(new Error('이미지가 너무 커서 압축에 실패했습니다. 표지 검색이나 URL 입력을 이용해 주세요.'));
          }
          const kb = Math.max(1, Math.round((dataUrl.length * 0.75) / 1024));
          resolve({ dataUrl, color, palette, kb });
        } catch (err) {
          reject(err);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(objUrl);
        reject(new Error('이미지 파일을 읽을 수 없습니다.'));
      };
      img.src = objUrl;
    });
  }

  async function searchBookCovers(title, author = '') {
    const q = [title, author].map(s => String(s || '').trim()).filter(Boolean).join(' ');
    if (!q) return [];
    const results = [];
    const seen = new Set();

    const pushCandidate = (cover, t, a) => {
      const clean = safeBookCover(cover);
      if (!clean || seen.has(clean)) return;
      seen.add(clean);
      results.push({ cover: clean, title: String(t || '').trim(), author: String(a || '').trim() });
    };

    try {
      const gRes = await fetch(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&maxResults=8&printType=books`);
      if (gRes.ok) {
        const gData = await gRes.json();
        for (const item of (gData && Array.isArray(gData.items) ? gData.items : [])) {
          const info = item && item.volumeInfo;
          const links = info && info.imageLinks;
          let thumb = links && (links.thumbnail || links.smallThumbnail);
          if (!thumb) continue;
          thumb = String(thumb).replace(/^http:\/\//i, 'https://').replace(/&edge=curl/gi, '');
          const authStr = Array.isArray(info.authors) ? info.authors[0] : '';
          pushCandidate(thumb, info.title, authStr);
          if (results.length >= 6) break;
        }
      }
    } catch (_) {}

    if (results.length < 4) {
      try {
        const olRes = await fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=6&fields=title,author_name,cover_i`);
        if (olRes.ok) {
          const olData = await olRes.json();
          for (const doc of (olData && Array.isArray(olData.docs) ? olData.docs : [])) {
            if (!doc || !doc.cover_i) continue;
            const thumb = `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`;
            const authStr = Array.isArray(doc.author_name) ? doc.author_name[0] : '';
            pushCandidate(thumb, doc.title, authStr);
            if (results.length >= 6) break;
          }
        }
      } catch (_) {}
    }

    return results.slice(0, 6);
  }

  function createCoverController(opts) {
    const {
      previewEl, urlInput, searchBtn, uploadBtn, clearBtn, fileInput,
      hintEl, resultsEl, titleInput, authorInput, onColorExtracted
    } = opts;
    let currentCover = '';
    let urlTimer = 0;

    // 표지 추출 추천 색 칩 컨테이너 (힌트 아래에 자동 삽입)
    const paletteBarEl = document.createElement('div');
    paletteBarEl.className = 'sbe-cover-palette';
    paletteBarEl.hidden = true;
    if (hintEl && hintEl.parentElement) {
      hintEl.insertAdjacentElement('afterend', paletteBarEl);
    }

    const renderExtractedPalette = palette => {
      paletteBarEl.innerHTML = '';
      if (!Array.isArray(palette) || !palette.length) {
        paletteBarEl.hidden = true;
        return;
      }
      const lbl = document.createElement('span');
      lbl.className = 'sbe-cover-pal-label';
      lbl.textContent = '표지 추천 색:';
      paletteBarEl.append(lbl);
      for (const hex of palette) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'ss-accent-dot sbe-cover-pal-dot';
        dot.style.background = hex;
        dot.title = `책등 색 ${hex} 적용`;
        dot.setAttribute('aria-label', `표지 추천 책등 색 ${hex}`);
        dot.addEventListener('click', () => {
          if (typeof onColorExtracted === 'function') onColorExtracted(hex);
          setHint(`표지 색(${hex})을 책등 색으로 적용했어요`);
        });
        paletteBarEl.append(dot);
      }
      paletteBarEl.hidden = false;
    };

    const setHint = (msg, isError = false) => {
      if (!hintEl) return;
      hintEl.textContent = msg || '표지를 넣으면 책등 대표 색상을 자동으로 맞춰드립니다';
      hintEl.classList.toggle('is-error', Boolean(isError));
    };

    const renderPreview = () => {
      if (clearBtn) clearBtn.hidden = !currentCover;
      if (!previewEl) return;
      previewEl.innerHTML = '';
      if (!currentCover) {
        const empty = document.createElement('span');
        empty.className = 'sbe-cover-empty';
        empty.textContent = '표지';
        previewEl.append(empty);
        return;
      }
      const img = document.createElement('img');
      img.src = currentCover;
      img.alt = '책 표지 미리보기';
      img.draggable = false;
      img.addEventListener('error', () => {
        setHint('표지 이미지를 불러오지 못했습니다. URL을 확인하거나 파일로 업로드해 주세요.', true);
      });
      previewEl.append(img);
    };

    const applyColorFromUrl = async (url, applyFirst = true) => {
      const palette = await extractPaletteFromCoverUrl(url);
      if (palette.length && currentCover === url) {
        renderExtractedPalette(palette);
        if (applyFirst && typeof onColorExtracted === 'function') onColorExtracted(palette[0]);
        if (applyFirst) setHint('표지 대표 색을 책등에 적용했어요 · 다른 표지 색도 눌러볼 수 있어요');
      }
    };

    const setCover = (raw, customHint = '', autoColor = false) => {
      const clean = safeBookCover(raw);
      currentCover = clean;
      if (urlInput) {
        urlInput.value = clean && !clean.startsWith('data:') ? clean : '';
        urlInput.placeholder = clean && clean.startsWith('data:')
          ? '직접 업로드된 표지 이미지가 적용됨 (URL 입력 시 대체)'
          : '표지 이미지 URL (선택 · 아래 버튼으로 검색/업로드)';
      }
      if (!clean) {
        renderExtractedPalette([]);
        if (resultsEl) {
          resultsEl.hidden = true;
          resultsEl.innerHTML = '';
        }
      }
      renderPreview();
      if (customHint) setHint(customHint);
      else if (clean && clean.startsWith('data:')) {
        const kb = Math.max(1, Math.round((clean.length * 0.75) / 1024));
        setHint(`업로드된 표지 적용 중 (${kb}KB)`);
      } else if (clean) {
        setHint('표지 URL이 적용되었습니다');
      } else {
        setHint('');
      }
      if (clean && (autoColor || clean.startsWith('data:'))) {
        applyColorFromUrl(clean, autoColor);
      }
    };

    if (urlInput) {
      urlInput.addEventListener('input', () => {
        clearTimeout(urlTimer);
        const val = urlInput.value.trim();
        if (!val) {
          currentCover = '';
          renderPreview();
          setHint('');
          return;
        }
        urlTimer = setTimeout(() => {
          const clean = safeBookCover(val);
          if (clean) {
            currentCover = clean;
            renderPreview();
            setHint('표지 URL이 적용되었습니다');
            applyColorFromUrl(clean);
          } else {
            setHint('http:// 또는 https://로 시작하는 이미지 URL을 입력해 주세요.', true);
          }
        }, 320);
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => setCover(''));
    }

    if (uploadBtn && fileInput) {
      uploadBtn.addEventListener('click', () => fileInput.click());
      fileInput.addEventListener('change', async () => {
        const file = fileInput.files && fileInput.files[0];
        fileInput.value = '';
        if (!file) return;
        setHint('표지 이미지를 최적화하고 대표 색상을 추출하는 중...');
        try {
          const { dataUrl, color, palette, kb } = await compressCoverFile(file);
          if (color && typeof onColorExtracted === 'function') onColorExtracted(color);
          if (resultsEl) { resultsEl.hidden = true; resultsEl.innerHTML = ''; }
          setCover(
            dataUrl,
            color ? `압축 완료 (${kb}KB) · 표지 대표 책등 색이 자동 적용되었어요` : `표지 업로드 완료 (${kb}KB)`,
            false
          );
          if (Array.isArray(palette) && palette.length) renderExtractedPalette(palette);
        } catch (err) {
          setHint(err.message || '이미지 처리에 실패했습니다.', true);
        }
      });
    }

    if (searchBtn && resultsEl) {
      searchBtn.addEventListener('click', async () => {
        const title = titleInput ? titleInput.value.trim() : '';
        const author = authorInput ? authorInput.value.trim() : '';
        if (!title && !author) {
          setHint('먼저 위에서 책 제목을 입력한 뒤 표지 검색을 눌러주세요.', true);
          if (titleInput) titleInput.focus();
          return;
        }
        searchBtn.disabled = true;
        const prevText = searchBtn.textContent;
        searchBtn.textContent = '검색 중...';
        setHint(`'${title || author}' 표지를 찾는 중...`);
        try {
          const items = await searchBookCovers(title, author);
          resultsEl.innerHTML = '';
          if (!items.length) {
            resultsEl.hidden = true;
            setHint('일치하는 표지를 찾지 못했어요. URL 붙여넣기나 파일 업로드를 이용해 보세요.', true);
            return;
          }
          for (const it of items) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'sbe-cover-cand';
            btn.title = it.author ? `${it.title} — ${it.author}` : it.title;
            const img = document.createElement('img');
            img.src = it.cover;
            img.alt = it.title || '책 표지 후보';
            img.loading = 'lazy';
            img.draggable = false;
            const cap = document.createElement('span');
            cap.className = 'sbe-cover-cand-cap';
            cap.textContent = it.title || '표지 선택';
            btn.append(img, cap);
            btn.addEventListener('click', () => {
              if (authorInput && !authorInput.value.trim() && it.author) {
                authorInput.value = it.author.slice(0, 32);
              }
              setCover(it.cover, '선택한 표지가 적용되었습니다 · 대표 책등 색을 확인 중...', true);
              resultsEl.hidden = true;
            });
            resultsEl.append(btn);
          }
          resultsEl.hidden = false;
          setHint(`후보 ${items.length}개를 찾았어요 · 원하는 표지를 클릭해 선택하세요`);
        } catch (_) {
          setHint('표지 검색 중 오류가 발생했습니다. URL 입력이나 파일 업로드를 이용해 주세요.', true);
        } finally {
          searchBtn.disabled = false;
          searchBtn.textContent = prevText;
        }
      });
    }

    renderPreview();
    return {
      getCover: () => currentCover,
      setCover: (val, hintMsg) => setCover(val, hintMsg, false),
      reset: () => {
        if (resultsEl) { resultsEl.hidden = true; resultsEl.innerHTML = ''; }
        setCover('');
      }
    };
  }

  function setLibraryOrderHint(text, isError = false) {
    if (!sbOrderHintEl) return;
    sbOrderHintEl.textContent = text || '';
    sbOrderHintEl.hidden = !text;
    sbOrderHintEl.classList.toggle('is-error', Boolean(isError));
  }

  function reorderLibraryBooks(slotsObj, slotKey, fromIndex, toIndex) {
    const cfg = slotsObj && slotsObj[slotKey];
    if (!cfg) return false;
    const hasIds = Array.isArray(cfg.bookIds) && cfg.bookIds.length > 0;
    const list = hasIds ? cfg.bookIds : cfg.books;
    if (!Array.isArray(list) || fromIndex < 0 || toIndex < 0 || fromIndex >= list.length || toIndex >= list.length || fromIndex === toIndex) return false;
    const [moved] = list.splice(fromIndex, 1);
    list.splice(toIndex, 0, moved);
    if (hasIds) {
      cfg.bookIds = list;
      syncMasterBooksToSlots(slotsObj);
    } else {
      cfg.books = list;
    }
    return true;
  }

  function clearLibraryDragStyles() {
    for (const el of document.querySelectorAll('#studioBooksModal .is-dragging, #studioBooksModal .is-book-drag-over')) {
      el.classList.remove('is-dragging', 'is-book-drag-over');
    }
  }

  function attachBookDragSource(el, index, onMove) {
    el.draggable = true;
    el.classList.add('is-book-sortable');
    el.addEventListener('dragstart', e => {
      if (libraryOrderSaving) {
        e.preventDefault();
        return;
      }
      libraryDragState = { fromIndex: index, el };
      try {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', String(index));
      } catch (_) {}
      setTimeout(() => {
        if (libraryDragState && libraryDragState.el === el) el.classList.add('is-dragging');
      }, 0);
    });
    el.addEventListener('dragend', () => {
      libraryDragState = null;
      libraryDragEndedAt = Date.now();
      clearLibraryDragStyles();
    });
    el.addEventListener('dragover', e => {
      if (!libraryDragState) return;
      e.preventDefault();
      try { e.dataTransfer.dropEffect = 'move'; } catch (_) {}
      if (libraryDragState.fromIndex !== index) el.classList.add('is-book-drag-over');
    });
    el.addEventListener('dragleave', () => el.classList.remove('is-book-drag-over'));
    el.addEventListener('drop', e => {
      if (!libraryDragState) return;
      e.preventDefault();
      const fromIndex = libraryDragState.fromIndex;
      libraryDragState = null;
      libraryDragEndedAt = Date.now();
      clearLibraryDragStyles();
      if (fromIndex !== index) onMove(fromIndex, index);
    });
  }

  async function saveLibraryBookOrder(fromIndex, toIndex) {
    if (libraryOrderSaving || !activeBookshelfItem || !auth || !auth.isOwner()) return;
    const slotKey = activeBookshelfItem.slotKey;
    if (!slotKey) return;
    const previousSlots = desk.getSlots();
    if (!previousSlots[slotKey]) return;
    const liveSlots = JSON.parse(JSON.stringify(previousSlots));
    if (!reorderLibraryBooks(liveSlots, slotKey, fromIndex, toIndex)) return;

    libraryOrderSaving = true;
    const targetId = activeBookshelfItem.id;
    desk.applySlots(liveSlots);
    const liveCfg = liveSlots[slotKey];
    activeBookshelfItem = {
      ...activeBookshelfItem,
      books: Array.isArray(liveCfg.books) ? liveCfg.books.slice() : []
    };
    openStudioBookshelf(activeBookshelfItem, toIndex);
    setLibraryOrderHint('책 순서를 저장하는 중...');
    try {
      await auth.sbFetch('rpc/studio_save_shelf', {
        method: 'POST',
        body: JSON.stringify({ p_slots: buildCompactSavePayload(liveSlots) })
      }, true);
      if (desk.cacheSlots) desk.cacheSlots(liveSlots);
      if (!booksModal.hidden && activeBookshelfItem && activeBookshelfItem.id === targetId) {
        setLibraryOrderHint('책 순서가 저장되었습니다. 모든 방문객에게 바로 반영됩니다.');
      }
    } catch (err) {
      desk.applySlots(previousSlots);
      if (activeBookshelfItem && activeBookshelfItem.id === targetId) {
        const restoredCfg = previousSlots[slotKey];
        activeBookshelfItem = {
          ...activeBookshelfItem,
          books: Array.isArray(restoredCfg && restoredCfg.books) ? restoredCfg.books.slice() : []
        };
        if (!booksModal.hidden) {
          openStudioBookshelf(activeBookshelfItem, fromIndex);
          setLibraryOrderHint(`순서 저장 실패: ${err.message}`, true);
        }
      }
    } finally {
      libraryOrderSaving = false;
    }
  }

  function openStudioBookshelf(item, initialIdx = null) {
    if (!booksModal || !item) return;
    activeBookshelfItem = item;
    if (typeof closeInlineBookEdit === 'function') closeInlineBookEdit();
    const isOwnerNow = Boolean(auth && auth.isOwner());
    if (sbEditBtn) sbEditBtn.hidden = !isOwnerNow;
    const books = Array.isArray(item.books) ? item.books : [];
    const canSortBooks = books.length > 1 && isOwnerNow;
    setLibraryOrderHint(canSortBooks ? '책을 드래그해서 순서를 바꾸거나 각 책의 수정을 눌러 바로 편집할 수 있어요' : (isOwnerNow && books.length ? '각 책의 수정을 눌러 표지·색상·한줄평을 바로 편집할 수 있어요' : ''));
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
          const baseH = 122 + ((idx * 17 + titleLen * 7) % 20);
          const extraH = Math.min(28, Math.max(0, (titleLen - 6) * 2.4));
          const h = Math.round(baseH + extraH);
          sp.style.height = `${h}px`;
          sp.style.background = b.color || '#8f3d32';
          sp.style.color = spineInkColor(b.color);
          sp.title = b.author ? `${b.title} — ${b.author}` : b.title;

          const st = document.createElement('span');
          st.className = 'sb-spine-title';
          st.textContent = b.title;
          sp.append(st);

          sp.addEventListener('click', () => {
            if (Date.now() - libraryDragEndedAt < 300) return;
            highlightBook(idx, true);
          });
          if (canSortBooks) {
            sp.title = `${sp.title} — 드래그해서 순서 변경`;
            attachBookDragSource(sp, idx, saveLibraryBookOrder);
          }
          spines.push(sp);
          sbShelfVisualEl.append(sp);
        }

        // 하단 책 리스트 카드
        if (sbBookListEl) {
          const card = document.createElement('article');
          const coverSrc = safeBookCover(b.cover);
          card.className = 'sb-card' + (coverSrc ? ' has-cover' : '');

          let visualEl;
          if (coverSrc) {
            const coverWrap = document.createElement('span');
            coverWrap.className = 'sb-card-cover';
            coverWrap.style.background = b.color || '#8f3d32';
            const img = document.createElement('img');
            img.src = coverSrc;
            img.alt = `${b.title} 표지`;
            img.loading = 'lazy';
            img.draggable = false;
            img.addEventListener('error', () => {
              img.remove();
              coverWrap.classList.add('is-fallback');
            });
            coverWrap.append(img);
            visualEl = coverWrap;
          } else {
            const bar = document.createElement('span');
            bar.className = 'sb-card-bar';
            bar.style.background = b.color || '#8f3d32';
            visualEl = bar;
          }

          const dragHandle = document.createElement('span');
          dragHandle.className = 'sb-drag-handle';
          dragHandle.textContent = '⋮⋮';
          dragHandle.title = '드래그해서 순서 변경';
          dragHandle.setAttribute('aria-hidden', 'true');

          const main = document.createElement('div');
          main.className = 'sb-card-main';

          const head = document.createElement('div');
          head.className = 'sb-card-head';

          const title = document.createElement('strong');
          title.className = 'sb-card-title';
          title.textContent = `${String(idx + 1).padStart(2, '0')}. ${b.title}`;
          head.append(title);

          if (b.author || isOwnerNow) {
            const headRight = document.createElement('div');
            headRight.className = 'sb-card-head-right';
            if (b.author) {
              const author = document.createElement('span');
              author.className = 'sb-card-author';
              author.textContent = b.author;
              headRight.append(author);
            }
            if (isOwnerNow) {
              const edBtn = document.createElement('button');
              edBtn.type = 'button';
              edBtn.className = 'sbe-mini-btn sb-card-edit-btn';
              edBtn.textContent = '수정';
              edBtn.draggable = false;
              edBtn.addEventListener('click', e => {
                e.stopPropagation();
                highlightBook(idx, false);
                if (typeof openInlineBookEdit === 'function') openInlineBookEdit(idx);
              });
              headRight.append(edBtn);
            }
            head.append(headRight);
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
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.draggable = false;
            a.textContent = '관련 링크 보기 ↗';
            a.addEventListener('click', e => e.stopPropagation());
            main.append(a);
          }

          if (canSortBooks) card.append(dragHandle, visualEl, main);
          else card.append(visualEl, main);
          card.addEventListener('click', () => {
            if (Date.now() - libraryDragEndedAt < 300) return;
            highlightBook(idx, false);
          });
          if (canSortBooks) attachBookDragSource(card, idx, saveLibraryBookOrder);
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
        const avail = Math.max(40, sp.clientHeight - 32);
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
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!booksModal.hidden) fitModalSpines();
      }).catch(() => {});
    }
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

  // ── 2) 실시간 게임형 책장 꾸미기 모드 (주인장 로그인은 studio-account.js) ──────────
  const settingsBtn = document.getElementById('studioSettingsBtn');

  const hudEl = document.getElementById('studioDecorHud');
  const viewSwitchEl = document.getElementById('sdViewSwitch');
  const hudStatusEl = document.getElementById('sdHudStatus');
  const undoBtn = document.getElementById('sdUndoBtn');
  const redoBtn = document.getElementById('sdRedoBtn');
  const syncFromPcBtn = document.getElementById('sdSyncFromPcBtn');
  const hubFromHudBtn = document.getElementById('sdHubBtn');
  const resetBtn = document.getElementById('sdResetBtn');
  const logoutBtn = document.getElementById('sdLogoutBtn');
  const cancelBtn = document.getElementById('sdCancelBtn');
  const saveBtn = document.getElementById('sdSaveBtn');

  const dockEl = document.getElementById('studioDecorDock');
  const slotBadgeEl = document.getElementById('sdSlotBadge');
  const mobPagerEl = document.getElementById('sdMobPager');
  const mobPrevBtn = document.getElementById('sdMobPrev');
  const mobNextBtn = document.getElementById('sdMobNext');
  const mobGroupLabelEl = document.getElementById('sdMobGroupLabel');
  const pagePrevBtn = document.getElementById('sdPagePrev');
  const pageNextBtn = document.getElementById('sdPageNext');
  const pageTabsEl = document.getElementById('sdPageTabs');
  const pageAddBtn = document.getElementById('sdPageAdd');
  const pageDeleteBtn = document.getElementById('sdPageDelete');
  const deskSwitcherEl = document.getElementById('sdDeskSwitcher');
  const tabItemsBtn = document.getElementById('sdTabItems');
  const tabPropsBtn = document.getElementById('sdTabProps');
  const editBooksBtn = document.getElementById('sdEditBooksBtn');
  const searchWrapEl = document.getElementById('sdSearchWrap');

  const bookEditorModal = document.getElementById('studioBookEditorModal');
  const sbeCloseBtn = document.getElementById('sbeCloseBtn');
  const sbeDoneBtn = document.getElementById('sbeDoneBtn');
  const sbeFooterStatusEl = document.getElementById('sbeFooterStatus');
  const sbeShelfNameInput = document.getElementById('sbeShelfName');
  const sbeCountEl = document.getElementById('sbeCount');
  const sbeClearShelfBooksBtn = document.getElementById('sbeClearShelfBooksBtn');
  const sbePickAllFilteredBtn = document.getElementById('sbePickAllFilteredBtn');
  const sbeToggleQuickAddBtn = document.getElementById('sbeToggleQuickAddBtn');
  const sbePickerSearchInput = document.getElementById('sbePickerSearch');
  const sbePickerTagsEl = document.getElementById('sbePickerTags');
  const sbePickerListEl = document.getElementById('sbePickerList');
  const sbeForm = document.getElementById('sbeForm');
  const sbeTitleInput = document.getElementById('sbeBookTitle');
  const sbeAuthorInput = document.getElementById('sbeBookAuthor');
  const sbeTagInput = document.getElementById('sbeBookTag');
  const sbeColorsEl = document.getElementById('sbeColors');
  const sbeCustomColor = document.getElementById('sbeCustomColor');
  const sbeCommentInput = document.getElementById('sbeBookComment');
  const sbeLinkInput = document.getElementById('sbeBookLink');
  const sbeCancelEditBtn = document.getElementById('sbeCancelEditBtn');
  const sbeSubmitBtn = document.getElementById('sbeSubmitBtn');
  const sbeListEl = document.getElementById('sbeList');

  // 주인장 아지트 관리 허브 DOM
  const hubModal = document.getElementById('studioHubModal');
  const hubCloseBtn = document.getElementById('shubCloseBtn');
  const hubLogoutBtn = document.getElementById('shubLogoutBtn');
  const hubTabDecor = document.getElementById('shubTabDecor');
  const hubTabWorks = document.getElementById('shubTabWorks');
  const hubTabBooks = document.getElementById('shubTabBooks');
  const hubWorksCountEl = document.getElementById('shubWorksCount');
  const hubBooksCountEl = document.getElementById('shubBooksCount');
  const hubPaneDecor = document.getElementById('shubPaneDecor');
  const hubPaneWorks = document.getElementById('shubPaneWorks');
  const hubPaneBooks = document.getElementById('shubPaneBooks');
  const hubDecorStatsEl = document.getElementById('shubDecorStats');
  const hubEnterDecorBtn = document.getElementById('shubEnterDecorBtn');
  const hubEnterDecorMobBtn = document.getElementById('shubEnterDecorMobBtn');
  const hubEditPostitBtn = document.getElementById('shubEditPostitBtn');
  const hubStatusEl = document.getElementById('shubStatus');
  const hubDiscardBtn = document.getElementById('shubDiscardBtn');
  const hubSaveBtn = document.getElementById('shubSaveBtn');

  const hubWorkForm = document.getElementById('shubWorkForm');
  const hubWorkName = document.getElementById('shubWorkName');
  const hubWorkHref = document.getElementById('shubWorkHref');
  const hubWorkCatChips = document.getElementById('shubWorkCatChips');
  const hubWorkCategory = document.getElementById('shubWorkCategory');
  const hubWorkCta = document.getElementById('shubWorkCta');
  const hubWorkStory = document.getElementById('shubWorkStory');
  const hubWorkDesc = document.getElementById('shubWorkDesc');
  const hubWorkCancelBtn = document.getElementById('shubWorkCancelBtn');
  const hubWorkSubmitBtn = document.getElementById('shubWorkSubmitBtn');
  const hubWorkList = document.getElementById('shubWorkList');

  const hubBookForm = document.getElementById('shubBookForm');
  const hubBookTitle = document.getElementById('shubBookTitle');
  const hubBookAuthor = document.getElementById('shubBookAuthor');
  const hubBookTag = document.getElementById('shubBookTag');
  const hubBookColors = document.getElementById('shubBookColors');
  const hubBookCustomColor = document.getElementById('shubBookCustomColor');
  const hubBookComment = document.getElementById('shubBookComment');
  const hubBookLink = document.getElementById('shubBookLink');
  const hubBookCancelBtn = document.getElementById('shubBookCancelBtn');
  const hubBookSubmitBtn = document.getElementById('shubBookSubmitBtn');
  const hubBookSearch = document.getElementById('shubBookSearch');
  const hubBookTags = document.getElementById('shubBookTags');
  const hubBookList = document.getElementById('shubBookList');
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
  const storyInput = document.getElementById('sdItemStory');

  const dragGhostEl = document.getElementById('studioDragGhost');
  const dragPreviewEl = document.getElementById('sdDragPreview');
  const dragLabelEl = document.getElementById('sdDragLabel');

  if (!hudEl || !dockEl || !desk || !auth) return;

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
  const MAX_MASTER_BOOKS = 200;
  const MAX_WORKS = 40;
  let selectedBookColor = BOOK_COLORS[0];
  let isDirectBookEdit = false;
  let directBackupSlots = null;
  let pickerQuery = '';
  let pickerTag = '전체';

  let hubOpen = false;
  let hubTab = 'decor';
  let hubDraftSlots = null;
  let hubOriginalSlots = null;
  let hubDirty = false;
  let editingWorkIdx = -1;
  let editingMasterBookId = null;
  let hubBookColor = BOOK_COLORS[0];
  let hubBookQuery = '';
  let hubBookFilterTag = '전체';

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
  let editView = 'pc';
  let selectedKey = 'left-1-0';
  let mobileGroup = 0;
  let activePcPage = 0;
  let activeMobilePage = 0;
  let activeDockTab = 'items';
  let activeInvGroup = '전체';
  let invQuery = '';
  let dirty = false;
  const MAX_HISTORY = 50;
  let undoStack = [];
  let redoStack = [];
  let textUndoStamp = 0;
  let textUndoField = '';

  const getActivePage = (view = editView) => (view === 'mobile' ? activeMobilePage : activePcPage);
  const setActivePage = (page, view = editView) => {
    if (view === 'mobile') activeMobilePage = page;
    else activePcPage = page;
  };

  function syncHistoryButtons() {
    if (undoBtn) undoBtn.disabled = undoStack.length === 0;
    if (redoBtn) redoBtn.disabled = redoStack.length === 0;
  }

  function clearDecorHistory() {
    undoStack = [];
    redoStack = [];
    textUndoStamp = 0;
    textUndoField = '';
    syncHistoryButtons();
  }

  function pushDecorHistory() {
    if (!isDecorating || !draftSlots) return;
    const snap = JSON.stringify(draftSlots);
    if (undoStack.length && undoStack[undoStack.length - 1].slots === snap) return;
    undoStack.push({ slots: snap, selectedKey, editView, activePcPage, activeMobilePage });
    if (undoStack.length > MAX_HISTORY) undoStack.shift();
    redoStack = [];
    syncHistoryButtons();
  }

  function applyHistoryEntry(entry, label) {
    if (!entry || !isDecorating) return;
    draftSlots = JSON.parse(entry.slots);
    if (entry.editView === 'mobile' || entry.editView === 'pc') editView = entry.editView;
    if (entry.selectedKey) selectedKey = entry.selectedKey;
    activePcPage = Math.min(desk.getPageCount(draftSlots, 'pc') - 1, Math.max(0, Number(entry.activePcPage) || 0));
    activeMobilePage = Math.min(desk.getPageCount(draftSlots, 'mobile') - 1, Math.max(0, Number(entry.activeMobilePage) || 0));
    dirty = originalSlots ? (JSON.stringify(draftSlots) !== JSON.stringify(originalSlots)) : true;
    desk.setDecoratorState({ editView, selectedKey, hoverKey: null });
    desk.applySlots(draftSlots, getActivePage(editView), editView);
    renderDockUI();
    if (bookEditorModal && !bookEditorModal.hidden) {
      if (draftSlots[selectedKey] && desk.BOOKSHELF_OBJECTS && desk.BOOKSHELF_OBJECTS.has(draftSlots[selectedKey].object)) {
        if (sbeShelfNameInput) sbeShelfNameInput.value = draftSlots[selectedKey].name || '';
        renderShelfPickerUI();
      } else {
        closeBookEditor(true);
      }
    }
    syncHistoryButtons();
    setHudStatus(label);
  }

  function undoDecor() {
    if (!isDecorating || !undoStack.length || !draftSlots) return;
    redoStack.push({ slots: JSON.stringify(draftSlots), selectedKey, editView, activePcPage, activeMobilePage });
    if (redoStack.length > MAX_HISTORY) redoStack.shift();
    const prev = undoStack.pop();
    textUndoField = '';
    applyHistoryEntry(prev, `이전 상태로 되돌렸습니다 (남은 취소 ${undoStack.length}회)`);
  }

  function redoDecor() {
    if (!isDecorating || !redoStack.length || !draftSlots) return;
    undoStack.push({ slots: JSON.stringify(draftSlots), selectedKey, editView, activePcPage, activeMobilePage });
    if (undoStack.length > MAX_HISTORY) undoStack.shift();
    const next = redoStack.pop();
    textUndoField = '';
    applyHistoryEntry(next, `다시 실행했습니다 (Ctrl+Y)`);
  }

  function setHudStatus(text, isError = false) {
    if (!hudStatusEl) return;
    hudStatusEl.textContent = text || '소품을 책장으로 끌어놓거나 칸을 눌러 배치하세요';
    hudStatusEl.classList.toggle('is-error', isError);
  }

  function getSlotLabel(key) {
    const baseKey = desk.baseSlotKey(key);
    const allMeta = [...desk.SLOT_META, ...(desk.MOBILE_SLOT_META || [])];
    const meta = allMeta.find(m => m.key === baseKey);
    return meta ? meta.label : key;
  }

  function getDraftPageCount(view = editView) {
    return draftSlots ? desk.getPageCount(draftSlots, view) : 1;
  }

  function firstSlotKeyForPage(pageIndex, view = editView) {
    if (view === 'mobile') {
      return desk.pageSlotKey(pageIndex, 'm-0', 'mobile');
    }
    let baseKey = 'left-1-0';
    if (!desk.isWide()) {
      const grp = desk.MOBILE_GROUPS[mobileGroup] || desk.MOBILE_GROUPS[0];
      baseKey = grp.slots[0];
    }
    return desk.pageSlotKey(pageIndex, baseKey, 'pc');
  }

  function getAllSlotEntries(slotsObj) {
    const entries = desk.SLOT_META.map(m => ({ key: m.key, label: m.label }));
    const pcPageCount = desk.getPageCount(slotsObj, 'pc');
    for (let page = 1; page < pcPageCount; page++) {
      for (const baseKey of desk.SHELF_SLOT_KEYS) {
        const meta = desk.SLOT_META.find(m => m.key === baseKey);
        entries.push({ key: desk.pageSlotKey(page, baseKey, 'pc'), label: meta ? meta.label : baseKey });
      }
    }
    const mobMetaList = desk.MOBILE_SLOT_META || [];
    for (const m of mobMetaList) {
      entries.push({ key: m.key, label: m.label });
    }
    const mobPageCount = desk.getPageCount(slotsObj, 'mobile');
    for (let page = 1; page < mobPageCount; page++) {
      for (const baseKey of (desk.MOBILE_SLOT_KEYS || [])) {
        const meta = mobMetaList.find(m => m.key === baseKey);
        entries.push({ key: desk.pageSlotKey(page, baseKey, 'mobile'), label: meta ? `${meta.label} (${page + 1}P)` : baseKey });
      }
    }
    return entries;
  }

  /* ── 실시간 게임형 꾸미기 모드 진입 / 종료 ──────────────────────────── */
  function scheduleDecorRelayout() {
    if (!isDecorating || !desk.redraw) return;
    requestAnimationFrame(() => {
      if (isDecorating) desk.redraw();
    });
  }

  function enterDecoratingMode(forcedView = null) {
    if (isDecorating) return;
    document.body.classList.remove('gb-open');
    isDecorating = true;
    dirty = false;
    originalSlots = desk.getSlots();
    draftSlots = JSON.parse(JSON.stringify(originalSlots));
    clearDecorHistory();
    activeDockTab = 'items';
    mobileGroup = 0;
    editView = (forcedView === 'pc' || forcedView === 'mobile')
      ? forcedView
      : (desk.isWide() ? 'pc' : 'mobile');
    activePcPage = Math.min(getDraftPageCount('pc') - 1, Math.max(0, desk.getShelfPage('pc')));
    activeMobilePage = Math.min(getDraftPageCount('mobile') - 1, Math.max(0, desk.getShelfPage('mobile')));
    selectedKey = firstSlotKeyForPage(getActivePage(editView), editView);

    window.scrollTo({ top: 0, behavior: 'instant' });
    document.body.classList.add('is-decorating');
    hudEl.hidden = false;
    dockEl.hidden = false;
    setHudStatus(editView === 'mobile'
      ? '모바일 전용 배치 편집 중 (4단 고정 · 페이지별 독립 저장)'
      : 'PC 전용 배치 편집 중 · 상단에서 모바일 배치도 전환할 수 있어요');

    desk.setDecoratorState({
      active: true,
      editView,
      selectedKey,
      hoverKey: null,
      mobileGroup
    });
    renderDockUI();
    scheduleDecorRelayout();
  }

  function switchEditView(nextView) {
    if (!isDecorating || !draftSlots) return;
    const normalized = nextView === 'mobile' ? 'mobile' : 'pc';
    if (normalized === editView) return;
    editView = normalized;
    const maxPage = Math.max(0, getDraftPageCount(editView) - 1);
    setActivePage(Math.min(maxPage, Math.max(0, getActivePage(editView))), editView);
    selectedKey = firstSlotKeyForPage(getActivePage(editView), editView);
    desk.setDecoratorState({ editView, selectedKey, hoverKey: null, mobileGroup });
    renderDockUI();
    scheduleDecorRelayout();
    setHudStatus(editView === 'mobile'
      ? '모바일 전용 배치 편집 중 (4단 고정 · 페이지별 독립 저장)'
      : 'PC 전용 배치 편집 중 (좌·우 책장 · 책상 3칸)');
  }

  function syncEditViewControls() {
    if (viewSwitchEl) {
      for (const btn of viewSwitchEl.querySelectorAll('[data-edit-view]')) {
        const active = btn.dataset.editView === editView;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      }
    }
    if (syncFromPcBtn) {
      syncFromPcBtn.hidden = editView !== 'mobile';
    }
    const showPcColPager = editView === 'pc' && !desk.isWide();
    if (mobPagerEl) {
      mobPagerEl.hidden = !showPcColPager;
    }
    if (slotBadgeEl) {
      slotBadgeEl.classList.toggle('is-always-visible', editView === 'mobile');
    }
  }

  function exitDecoratingMode(revertUnsaved = true) {
    if (!isDecorating) return;
    isDecorating = false;
    clearDecorHistory();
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
      if (!dirty || confirm('저장하지 않은 꾸미기 변경을 취소하고 설정 허브로 이동할까요?')) {
        exitDecoratingMode(true);
        openStudioHub('decor');
      }
      return;
    }
    // 누구나 여는 설정 창. studio-account.js 를 못 불러왔으면 이미 주인장인 사람만 관리 화면으로 간다
    if (window.studioAccount) {
      window.studioAccount.open();
    } else if (auth.isOwner()) {
      openStudioHub('decor');
    } else {
      alert('설정을 불러오지 못했어요. 새로고침해 주세요.');
    }
  }

  window.openStudioSettings = openStudioSettings;
  window.openStudioHub = openStudioHub;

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
        pushDecorHistory();
        draftSlots[selectedKey].category = cat;
        if (categoryInput) categoryInput.value = cat;
        if (draftSlots[selectedKey].showInWorks) {
          syncSlotWorkToMaster(draftSlots, selectedKey, draftSlots[selectedKey].href);
        }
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
      const isDeskSel = Boolean(editView === 'pc' && !desk.isWide() && desk.DESK_SLOT_KEYS && desk.DESK_SLOT_KEYS.includes(selectedKey));
      deskSwitcherEl.hidden = !isDeskSel;
      if (isDeskSel) {
        for (const btn of deskSwitcherEl.querySelectorAll('[data-desk-key]')) {
          btn.classList.toggle('is-active', btn.dataset.deskKey === selectedKey);
        }
      }
    }

    const isBookSlot = Boolean(cfg && desk.BOOKSHELF_OBJECTS && desk.BOOKSHELF_OBJECTS.has(cfg.object));
    if (editBooksBtn) {
      editBooksBtn.hidden = !isBookSlot;
      if (isBookSlot) {
        const cnt = getSlotBookIds(draftSlots, cfg).length;
        editBooksBtn.textContent = `📚 책 고르기 (${cnt})`;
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
          pushDecorHistory();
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

    const isManagedOnly = isManagedOnlyWorkSlot(draftSlots, cfg);
    const showInWorks = Boolean(cfg && (cfg.showInWorks || isManagedOnly));
    if (inWorksInput) {
      inWorksInput.checked = showInWorks;
      inWorksInput.disabled = disabled || isManagedOnly;
    }
    if (worksFieldsEl) {
      worksFieldsEl.hidden = !cfg || isManagedOnly || !cfg.showInWorks;
      if (!worksFieldsEl.hidden) renderWorkCategoryChips(cfg);
    }
    if (categoryInput) {
      categoryInput.value = cfg && cfg.category ? cfg.category : '';
      categoryInput.disabled = disabled || isManagedOnly;
    }
    if (descInput) {
      descInput.value = cfg && cfg.desc ? cfg.desc : '';
      descInput.disabled = disabled || isManagedOnly;
    }
    if (storyInput) {
      storyInput.value = cfg && cfg.story ? cfg.story : '';
      storyInput.disabled = disabled || isManagedOnly;
    }
    if (worksHintEl) {
      if (!cfg) {
        worksHintEl.hidden = true;
      } else if (isManagedOnly) {
        worksHintEl.textContent = Array.isArray(draftSlots && draftSlots._works)
          ? 'Works 관리에 이미 등록된 프로젝트입니다'
          : '기본 Works에 이미 등록된 프로젝트입니다';
        worksHintEl.hidden = false;
      } else if (cfg.showInWorks && (!String(cfg.name || '').trim() || !sanitizeWorkHref(cfg.href))) {
        worksHintEl.textContent = '이름표와 링크 URL을 입력하면 Works 카드에 나타납니다';
        worksHintEl.hidden = false;
      } else {
        worksHintEl.hidden = true;
      }
    }
  }

  function switchShelfPage(nextPage) {
    if (!isDecorating || !draftSlots) return;
    const count = getDraftPageCount(editView);
    if (count <= 1) return;
    const next = ((Math.floor(Number(nextPage) || 0) % count) + count) % count;
    if (next === getActivePage(editView)) return;
    setActivePage(next, editView);
    selectedKey = firstSlotKeyForPage(next, editView);
    desk.setDecoratorState({ selectedKey, hoverKey: null });
    desk.setShelfPage(next, editView);
    renderDockUI();
    const viewLabel = editView === 'mobile' ? '모바일' : 'PC';
    setHudStatus(`${viewLabel} ${String(next + 1).padStart(2, '0')} 페이지를 꾸미는 중입니다`);
  }

  function addShelfPage() {
    if (!isDecorating || !draftSlots) return;
    const count = getDraftPageCount(editView);
    if (count >= desk.MAX_SHELF_PAGES) {
      setHudStatus(`책장 페이지는 최대 ${desk.MAX_SHELF_PAGES}개까지 만들 수 있습니다.`, true);
      return;
    }
    pushDecorHistory();
    const nextPage = count;
    const keys = editView === 'mobile' ? desk.MOBILE_SLOT_KEYS : desk.SHELF_SLOT_KEYS;
    for (const baseKey of keys) {
      draftSlots[desk.pageSlotKey(nextPage, baseKey, editView)] = null;
    }
    if (editView === 'mobile') draftSlots._mobilePageCount = count + 1;
    else draftSlots._shelfPageCount = count + 1;
    setActivePage(nextPage, editView);
    selectedKey = firstSlotKeyForPage(nextPage, editView);
    dirty = true;
    desk.setDecoratorState({ selectedKey, hoverKey: null });
    desk.applySlots(draftSlots, nextPage, editView);
    renderDockUI();
    const viewLabel = editView === 'mobile' ? '모바일' : 'PC';
    setHudStatus(`${viewLabel} ${String(nextPage + 1).padStart(2, '0')} 페이지가 추가되었습니다. 자유롭게 꾸며보세요.`);
  }

  function deleteShelfPage() {
    if (!isDecorating || !draftSlots) return;
    const count = getDraftPageCount(editView);
    if (count <= 1) {
      setHudStatus('마지막 남은 책장 페이지는 삭제할 수 없습니다.', true);
      return;
    }
    const page = getActivePage(editView);
    const pageLabel = String(page + 1).padStart(2, '0');
    const viewLabel = editView === 'mobile' ? '모바일' : 'PC';
    if (!confirm(`${viewLabel} ${pageLabel} 페이지를 삭제할까요? 이 페이지에 배치한 오브젝트는 함께 삭제됩니다.`)) return;
    pushDecorHistory();
    const keys = editView === 'mobile' ? desk.MOBILE_SLOT_KEYS : desk.SHELF_SLOT_KEYS;
    for (let p = page; p < count - 1; p++) {
      for (const baseKey of keys) {
        draftSlots[desk.pageSlotKey(p, baseKey, editView)] = draftSlots[desk.pageSlotKey(p + 1, baseKey, editView)] || null;
      }
    }
    for (const baseKey of keys) {
      draftSlots[desk.pageSlotKey(count - 1, baseKey, editView)] = null;
    }
    if (editView === 'mobile') draftSlots._mobilePageCount = count - 1;
    else draftSlots._shelfPageCount = count - 1;
    const nextPage = Math.min(page, count - 2);
    setActivePage(nextPage, editView);
    selectedKey = firstSlotKeyForPage(nextPage, editView);
    dirty = true;
    desk.setDecoratorState({ selectedKey, hoverKey: null });
    desk.applySlots(draftSlots, nextPage, editView);
    renderDockUI();
    setHudStatus(`${viewLabel} ${pageLabel} 페이지를 삭제했습니다.`);
  }

  function renderShelfPageNav() {
    if (!pageTabsEl) return;
    const count = getDraftPageCount(editView);
    const curPage = Math.max(0, Math.min(count - 1, getActivePage(editView)));
    setActivePage(curPage, editView);
    pageTabsEl.innerHTML = '';
    for (let page = 0; page < count; page++) {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.className = 'sd-pg-tab' + (page === curPage ? ' is-active' : '');
      tab.dataset.shelfPage = String(page);
      tab.setAttribute('aria-pressed', String(page === curPage));
      tab.setAttribute('aria-label', `${editView === 'mobile' ? '모바일' : 'PC'} 책장 ${String(page + 1).padStart(2, '0')} 페이지`);
      tab.textContent = String(page + 1).padStart(2, '0');
      tab.addEventListener('click', () => switchShelfPage(page));
      pageTabsEl.append(tab);
    }
    if (pagePrevBtn) pagePrevBtn.disabled = count <= 1;
    if (pageNextBtn) pageNextBtn.disabled = count <= 1;
    if (pageAddBtn) pageAddBtn.disabled = count >= desk.MAX_SHELF_PAGES;
    if (pageDeleteBtn) pageDeleteBtn.disabled = count <= 1;
    const activeTab = pageTabsEl.querySelector('.is-active');
    if (activeTab) {
      const tabRect = activeTab.getBoundingClientRect();
      const boxRect = pageTabsEl.getBoundingClientRect();
      if (tabRect.left < boxRect.left) pageTabsEl.scrollLeft -= boxRect.left - tabRect.left + 6;
      else if (tabRect.right > boxRect.right) pageTabsEl.scrollLeft += tabRect.right - boxRect.right + 6;
    }
  }

  function renderDockUI() {
    syncEditViewControls();
    renderShelfPageNav();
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
    const isDeskSlot = Boolean(desk.isDeskSlotKey ? desk.isDeskSlotKey(slotKey) : (desk.DESK_SLOT_KEYS && desk.DESK_SLOT_KEYS.includes(slotKey)));
    const isMobileSlot = Boolean(desk.isMobileSlotKey && desk.isMobileSlotKey(slotKey));
    const isWideObj = Boolean(desk.WIDE_ROW_OBJECTS && desk.WIDE_ROW_OBJECTS.has(obj.id));
    if (isWideObj && isDeskSlot) {
      setHudStatus('와이드 책꽂이(2칸)는 책장 칸에만 배치할 수 있어요!', true);
      return;
    }
    pushDecorHistory();
    if (isWideObj && !isMobileSlot) {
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
    const preserveBookIds = Boolean(prev && Array.isArray(prev.bookIds) && prev.bookIds.length && isTargetBookshelf);
    const preserveBooks = Boolean(prev && Array.isArray(prev.books) && prev.books.length && isTargetBookshelf);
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
    if (prev && prev.story) nextEntry.story = prev.story;
    if (preserveBookIds) nextEntry.bookIds = [...prev.bookIds];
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
    const fromIsDesk = Boolean(desk.isDeskSlotKey ? desk.isDeskSlotKey(fromKey) : (desk.DESK_SLOT_KEYS && desk.DESK_SLOT_KEYS.includes(fromKey)));
    const fromIsMobile = Boolean(desk.isMobileSlotKey && desk.isMobileSlotKey(fromKey));
    const destIsDesk = Boolean(desk.isDeskSlotKey ? desk.isDeskSlotKey(toKey) : (desk.DESK_SLOT_KEYS && desk.DESK_SLOT_KEYS.includes(toKey)));
    const destIsMobile = Boolean(desk.isMobileSlotKey && desk.isMobileSlotKey(toKey));
    const isWide = item => Boolean(item && desk.WIDE_ROW_OBJECTS && desk.WIDE_ROW_OBJECTS.has(item.object));
    if (isWide(src)) {
      if (destIsDesk) {
        setHudStatus('와이드 책꽂이(2칸)는 책장 칸에만 배치할 수 있어요!', true);
        return;
      }
      if (!destIsMobile) {
        const bayPrefix = toKey.slice(0, toKey.lastIndexOf('-'));
        destKey = `${bayPrefix}-0`;
        if (destKey === fromKey) return;
      }
    }
    const dest = draftSlots[destKey];
    let swapToFromKey = fromKey;
    if (isWide(dest)) {
      if (fromIsDesk) {
        setHudStatus('와이드 책꽂이(2칸)는 책상 칸과 바꿀 수 없어요!', true);
        return;
      }
      if (!fromIsMobile) {
        const fromBayPrefix = fromKey.slice(0, fromKey.lastIndexOf('-'));
        const siblingKey = fromKey.endsWith('-1') ? `${fromBayPrefix}-0` : `${fromBayPrefix}-1`;
        if (draftSlots[siblingKey]) {
          setHudStatus('옆 칸이 비어 있어야 와이드 책꽂이(2칸)와 자리를 바꿀 수 있어요!', true);
          return;
        }
        swapToFromKey = `${fromBayPrefix}-0`;
      }
    }
    pushDecorHistory();
    if (isWide(src) && !destIsMobile) {
      const bayPrefix = toKey.slice(0, toKey.lastIndexOf('-'));
      draftSlots[`${bayPrefix}-1`] = null;
    }
    const tmp = draftSlots[fromKey];
    draftSlots[fromKey] = null;
    draftSlots[swapToFromKey] = dest;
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
    pushDecorHistory();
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

  let dragListenersAttached = false;
  function handleGlobalPointerCancel() { if (drag) endDragVisuals(); }
  function bindGlobalDragListeners() {
    if (dragListenersAttached) return;
    dragListenersAttached = true;
    window.addEventListener('pointermove', handleGlobalPointerMove, { passive: false });
    window.addEventListener('pointerup', handleGlobalPointerUp);
    window.addEventListener('pointercancel', handleGlobalPointerCancel);
  }
  function unbindGlobalDragListeners() {
    if (!dragListenersAttached) return;
    dragListenersAttached = false;
    window.removeEventListener('pointermove', handleGlobalPointerMove, { passive: false });
    window.removeEventListener('pointerup', handleGlobalPointerUp);
    window.removeEventListener('pointercancel', handleGlobalPointerCancel);
  }

  function endDragVisuals() {
    unbindGlobalDragListeners();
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

      const prevHover = drag.hoverKey;
      const prevOverDock = drag.overDock;
      drag.hoverKey = slotKey;
      drag.overDock = overDock;
      if (prevHover !== slotKey) desk.setDecoratorState({ hoverKey: slotKey });

      if (prevHover !== slotKey || prevOverDock !== overDock) {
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

  // 전역 pointermove는 실제 드래그 시작 시에만 동적으로 바인딩한다 (평소 방문객 성능 보호)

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
      bindGlobalDragListeners();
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
      bindGlobalDragListeners();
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
      scheduleDecorRelayout();
    });
  }
  if (tabPropsBtn) {
    tabPropsBtn.addEventListener('click', () => {
      activeDockTab = 'props';
      syncDockTab();
      renderSelectedProps();
      scheduleDecorRelayout();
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
    if (!grp.slots.includes(desk.baseSlotKey(selectedKey))) {
      selectedKey = desk.pageSlotKey(activePcPage, grp.slots[0], 'pc');
    }
    desk.setDecoratorState({ mobileGroup, selectedKey });
    renderSelectedProps();
  }
  if (viewSwitchEl) {
    viewSwitchEl.addEventListener('click', e => {
      const btn = e.target.closest('[data-edit-view]');
      if (!btn) return;
      switchEditView(btn.dataset.editView);
    });
  }
  if (syncFromPcBtn) {
    syncFromPcBtn.addEventListener('click', () => {
      if (!isDecorating || !draftSlots) return;
      if (!confirm('현재 PC 책장과 책상 소품들을 모바일 4단 책장 페이지로 복사할까요? (기존 모바일 배치는 덮어씌워집니다)')) return;
      pushDecorHistory();
      desk.seedMobileFromPc(draftSlots);
      activeMobilePage = 0;
      selectedKey = firstSlotKeyForPage(0, 'mobile');
      dirty = true;
      desk.setDecoratorState({ selectedKey, hoverKey: null });
      desk.applySlots(draftSlots, 0, 'mobile');
      renderDockUI();
      setHudStatus('PC 소품을 모바일 페이지로 복사했습니다 · 저장을 눌러 확정하세요');
    });
  }
  if (mobPrevBtn) mobPrevBtn.addEventListener('click', () => shiftMobileGroup(-1));
  if (mobNextBtn) mobNextBtn.addEventListener('click', () => shiftMobileGroup(1));
  if (pagePrevBtn) pagePrevBtn.addEventListener('click', () => switchShelfPage(getActivePage(editView) - 1));
  if (pageNextBtn) pageNextBtn.addEventListener('click', () => switchShelfPage(getActivePage(editView) + 1));
  if (pageAddBtn) pageAddBtn.addEventListener('click', addShelfPage);
  if (pageDeleteBtn) pageDeleteBtn.addEventListener('click', deleteShelfPage);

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
    const isManagedOnly = isManagedOnlyWorkSlot(draftSlots, cfg);
    if (inWorksInput) {
      inWorksInput.checked = Boolean(cfg && (cfg.showInWorks || isManagedOnly));
      inWorksInput.disabled = !cfg || isManagedOnly;
    }
    if (worksFieldsEl) {
      worksFieldsEl.hidden = !cfg || isManagedOnly || !cfg.showInWorks;
      if (!worksFieldsEl.hidden) renderWorkCategoryChips(cfg);
    }
    if (categoryInput) categoryInput.disabled = !cfg || isManagedOnly;
    if (descInput) descInput.disabled = !cfg || isManagedOnly;
    if (storyInput) storyInput.disabled = !cfg || isManagedOnly;
    if (worksHintEl) {
      if (!cfg) {
        worksHintEl.hidden = true;
      } else if (isManagedOnly) {
        worksHintEl.textContent = Array.isArray(draftSlots._works)
          ? 'Works 관리에 이미 등록된 프로젝트입니다'
          : '기본 Works에 이미 등록된 프로젝트입니다';
        worksHintEl.hidden = false;
      } else if (cfg.showInWorks && (!String(cfg.name || '').trim() || !sanitizeWorkHref(cfg.href))) {
        worksHintEl.textContent = '이름표와 링크 URL을 입력하면 Works 카드에 나타납니다';
        worksHintEl.hidden = false;
      } else {
        worksHintEl.hidden = true;
      }
    }
  }

  let propApplyTimer = 0;
  function scheduleApplyDraftSlots() {
    clearTimeout(propApplyTimer);
    propApplyTimer = setTimeout(() => {
      if (draftSlots) desk.applySlots(draftSlots);
    }, 140);
  }
  function bindPropField(el, field) {
    if (!el) return;
    el.addEventListener('focus', () => { textUndoField = ''; });
    el.addEventListener('blur', () => {
      textUndoField = '';
      if (propApplyTimer) {
        clearTimeout(propApplyTimer);
        propApplyTimer = 0;
        if (draftSlots) desk.applySlots(draftSlots);
      }
    });
    el.addEventListener('input', () => {
      if (!draftSlots || !draftSlots[selectedKey]) return;
      const now = Date.now();
      const keyTag = `${selectedKey}:${field}`;
      if (textUndoField !== keyTag || now - textUndoStamp > 1400) {
        pushDecorHistory();
        textUndoField = keyTag;
      }
      textUndoStamp = now;
      const prevHref = draftSlots[selectedKey].href;
      draftSlots[selectedKey][field] = el.value;
      dirty = true;
      if (draftSlots[selectedKey].showInWorks && (field === 'name' || field === 'href' || field === 'category' || field === 'desc' || field === 'story' || field === 'note')) {
        syncSlotWorkToMaster(draftSlots, selectedKey, prevHref);
        scheduleApplyDraftSlots();
      } else if (field === 'name') {
        scheduleApplyDraftSlots();
      }
      if (field === 'name' || field === 'href') updateWorksHintState();
    });
  }
  bindPropField(nameInput, 'name');
  bindPropField(hrefInput, 'href');
  bindPropField(noteInput, 'note');
  bindPropField(categoryInput, 'category');
  bindPropField(descInput, 'desc');
  bindPropField(storyInput, 'story');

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
      pushDecorHistory();
      const prevHref = draftSlots[selectedKey].href;
      if (inWorksInput.checked) draftSlots[selectedKey].showInWorks = true;
      else delete draftSlots[selectedKey].showInWorks;
      syncSlotWorkToMaster(draftSlots, selectedKey, prevHref);
      dirty = true;
      desk.applySlots(draftSlots);
      renderSelectedProps();
    });
  }

  if (undoBtn) undoBtn.addEventListener('click', undoDecor);
  if (redoBtn) redoBtn.addEventListener('click', redoDecor);

  if (hubFromHudBtn) {
    hubFromHudBtn.addEventListener('click', () => {
      if (dirty && !confirm('저장하지 않은 꾸미기 변경을 취소하고 설정 허브로 이동할까요?')) return;
      exitDecoratingMode(true);
      openStudioHub('decor');
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (editView === 'mobile') {
        if (!confirm('모바일 책장 배치를 현재 PC 구성 기준으로 초기화할까요? (PC 배치 · 내 책 창고 · Works는 그대로 유지됩니다)')) return;
        pushDecorHistory();
        desk.seedMobileFromPc(draftSlots);
        activeMobilePage = 0;
        selectedKey = firstSlotKeyForPage(0, 'mobile');
        dirty = true;
        desk.setDecoratorState({ selectedKey, hoverKey: null });
        desk.applySlots(draftSlots, 0, 'mobile');
        setHudStatus('모바일 배치를 초기화했습니다 · 저장을 눌러 확정하세요');
        renderDockUI();
        return;
      }
      if (!confirm('PC 책장 배치와 페이지를 처음 기본 구성으로 되돌릴까요? (모바일 배치 · 내 책 창고 · Works는 그대로 유지됩니다)')) return;
      pushDecorHistory();
      const savedBooks = draftSlots && Array.isArray(draftSlots._booksMaster)
        ? JSON.parse(JSON.stringify(draftSlots._booksMaster))
        : [];
      const savedWorks = draftSlots && Array.isArray(draftSlots._works)
        ? JSON.parse(JSON.stringify(draftSlots._works))
        : null;
      const savedOwnerPostit = draftSlots && draftSlots._ownerPostit
        ? JSON.parse(JSON.stringify(draftSlots._ownerPostit))
        : null;
      const savedMobileEntries = {};
      if (draftSlots) {
        if (draftSlots._mobilePageCount !== undefined) savedMobileEntries._mobilePageCount = draftSlots._mobilePageCount;
        for (const k of Object.keys(draftSlots)) {
          if (desk.isMobileSlotKey && desk.isMobileSlotKey(k)) {
            savedMobileEntries[k] = JSON.parse(JSON.stringify(draftSlots[k]));
          }
        }
      }
      draftSlots = desk.getDefaultSlots();
      for (const k of Object.keys(draftSlots)) {
        if (desk.isMobileSlotKey && desk.isMobileSlotKey(k)) delete draftSlots[k];
      }
      Object.assign(draftSlots, savedMobileEntries);
      if (savedBooks.length) draftSlots._booksMaster = savedBooks;
      if (savedWorks !== null) draftSlots._works = savedWorks;
      if (savedOwnerPostit) draftSlots._ownerPostit = savedOwnerPostit;
      activePcPage = 0;
      mobileGroup = 0;
      selectedKey = firstSlotKeyForPage(0, 'pc');
      dirty = true;
      desk.setDecoratorState({ selectedKey, hoverKey: null, mobileGroup });
      desk.applySlots(draftSlots, 0, 'pc');
      setHudStatus('PC 기본 배치로 되돌렸습니다 · 저장을 눌러 확정하세요');
      renderDockUI();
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
        if (Array.isArray(draftSlots._works)) syncAllSlotWorksToMaster(draftSlots);
        await auth.sbFetch('rpc/studio_save_shelf', {
          method: 'POST',
          body: JSON.stringify({ p_slots: buildCompactSavePayload(draftSlots) })
        }, true);
        originalSlots = JSON.parse(JSON.stringify(draftSlots));
        dirty = false;
        if (desk.cacheSlots) desk.cacheSlots(originalSlots);
        desk.applySlots(originalSlots);
        setHudStatus('저장 완료! 모든 방문객에게 바로 반영됩니다.');
        setTimeout(() => {
          if (isDecorating && !dirty) exitDecoratingMode(false);
        }, 700);
      } catch (err) {
        setHudStatus(`저장 실패: ${formatSaveError(err)}`, true);
      } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = prev;
      }
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      (window.studioAccount || auth).logout();
      exitDecoratingMode(true);
    });
  }

  /* ── 공용 마스터 책 창고(_booksMaster) 헬퍼 ─────────────────────────── */
  function ensureMasterBooks(slotsObj) {
    if (!slotsObj) return [];
    if (!Array.isArray(slotsObj._booksMaster)) slotsObj._booksMaster = [];
    return slotsObj._booksMaster;
  }

  function getSlotBookIds(slotsObj, cfg) {
    if (!cfg) return [];
    const master = ensureMasterBooks(slotsObj);
    const validIds = new Set(master.map(b => b.id));
    if (Array.isArray(cfg.bookIds)) {
      return cfg.bookIds.filter(id => validIds.has(id));
    }
    return [];
  }

  function syncMasterBooksToSlots(slotsObj) {
    if (!slotsObj) return;
    const master = ensureMasterBooks(slotsObj);
    const byId = new Map(master.map(b => [b.id, b]));
    for (const { key } of getAllSlotEntries(slotsObj)) {
      const s = slotsObj[key];
      if (!s || !desk.BOOKSHELF_OBJECTS || !desk.BOOKSHELF_OBJECTS.has(s.object)) continue;
      if (Array.isArray(s.bookIds)) {
        const cleanIds = [];
        const seen = new Set();
        for (const id of s.bookIds) {
          if (byId.has(id) && !seen.has(id)) {
            seen.add(id);
            cleanIds.push(id);
          }
        }
        s.bookIds = cleanIds;
        s.books = cleanIds.map(id => {
          const mb = byId.get(id);
          const outBook = { title: mb.title, author: mb.author, color: mb.color, comment: mb.comment, link: mb.link };
          if (mb.cover) outBook.cover = mb.cover;
          return outBook;
        });
      }
    }
  }

  function makeBookId(master) {
    const existing = new Set(master.map(b => b.id));
    let id = `bk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
    while (existing.has(id)) id += 'x';
    return id;
  }

  function getAllMasterTags(slotsObj) {
    const out = [];
    const seen = new Set();
    for (const b of ensureMasterBooks(slotsObj)) {
      const t = String(b.tag || '').trim();
      if (!t) continue;
      const k = t.toLowerCase();
      if (seen.has(k)) continue;
      seen.add(k);
      out.push(t);
    }
    return out;
  }

  function renderColorSwatchesInto(containerEl, customInputEl, activeHex, onPick) {
    if (!containerEl) return;
    containerEl.innerHTML = '';
    for (const hex of BOOK_COLORS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ss-accent-dot' + (activeHex.toLowerCase() === hex.toLowerCase() ? ' is-selected' : '');
      btn.style.background = hex;
      btn.setAttribute('aria-label', `책등 색 ${hex}`);
      btn.addEventListener('click', () => onPick(hex));
      containerEl.append(btn);
    }
    if (customInputEl) customInputEl.value = activeHex;
  }

  /* ── 서재 팝업(#studioBooksModal) 내부 인라인 책 바로 수정 ─────────── */
  const sbInlineForm = document.getElementById('sbInlineForm');
  const sbInlineTitleEl = document.getElementById('sbInlineTitle');
  const sbInlineCancelTop = document.getElementById('sbInlineCancelTop');
  const sbInTitleInput = document.getElementById('sbInTitle');
  const sbInAuthorInput = document.getElementById('sbInAuthor');
  const sbInTagInput = document.getElementById('sbInTag');
  const sbInColorsEl = document.getElementById('sbInColors');
  const sbInCustomColor = document.getElementById('sbInCustomColor');
  const sbInCommentInput = document.getElementById('sbInComment');
  const sbInLinkInput = document.getElementById('sbInLink');
  const sbInCancelBtn = document.getElementById('sbInCancelBtn');
  const sbInSaveBtn = document.getElementById('sbInSaveBtn');
  let sbInlineIdx = -1;
  let sbInlineBookId = null;
  let sbInlineColor = BOOK_COLORS[0];

  function renderInlineBookSwatches() {
    renderColorSwatchesInto(sbInColorsEl, sbInCustomColor, sbInlineColor, hex => {
      sbInlineColor = hex;
      renderInlineBookSwatches();
    });
  }

  const sbInlineCoverCtrl = createCoverController({
    previewEl: document.getElementById('sbInCoverPreview'),
    urlInput: document.getElementById('sbInCover'),
    searchBtn: document.getElementById('sbInSearchCoverBtn'),
    uploadBtn: document.getElementById('sbInUploadCoverBtn'),
    clearBtn: document.getElementById('sbInClearCoverBtn'),
    fileInput: document.getElementById('sbInCoverFile'),
    hintEl: document.getElementById('sbInCoverHint'),
    resultsEl: document.getElementById('sbInCoverResults'),
    titleInput: sbInTitleInput,
    authorInput: sbInAuthorInput,
    onColorExtracted: hex => {
      sbInlineColor = hex;
      renderInlineBookSwatches();
    }
  });

  function closeInlineBookEdit() {
    sbInlineIdx = -1;
    sbInlineBookId = null;
    if (sbInlineForm) sbInlineForm.hidden = true;
    sbInlineCoverCtrl.reset();
  }

  function openInlineBookEdit(idx) {
    if (!sbInlineForm || !activeBookshelfItem || !auth || !auth.isOwner()) return;
    const liveSlots = desk.getSlots();
    const slotKey = (activeBookshelfItem.slotKey && liveSlots[activeBookshelfItem.slotKey])
      ? activeBookshelfItem.slotKey
      : Object.keys(liveSlots).find(k => liveSlots[k] && liveSlots[k].id === activeBookshelfItem.id);
    const slotCfg = slotKey ? liveSlots[slotKey] : null;
    const master = ensureMasterBooks(liveSlots);
    const byId = new Map(master.map(m => [m.id, m]));

    let target = null;
    if (slotCfg && Array.isArray(slotCfg.bookIds) && slotCfg.bookIds[idx]) {
      target = byId.get(slotCfg.bookIds[idx]) || null;
    }
    const fallbackBook = (activeBookshelfItem.books && activeBookshelfItem.books[idx]) || null;
    if (!target && fallbackBook) {
      target = master.find(m => m.title === fallbackBook.title && (m.author || '') === (fallbackBook.author || '')) || null;
    }
    const src = target || fallbackBook;
    if (!src) return;

    sbInlineIdx = idx;
    sbInlineBookId = target ? target.id : null;
    sbInlineColor = src.color || BOOK_COLORS[0];
    if (sbInlineTitleEl) sbInlineTitleEl.textContent = `✏️ '${src.title}' 편집 중`;
    if (sbInTitleInput) sbInTitleInput.value = src.title || '';
    if (sbInAuthorInput) sbInAuthorInput.value = src.author || '';
    if (sbInTagInput) sbInTagInput.value = (target && target.tag) || '';
    if (sbInCommentInput) sbInCommentInput.value = src.comment || '';
    if (sbInLinkInput) sbInLinkInput.value = src.link || '';
    renderInlineBookSwatches();
    sbInlineCoverCtrl.setCover(src.cover || '');
    sbInlineForm.hidden = false;
    sbInlineForm.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    setTimeout(() => { if (sbInTitleInput) sbInTitleInput.focus(); }, 60);
  }

  if (sbInCustomColor) {
    sbInCustomColor.addEventListener('input', () => {
      sbInlineColor = sbInCustomColor.value;
      renderInlineBookSwatches();
    });
  }
  if (sbInlineCancelTop) sbInlineCancelTop.addEventListener('click', closeInlineBookEdit);
  if (sbInCancelBtn) sbInCancelBtn.addEventListener('click', closeInlineBookEdit);
  if (sbInlineForm) {
    sbInlineForm.addEventListener('submit', async e => {
      e.preventDefault();
      if (!activeBookshelfItem || !auth || !auth.isOwner()) return;
      const title = sbInTitleInput ? sbInTitleInput.value.trim() : '';
      if (!title) {
        if (sbInTitleInput) sbInTitleInput.focus();
        return;
      }
      const previousSlots = desk.getSlots();
      const liveSlots = JSON.parse(JSON.stringify(previousSlots));
      const slotKey = (activeBookshelfItem.slotKey && liveSlots[activeBookshelfItem.slotKey])
        ? activeBookshelfItem.slotKey
        : Object.keys(liveSlots).find(k => liveSlots[k] && liveSlots[k].id === activeBookshelfItem.id);
      if (!slotKey || !liveSlots[slotKey]) return;

      const master = ensureMasterBooks(liveSlots);
      const cover = safeBookCover(sbInlineCoverCtrl.getCover());
      const updated = {
        title: title.slice(0, 48),
        author: sbInAuthorInput ? sbInAuthorInput.value.trim().slice(0, 32) : '',
        tag: sbInTagInput ? sbInTagInput.value.trim().slice(0, 20) : '',
        color: sbInlineColor || '#8f3d32',
        comment: sbInCommentInput ? sbInCommentInput.value.trim().slice(0, 240) : '',
        link: sbInLinkInput ? sbInLinkInput.value.trim().slice(0, 300) : ''
      };
      if (cover) updated.cover = cover;

      let target = sbInlineBookId ? master.find(m => m.id === sbInlineBookId) : null;
      if (target) {
        Object.assign(target, updated);
        if (!cover) delete target.cover;
      } else {
        const newId = makeBookId(master);
        master.unshift({ id: newId, ...updated });
        if (!Array.isArray(liveSlots[slotKey].bookIds)) liveSlots[slotKey].bookIds = [];
        if (sbInlineIdx >= 0 && sbInlineIdx < liveSlots[slotKey].bookIds.length) {
          liveSlots[slotKey].bookIds[sbInlineIdx] = newId;
        } else {
          liveSlots[slotKey].bookIds.push(newId);
        }
      }

      syncMasterBooksToSlots(liveSlots);
      const savedIdx = sbInlineIdx;
      if (sbInSaveBtn) {
        sbInSaveBtn.disabled = true;
        sbInSaveBtn.textContent = '저장 중...';
      }
      setLibraryOrderHint('수정 내용을 저장하는 중...');
      try {
        await auth.sbFetch('rpc/studio_save_shelf', {
          method: 'POST',
          body: JSON.stringify({ p_slots: buildCompactSavePayload(liveSlots) })
        }, true);
        if (desk.cacheSlots) desk.cacheSlots(liveSlots);
        desk.applySlots(liveSlots);
        const liveCfg = liveSlots[slotKey];
        activeBookshelfItem = {
          ...activeBookshelfItem,
          books: Array.isArray(liveCfg.books) ? liveCfg.books.slice() : []
        };
        closeInlineBookEdit();
        openStudioBookshelf(activeBookshelfItem, savedIdx >= 0 ? savedIdx : null);
        setLibraryOrderHint(`'${updated.title}' 수정 완료! PC·모바일 책꽂이에 모두 반영되었습니다.`);
      } catch (err) {
        desk.applySlots(previousSlots);
        setLibraryOrderHint(`저장 실패: ${formatSaveError(err)}`, true);
      } finally {
        if (sbInSaveBtn) {
          sbInSaveBtn.disabled = false;
          sbInSaveBtn.textContent = '저장';
        }
      }
    });
  }

  /* ── 책꽂이 구성 모달 (내 책 창고에서 검색·체크해 꽂기) ─────────────── */
  function renderQuickAddSwatches() {
    renderColorSwatchesInto(sbeColorsEl, sbeCustomColor, selectedBookColor, hex => {
      selectedBookColor = hex;
      renderQuickAddSwatches();
    });
  }

  const sbeCoverCtrl = createCoverController({
    previewEl: document.getElementById('sbeCoverPreview'),
    urlInput: document.getElementById('sbeBookCover'),
    searchBtn: document.getElementById('sbeSearchCoverBtn'),
    uploadBtn: document.getElementById('sbeUploadCoverBtn'),
    clearBtn: document.getElementById('sbeClearCoverBtn'),
    fileInput: document.getElementById('sbeCoverFile'),
    hintEl: document.getElementById('sbeCoverHint'),
    resultsEl: document.getElementById('sbeCoverResults'),
    titleInput: sbeTitleInput,
    authorInput: sbeAuthorInput,
    onColorExtracted: hex => {
      selectedBookColor = hex;
      renderQuickAddSwatches();
    }
  });

  function resetQuickAddForm(hideForm = false) {
    if (sbeTitleInput) sbeTitleInput.value = '';
    if (sbeAuthorInput) sbeAuthorInput.value = '';
    if (sbeTagInput) sbeTagInput.value = (draftSlots && draftSlots[selectedKey] && draftSlots[selectedKey].name) || '';
    if (sbeCommentInput) sbeCommentInput.value = '';
    if (sbeLinkInput) sbeLinkInput.value = '';
    sbeCoverCtrl.reset();
    const master = ensureMasterBooks(draftSlots);
    selectedBookColor = BOOK_COLORS[master.length % BOOK_COLORS.length];
    renderQuickAddSwatches();
    if (hideForm && sbeForm) sbeForm.hidden = true;
  }

  function getFilteredPickerBooks() {
    const master = ensureMasterBooks(draftSlots);
    const q = pickerQuery.trim().toLowerCase();
    return master.filter(b => {
      if (pickerTag !== '전체' && String(b.tag || '').trim() !== pickerTag) return false;
      if (!q) return true;
      const hay = `${b.title} ${b.author || ''} ${b.tag || ''} ${b.comment || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }

  function toggleBookInSelectedShelf(bookId) {
    const cfg = draftSlots && draftSlots[selectedKey];
    if (!cfg) return;
    if (!Array.isArray(cfg.bookIds)) cfg.bookIds = [];
    const idx = cfg.bookIds.indexOf(bookId);
    if (idx >= 0) {
      pushDecorHistory();
      cfg.bookIds.splice(idx, 1);
    } else {
      if (cfg.bookIds.length >= MAX_BOOKS_PER_SHELF) {
        alert(`한 책꽂이에는 최대 ${MAX_BOOKS_PER_SHELF}권까지 꽂을 수 있습니다.`);
        return;
      }
      pushDecorHistory();
      cfg.bookIds.push(bookId);
    }
    dirty = true;
    syncMasterBooksToSlots(draftSlots);
    desk.applySlots(draftSlots);
    renderSelectedProps();
    renderShelfPickerUI();
  }

  function movePickedBook(fromIdx, toIdx) {
    const cfg = draftSlots && draftSlots[selectedKey];
    if (!cfg || !Array.isArray(cfg.bookIds)) return;
    const ids = cfg.bookIds;
    if (fromIdx < 0 || toIdx < 0 || fromIdx >= ids.length || toIdx >= ids.length || fromIdx === toIdx) return;
    pushDecorHistory();
    const [moved] = ids.splice(fromIdx, 1);
    ids.splice(toIdx, 0, moved);
    dirty = true;
    syncMasterBooksToSlots(draftSlots);
    desk.applySlots(draftSlots);
    renderSelectedProps();
    renderShelfPickerUI();
  }

  function renderShelfPickerUI() {
    const cfg = draftSlots && draftSlots[selectedKey];
    const master = ensureMasterBooks(draftSlots);
    const byId = new Map(master.map(b => [b.id, b]));
    const pickedIds = getSlotBookIds(draftSlots, cfg);
    const pickedSet = new Set(pickedIds);

    if (sbeCountEl) sbeCountEl.textContent = `${pickedIds.length} / ${MAX_BOOKS_PER_SHELF}`;
    if (sbeClearShelfBooksBtn) sbeClearShelfBooksBtn.hidden = pickedIds.length === 0;

    // 1) 현재 이 책꽂이에 꽂힌 책 목록 (순서 이동 + 빼기)
    if (sbeListEl) {
      sbeListEl.innerHTML = '';
      if (!pickedIds.length) {
        const empty = document.createElement('div');
        empty.className = 'sd-tray-empty';
        empty.textContent = '아직 꽂힌 책이 없습니다. 아래 내 책 창고에서 원하는 책을 클릭해 꽂아보세요!';
        sbeListEl.append(empty);
      } else {
        pickedIds.forEach((bid, idx) => {
          const b = byId.get(bid);
          if (!b) return;
          const row = document.createElement('div');
          row.className = 'sbe-row';

          const dragHandle = document.createElement('span');
          dragHandle.className = 'sbe-drag-handle';
          dragHandle.textContent = '⋮⋮';
          dragHandle.title = '드래그해서 순서 변경';
          dragHandle.setAttribute('aria-hidden', 'true');

          const sw = createBookThumbNode(b);

          const info = document.createElement('div');
          info.className = 'sbe-row-info';
          const t = document.createElement('strong');
          t.className = 'sbe-row-title';
          t.textContent = `${idx + 1}. ${b.title}`;
          if (b.tag) {
            const tp = document.createElement('span');
            tp.className = 'sbp-tag-pill';
            tp.textContent = `#${b.tag}`;
            t.append(tp);
          }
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
          upBtn.addEventListener('click', () => movePickedBook(idx, idx - 1));

          const dnBtn = document.createElement('button');
          dnBtn.type = 'button';
          dnBtn.className = 'sbe-mini-btn';
          dnBtn.textContent = '↓';
          dnBtn.disabled = idx === pickedIds.length - 1;
          dnBtn.title = '아래로 이동';
          dnBtn.addEventListener('click', () => movePickedBook(idx, idx + 1));

          const rmBtn = document.createElement('button');
          rmBtn.type = 'button';
          rmBtn.className = 'sbe-mini-btn is-del';
          rmBtn.textContent = '빼기';
          rmBtn.title = '이 책꽂이에서만 빼기 (책 창고에는 유지됨)';
          rmBtn.addEventListener('click', () => toggleBookInSelectedShelf(bid));

          acts.append(upBtn, dnBtn, rmBtn);
          row.append(dragHandle, sw, info, acts);
          attachBookDragSource(row, idx, movePickedBook);
          sbeListEl.append(row);
        });
      }
    }

    // 2) 태그 필터 칩
    const tags = getAllMasterTags(draftSlots);
    if (pickerTag !== '전체' && !tags.includes(pickerTag)) pickerTag = '전체';
    if (sbePickerTagsEl) {
      sbePickerTagsEl.innerHTML = '';
      if (tags.length) {
        for (const tag of ['전체', ...tags]) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'sbp-tag-chip' + (pickerTag === tag ? ' is-active' : '');
          btn.textContent = tag === '전체' ? `전체 (${master.length})` : `#${tag}`;
          btn.addEventListener('click', () => {
            pickerTag = tag;
            renderShelfPickerUI();
          });
          sbePickerTagsEl.append(btn);
        }
      }
    }

    // 3) 창고 검색 결과 체크리스트
    const filtered = getFilteredPickerBooks();
    const unpickedFiltered = filtered.filter(b => !pickedSet.has(b.id));
    if (sbePickAllFilteredBtn) {
      sbePickAllFilteredBtn.hidden = !(unpickedFiltered.length > 0 && (pickerQuery.trim() || pickerTag !== '전체' || filtered.length <= 12));
      if (!sbePickAllFilteredBtn.hidden) {
        sbePickAllFilteredBtn.textContent = `보이는 책 모두 꽂기 (+${unpickedFiltered.length})`;
      }
    }

    if (sbePickerListEl) {
      sbePickerListEl.innerHTML = '';
      if (!master.length) {
        const empty = document.createElement('div');
        empty.className = 'sd-tray-empty';
        empty.textContent = '내 책 창고가 비어 있습니다. 위의 [+ 새 책 등록]이나 [⚙ 설정 → 내 책 창고]에서 책을 먼저 등록해 보세요!';
        sbePickerListEl.append(empty);
      } else if (!filtered.length) {
        const empty = document.createElement('div');
        empty.className = 'sd-tray-empty';
        empty.textContent = '검색 조건과 일치하는 책이 없습니다.';
        sbePickerListEl.append(empty);
      } else {
        for (const b of filtered) {
          const isPicked = pickedSet.has(b.id);
          const row = document.createElement('button');
          row.type = 'button';
          row.className = 'sbp-pick-row' + (isPicked ? ' is-picked' : '');
          row.setAttribute('aria-pressed', String(isPicked));

          const chk = document.createElement('span');
          chk.className = 'sbp-check';
          chk.textContent = '✓';

          const sw = createBookThumbNode(b);

          const info = document.createElement('div');
          info.className = 'sbe-row-info';
          const t = document.createElement('strong');
          t.className = 'sbe-row-title';
          t.textContent = b.title;
          if (b.tag) {
            const tp = document.createElement('span');
            tp.className = 'sbp-tag-pill';
            tp.textContent = `#${b.tag}`;
            t.append(tp);
          }
          const sub = document.createElement('span');
          sub.className = 'sbe-row-sub';
          sub.textContent = [b.author, b.comment].filter(Boolean).join(' · ') || '한줄평 없음';
          info.append(t, sub);

          const badge = document.createElement('span');
          badge.className = 'sbp-pick-badge';
          badge.textContent = isPicked ? '꽂힘' : '+ 꽂기';

          row.append(chk, sw, info, badge);
          row.addEventListener('click', () => toggleBookInSelectedShelf(b.id));
          sbePickerListEl.append(row);
        }
      }
    }
  }

  function setBookEditorStatus(text, isError = false) {
    if (!sbeFooterStatusEl) return;
    sbeFooterStatusEl.textContent = text;
    sbeFooterStatusEl.classList.toggle('is-error', isError);
  }

  function openBookEditor(directMode = false) {
    if (!bookEditorModal || !draftSlots || !draftSlots[selectedKey]) return;
    isDirectBookEdit = Boolean(directMode);
    pickerQuery = '';
    pickerTag = '전체';
    if (sbePickerSearchInput) sbePickerSearchInput.value = '';
    if (sbeShelfNameInput) sbeShelfNameInput.value = draftSlots[selectedKey].name || '';
    resetQuickAddForm(true);
    renderShelfPickerUI();

    if (isDirectBookEdit) {
      setBookEditorStatus('책을 골라 꽂은 뒤 \'저장\'을 누르면 모든 방문객에게 바로 반영됩니다.');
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
    setTimeout(() => { if (sbePickerSearchInput) sbePickerSearchInput.focus(); }, 60);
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

  let isSavingDirectBook = false;
  async function saveDirectBookEditor() {
    if (!isDirectBookEdit || !draftSlots || isSavingDirectBook) return;
    isSavingDirectBook = true;
    const savedSnapshot = JSON.parse(JSON.stringify(draftSlots));
    if (sbeDoneBtn) {
      sbeDoneBtn.disabled = true;
      sbeDoneBtn.textContent = '저장 중...';
    }
    setBookEditorStatus('책꽂이를 저장하는 중...');
    try {
      await auth.sbFetch('rpc/studio_save_shelf', {
        method: 'POST',
        body: JSON.stringify({ p_slots: buildCompactSavePayload(savedSnapshot) })
      }, true);
      directBackupSlots = savedSnapshot;
      dirty = false;
      if (desk.cacheSlots) desk.cacheSlots(savedSnapshot);
      desk.applySlots(savedSnapshot);
      setBookEditorStatus('저장 완료! 책장에 바로 반영되었습니다.');
      isSavingDirectBook = false;
      setTimeout(() => closeBookEditor(true), 450);
    } catch (err) {
      isSavingDirectBook = false;
      setBookEditorStatus(`저장 실패: ${formatSaveError(err)}`, true);
      if (sbeDoneBtn) {
        sbeDoneBtn.disabled = false;
        sbeDoneBtn.textContent = '저장';
      }
    }
  }

  function closeBookEditor(skipRevert = false) {
    if (!bookEditorModal || isSavingDirectBook) return;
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
  if (sbeShelfNameInput) {
    sbeShelfNameInput.addEventListener('input', () => {
      if (!draftSlots || !draftSlots[selectedKey]) return;
      draftSlots[selectedKey].name = sbeShelfNameInput.value.slice(0, 28);
      dirty = true;
      desk.applySlots(draftSlots);
      renderSelectedProps();
    });
  }
  if (sbeClearShelfBooksBtn) {
    sbeClearShelfBooksBtn.addEventListener('click', () => {
      if (!draftSlots || !draftSlots[selectedKey]) return;
      if (!confirm('이 책꽂이에 꽂힌 책들을 모두 뺄까요? (내 책 창고에는 그대로 남아 있습니다)')) return;
      pushDecorHistory();
      draftSlots[selectedKey].bookIds = [];
      draftSlots[selectedKey].books = [];
      dirty = true;
      desk.applySlots(draftSlots);
      renderSelectedProps();
      renderShelfPickerUI();
    });
  }
  if (sbePickAllFilteredBtn) {
    sbePickAllFilteredBtn.addEventListener('click', () => {
      const cfg = draftSlots && draftSlots[selectedKey];
      if (!cfg) return;
      if (!Array.isArray(cfg.bookIds)) cfg.bookIds = [];
      const set = new Set(cfg.bookIds);
      const toAdd = [];
      for (const b of getFilteredPickerBooks()) {
        if (set.has(b.id)) continue;
        if (cfg.bookIds.length + toAdd.length >= MAX_BOOKS_PER_SHELF) break;
        toAdd.push(b.id);
        set.add(b.id);
      }
      if (!toAdd.length) return;
      pushDecorHistory();
      cfg.bookIds.push(...toAdd);
      const added = toAdd.length;
      dirty = true;
      syncMasterBooksToSlots(draftSlots);
      desk.applySlots(draftSlots);
      renderSelectedProps();
      renderShelfPickerUI();
      setBookEditorStatus(`${added}권을 이 책꽂이에 한 번에 꽂았습니다.`);
    });
  }
  if (sbeToggleQuickAddBtn) {
    sbeToggleQuickAddBtn.addEventListener('click', () => {
      if (!sbeForm) return;
      sbeForm.hidden = !sbeForm.hidden;
      if (!sbeForm.hidden) {
        resetQuickAddForm(false);
        if (sbeTitleInput) sbeTitleInput.focus();
      }
    });
  }
  if (sbePickerSearchInput) {
    sbePickerSearchInput.addEventListener('input', () => {
      pickerQuery = sbePickerSearchInput.value;
      renderShelfPickerUI();
    });
  }
  if (sbeCustomColor) {
    sbeCustomColor.addEventListener('input', () => {
      selectedBookColor = sbeCustomColor.value;
      renderQuickAddSwatches();
    });
  }
  if (sbeCancelEditBtn) {
    sbeCancelEditBtn.addEventListener('click', () => resetQuickAddForm(true));
  }
  if (sbeForm) {
    sbeForm.addEventListener('submit', e => {
      e.preventDefault();
      if (!draftSlots || !draftSlots[selectedKey]) return;
      const title = sbeTitleInput ? sbeTitleInput.value.trim() : '';
      if (!title) {
        if (sbeTitleInput) sbeTitleInput.focus();
        return;
      }
      const master = ensureMasterBooks(draftSlots);
      if (master.length >= MAX_MASTER_BOOKS) {
        alert(`내 책 창고에는 최대 ${MAX_MASTER_BOOKS}권까지 등록할 수 있습니다.`);
        return;
      }
      const cover = safeBookCover(sbeCoverCtrl.getCover());
      const newBook = {
        id: makeBookId(master),
        title: title.slice(0, 48),
        author: sbeAuthorInput ? sbeAuthorInput.value.trim().slice(0, 32) : '',
        tag: sbeTagInput ? sbeTagInput.value.trim().slice(0, 20) : '',
        color: selectedBookColor || '#8f3d32',
        comment: sbeCommentInput ? sbeCommentInput.value.trim().slice(0, 240) : '',
        link: sbeLinkInput ? sbeLinkInput.value.trim().slice(0, 300) : ''
      };
      if (cover) newBook.cover = cover;
      master.unshift(newBook);

      const cfg = draftSlots[selectedKey];
      if (!Array.isArray(cfg.bookIds)) cfg.bookIds = [];
      if (cfg.bookIds.length < MAX_BOOKS_PER_SHELF) {
        cfg.bookIds.push(newBook.id);
      }

      dirty = true;
      syncMasterBooksToSlots(draftSlots);
      desk.applySlots(draftSlots);
      renderSelectedProps();
      resetQuickAddForm(false);
      renderShelfPickerUI();
      setBookEditorStatus(`'${newBook.title}'을(를) 책 창고에 등록하고 이 책꽂이에 꽂았습니다.`);
      if (sbeTitleInput) sbeTitleInput.focus();
    });
  }

  /* ── 주인장 아지트 관리 허브 (꾸미기 · Works 관리 · 내 책 창고) ─────── */
  function setHubStatus(text, isError = false) {
    if (!hubStatusEl) return;
    hubStatusEl.textContent = text;
    hubStatusEl.classList.toggle('is-error', isError);
  }

  function syncHubFooter() {
    if (hubSaveBtn) hubSaveBtn.hidden = !hubDirty;
    if (hubDiscardBtn) hubDiscardBtn.hidden = !hubDirty;
  }

  /* ── 공용 Works(_works) ↔ 슬롯(showInWorks) 동기화 헬퍼 ──────────────── */
  function normWorkHref(h) {
    if (desk && desk.normHref) return desk.normHref(h);
    const raw = String(h || '').trim().toLowerCase();
    if (!raw) return '';
    return raw
      .replace(/^https?:\/\/lakp44\.github\.io(?=\/|$)/, '')
      .replace(/\/+$/, '');
  }

  function sanitizeWorkHref(raw) {
    if (desk && desk.sanitizeHref) return desk.sanitizeHref(raw);
    const s = String(raw || '').trim().slice(0, 300);
    if (!s || /[\x00-\x1f\x7f]/.test(s)) return '';
    if (/^https?:\/\//i.test(s)) return s;
    if (/^\/(?!\/)/.test(s)) return s;
    return '';
  }

  function makeUniqueWorkId(worksList, preferred) {
    const used = new Set((worksList || []).map(w => w && w.id).filter(Boolean));
    let id = preferred && !String(preferred).startsWith('slot-')
      ? String(preferred).trim().slice(0, 40)
      : `wk-${Date.now().toString(36)}`;
    while (!id || used.has(id)) {
      id = `wk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
    }
    return id;
  }

  function findWorkIndexForSlot(worksList, cfg, prevHref) {
    if (!Array.isArray(worksList) || !cfg) return -1;
    const cid = String(cfg.id || '').trim();
    if (cid && !cid.startsWith('slot-')) {
      const byId = worksList.findIndex(w => w && w.id === cid);
      if (byId >= 0) return byId;
    }
    const prevNorm = normWorkHref(prevHref);
    if (prevNorm) {
      const byPrev = worksList.findIndex(w => w && normWorkHref(w.href) === prevNorm);
      if (byPrev >= 0) return byPrev;
    }
    const curNorm = normWorkHref(cfg.href);
    if (curNorm) {
      const byHref = worksList.findIndex(w => w && normWorkHref(w.href) === curNorm);
      if (byHref >= 0) return byHref;
    }
    return -1;
  }

  function isManagedOnlyWorkSlot(slotsObj, cfg) {
    if (!cfg || cfg.showInWorks) return false;
    if (slotsObj && Array.isArray(slotsObj._works)) {
      return findWorkIndexForSlot(slotsObj._works, cfg) >= 0;
    }
    return Boolean(desk && desk.isStaticWorkSlot && desk.isStaticWorkSlot(cfg));
  }

  function syncSlotWorkToMaster(slotsObj, slotKey, prevHref) {
    if (!slotsObj || !slotKey) return;
    const cfg = slotsObj[slotKey];
    if (!cfg) return;
    const hasManaged = Array.isArray(slotsObj._works);
    const prevNorm = normWorkHref(prevHref);
    const curNorm = normWorkHref(cfg.href);

    if (!cfg.showInWorks) {
      const targetId = cfg.id && !String(cfg.id).startsWith('slot-') ? cfg.id : '';
      const targetNorm = prevNorm || curNorm;
      if (hasManaged) {
        const idx = findWorkIndexForSlot(slotsObj._works, cfg, prevHref);
        if (idx >= 0) slotsObj._works.splice(idx, 1);
      }
      for (const { key } of getAllSlotEntries(slotsObj)) {
        if (key === slotKey) continue;
        const other = slotsObj[key];
        if (!other || !other.showInWorks) continue;
        const sameId = Boolean(targetId && other.id === targetId);
        const sameHref = Boolean(targetNorm && normWorkHref(other.href) === targetNorm);
        if (sameId || sameHref) delete other.showInWorks;
      }
      return;
    }

    if (!hasManaged) return;

    const works = slotsObj._works;
    const idx = findWorkIndexForSlot(works, cfg, prevHref);
    const existing = idx >= 0 ? works[idx] : null;
    const name = String(cfg.name || '').trim().slice(0, 40);
    const validHref = sanitizeWorkHref(cfg.href);

    if (existing) {
      if (!existing.id || String(existing.id).startsWith('slot-')) {
        existing.id = makeUniqueWorkId(works, '');
      }
      const clashIdx = validHref
        ? works.findIndex((w, i) => i !== idx && w && normWorkHref(w.href) === normWorkHref(validHref))
        : -1;
      if (clashIdx < 0) {
        existing.name = name;
        existing.href = validHref;
        existing.category = String(cfg.category || '').trim().slice(0, 28) || existing.category || 'Project';
        existing.desc = (String(cfg.desc || '').trim() || String(cfg.note || '').trim()).slice(0, 160);
        existing.story = String(cfg.story || '').trim().slice(0, 140);
      }
      cfg.id = existing.id;
    } else if (name && validHref && works.length < MAX_WORKS) {
      const id = makeUniqueWorkId(works, cfg.id);
      works.push({
        id,
        name,
        href: validHref,
        category: String(cfg.category || '').trim().slice(0, 28) || 'Project',
        desc: (String(cfg.desc || '').trim() || String(cfg.note || '').trim()).slice(0, 160),
        story: String(cfg.story || '').trim().slice(0, 140),
        cta: ''
      });
      cfg.id = id;
    }
  }

  function syncAllSlotWorksToMaster(slotsObj) {
    if (!slotsObj || !Array.isArray(slotsObj._works)) return;
    slotsObj._works = slotsObj._works.filter(w =>
      w && String(w.name || '').trim() && sanitizeWorkHref(w.href)
    );
    const seen = new Set(slotsObj._works.map(w => normWorkHref(w.href)).filter(Boolean));
    for (const { key } of getAllSlotEntries(slotsObj)) {
      const s = slotsObj[key];
      if (!s || !s.showInWorks) continue;
      const name = String(s.name || '').trim().slice(0, 40);
      const href = sanitizeWorkHref(s.href);
      const nh = normWorkHref(href);
      if (!name || !href || !nh || seen.has(nh)) continue;
      if (slotsObj._works.length >= MAX_WORKS) break;
      const id = makeUniqueWorkId(slotsObj._works, s.id);
      slotsObj._works.push({
        id,
        name,
        href,
        category: String(s.category || '').trim().slice(0, 28) || 'Project',
        desc: (String(s.desc || '').trim() || String(s.note || '').trim()).slice(0, 160),
        story: String(s.story || '').trim().slice(0, 140),
        cta: ''
      });
      s.id = id;
      seen.add(nh);
    }
  }

  function getEffectiveWorksList(slotsObj) {
    if (!slotsObj) return [];
    const base = Array.isArray(slotsObj._works)
      ? slotsObj._works
          .filter(w => w && String(w.name || '').trim() && sanitizeWorkHref(w.href))
          .map(w => ({ ...w }))
      : (desk.getDefaultWorks ? desk.getDefaultWorks() : []);
    const seen = new Set(base.map(w => normWorkHref(w.href)).filter(Boolean));
    for (const { key } of getAllSlotEntries(slotsObj)) {
      const s = slotsObj[key];
      if (!s || !s.showInWorks) continue;
      const name = String(s.name || '').trim().slice(0, 40);
      const href = sanitizeWorkHref(s.href);
      const nh = normWorkHref(href);
      if (!name || !href || !nh || seen.has(nh)) continue;
      if (base.length >= MAX_WORKS) break;
      seen.add(nh);
      base.push({
        id: makeUniqueWorkId(base, s.id),
        name,
        href,
        category: String(s.category || '').trim().slice(0, 28) || 'Project',
        desc: (String(s.desc || '').trim() || String(s.note || '').trim()).slice(0, 160),
        story: String(s.story || '').trim().slice(0, 140),
        cta: ''
      });
    }
    return base;
  }

  function ensureHubWorksList() {
    if (!hubDraftSlots) return [];
    if (!Array.isArray(hubDraftSlots._works)) {
      hubDraftSlots._works = getEffectiveWorksList(hubDraftSlots);
    } else {
      syncAllSlotWorksToMaster(hubDraftSlots);
    }
    return hubDraftSlots._works;
  }

  function renderHubDecorPane() {
    if (!hubDecorStatsEl || !hubDraftSlots) return;
    let pcCount = 0;
    let mobCount = 0;
    for (const { key } of getAllSlotEntries(hubDraftSlots)) {
      const s = hubDraftSlots[key];
      if (!s) continue;
      if (desk.isMobileSlotKey && desk.isMobileSlotKey(key)) mobCount++;
      else pcCount++;
    }
    const pcPages = desk.getPageCount(hubDraftSlots, 'pc');
    const mobPages = desk.getPageCount(hubDraftSlots, 'mobile');
    const worksCnt = getEffectiveWorksList(hubDraftSlots).length;
    const booksCnt = ensureMasterBooks(hubDraftSlots).length;

    hubDecorStatsEl.innerHTML = '';
    for (const txt of [
      `PC ${pcCount}개 (${pcPages}P)`,
      `모바일 ${mobCount}개 (${mobPages}P)`,
      `Works ${worksCnt}개`,
      `내 책 창고 ${booksCnt}권`
    ]) {
      const pill = document.createElement('span');
      pill.className = 'shub-stat-pill';
      pill.textContent = txt;
      hubDecorStatsEl.append(pill);
    }
  }

  function renderHubWorkCatChips() {
    if (!hubWorkCatChips || !desk.getWorkCategories) return;
    hubWorkCatChips.innerHTML = '';
    const cats = desk.getWorkCategories(hubDraftSlots);
    if (!cats.length) return;
    const lbl = document.createElement('span');
    lbl.className = 'sd-cat-label';
    lbl.textContent = '기존 카테고리:';
    hubWorkCatChips.append(lbl);
    const cur = String((hubWorkCategory && hubWorkCategory.value) || '').trim().toLowerCase();
    for (const cat of cats) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sd-cat-chip' + (cur && cur === cat.toLowerCase() ? ' is-active' : '');
      btn.textContent = cat;
      btn.addEventListener('click', () => {
        if (hubWorkCategory) hubWorkCategory.value = cat;
        renderHubWorkCatChips();
      });
      hubWorkCatChips.append(btn);
    }
  }

  function resetHubWorkForm() {
    editingWorkIdx = -1;
    if (hubWorkName) hubWorkName.value = '';
    if (hubWorkHref) hubWorkHref.value = '';
    if (hubWorkCategory) hubWorkCategory.value = '';
    if (hubWorkCta) hubWorkCta.value = '';
    if (hubWorkStory) hubWorkStory.value = '';
    if (hubWorkDesc) hubWorkDesc.value = '';
    if (hubWorkCancelBtn) hubWorkCancelBtn.hidden = true;
    if (hubWorkSubmitBtn) hubWorkSubmitBtn.textContent = '+ Works 추가';
    renderHubWorkCatChips();
  }

  function renderHubWorksPane() {
    const works = ensureHubWorksList();
    if (hubWorksCountEl) hubWorksCountEl.textContent = String(works.length);
    renderHubWorkCatChips();
    if (!hubWorkList) return;
    hubWorkList.innerHTML = '';
    if (!works.length) {
      const empty = document.createElement('div');
      empty.className = 'sd-tray-empty';
      empty.textContent = '등록된 Works 프로젝트가 없습니다. 위에서 새 프로젝트를 추가해 보세요!';
      hubWorkList.append(empty);
      return;
    }

    works.forEach((w, idx) => {
      const row = document.createElement('div');
      row.className = 'sbe-row' + (editingWorkIdx === idx ? ' is-editing' : '');

      const info = document.createElement('div');
      info.className = 'sbe-row-info';
      const t = document.createElement('strong');
      t.className = 'sbe-row-title';
      t.textContent = `${String(idx + 1).padStart(2, '0')}. ${w.name}`;
      if (w.category) {
        const tp = document.createElement('span');
        tp.className = 'sbp-tag-pill';
        tp.textContent = w.category;
        t.append(tp);
      }
      const sub = document.createElement('span');
      sub.className = 'sbe-row-sub';
      sub.textContent = [w.href, w.desc].filter(Boolean).join(' · ');
      info.append(t, sub);
      if (w.story) {
        const st = document.createElement('span');
        st.className = 'sbe-row-story';
        st.textContent = `✦ ${w.story}`;
        info.append(st);
      }

      const acts = document.createElement('div');
      acts.className = 'sbe-row-actions';

      const upBtn = document.createElement('button');
      upBtn.type = 'button';
      upBtn.className = 'sbe-mini-btn';
      upBtn.textContent = '↑';
      upBtn.disabled = idx === 0;
      upBtn.addEventListener('click', () => {
        [works[idx - 1], works[idx]] = [works[idx], works[idx - 1]];
        hubDirty = true;
        desk.applySlots(hubDraftSlots);
        syncHubFooter();
        renderHubWorksPane();
        setHubStatus('Works 순서를 변경했습니다 · 저장을 눌러 확정하세요');
      });

      const dnBtn = document.createElement('button');
      dnBtn.type = 'button';
      dnBtn.className = 'sbe-mini-btn';
      dnBtn.textContent = '↓';
      dnBtn.disabled = idx === works.length - 1;
      dnBtn.addEventListener('click', () => {
        [works[idx + 1], works[idx]] = [works[idx], works[idx + 1]];
        hubDirty = true;
        desk.applySlots(hubDraftSlots);
        syncHubFooter();
        renderHubWorksPane();
        setHubStatus('Works 순서를 변경했습니다 · 저장을 눌러 확정하세요');
      });

      const edBtn = document.createElement('button');
      edBtn.type = 'button';
      edBtn.className = 'sbe-mini-btn';
      edBtn.textContent = '수정';
      edBtn.addEventListener('click', () => {
        editingWorkIdx = idx;
        if (hubWorkName) hubWorkName.value = w.name || '';
        if (hubWorkHref) hubWorkHref.value = w.href || '';
        if (hubWorkCategory) hubWorkCategory.value = w.category || '';
        if (hubWorkCta) hubWorkCta.value = w.cta || '';
        if (hubWorkStory) hubWorkStory.value = w.story || '';
        if (hubWorkDesc) hubWorkDesc.value = w.desc || '';
        if (hubWorkCancelBtn) hubWorkCancelBtn.hidden = false;
        if (hubWorkSubmitBtn) hubWorkSubmitBtn.textContent = '수정 반영';
        renderHubWorksPane();
        if (hubWorkName) hubWorkName.focus();
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'sbe-mini-btn is-del';
      delBtn.textContent = '삭제';
      delBtn.addEventListener('click', () => {
        if (!confirm(`'${w.name}'을(를) Works 목록에서 삭제할까요?`)) return;
        works.splice(idx, 1);
        const remId = w.id ? String(w.id) : '';
        const remNorm = normWorkHref(w.href);
        for (const { key } of getAllSlotEntries(hubDraftSlots)) {
          const s = hubDraftSlots[key];
          if (!s || !s.showInWorks) continue;
          const sameId = Boolean(remId && s.id === remId);
          const sameHref = Boolean(remNorm && normWorkHref(s.href) === remNorm);
          if (sameId || sameHref) delete s.showInWorks;
        }
        if (editingWorkIdx === idx) resetHubWorkForm();
        else if (editingWorkIdx > idx) editingWorkIdx--;
        hubDirty = true;
        desk.applySlots(hubDraftSlots);
        syncHubFooter();
        renderHubWorksPane();
        renderHubDecorPane();
        setHubStatus(`'${w.name}'을(를) Works에서 삭제했습니다 · 저장을 눌러 확정하세요`);
      });

      acts.append(upBtn, dnBtn, edBtn, delBtn);
      row.append(info, acts);
      hubWorkList.append(row);
    });
  }

  function renderHubBookSwatches() {
    renderColorSwatchesInto(hubBookColors, hubBookCustomColor, hubBookColor, hex => {
      hubBookColor = hex;
      renderHubBookSwatches();
    });
  }

  const hubCoverCtrl = createCoverController({
    previewEl: document.getElementById('shubCoverPreview'),
    urlInput: document.getElementById('shubBookCover'),
    searchBtn: document.getElementById('shubSearchCoverBtn'),
    uploadBtn: document.getElementById('shubUploadCoverBtn'),
    clearBtn: document.getElementById('shubClearCoverBtn'),
    fileInput: document.getElementById('shubCoverFile'),
    hintEl: document.getElementById('shubCoverHint'),
    resultsEl: document.getElementById('shubCoverResults'),
    titleInput: hubBookTitle,
    authorInput: hubBookAuthor,
    onColorExtracted: hex => {
      hubBookColor = hex;
      renderHubBookSwatches();
    }
  });

  function resetHubBookForm() {
    editingMasterBookId = null;
    if (hubBookTitle) hubBookTitle.value = '';
    if (hubBookAuthor) hubBookAuthor.value = '';
    if (hubBookTag) hubBookTag.value = '';
    if (hubBookComment) hubBookComment.value = '';
    if (hubBookLink) hubBookLink.value = '';
    hubCoverCtrl.reset();
    if (hubBookCancelBtn) hubBookCancelBtn.hidden = true;
    if (hubBookSubmitBtn) hubBookSubmitBtn.textContent = '+ 창고에 추가';
    const master = ensureMasterBooks(hubDraftSlots);
    hubBookColor = BOOK_COLORS[master.length % BOOK_COLORS.length];
    renderHubBookSwatches();
  }

  function findShelvesContainingBook(slotsObj, bookId) {
    const names = [];
    const seen = new Set();
    if (!slotsObj) return names;
    for (const { key, label } of getAllSlotEntries(slotsObj)) {
      const s = slotsObj[key];
      if (!s || !Array.isArray(s.bookIds)) continue;
      if (s.bookIds.includes(bookId)) {
        const display = s.name || label;
        if (!seen.has(display)) {
          seen.add(display);
          names.push(display);
        }
      }
    }
    return names;
  }

  function renderHubBooksPane() {
    const master = ensureMasterBooks(hubDraftSlots);
    if (hubBooksCountEl) hubBooksCountEl.textContent = String(master.length);

    const tags = getAllMasterTags(hubDraftSlots);
    if (hubBookFilterTag !== '전체' && !tags.includes(hubBookFilterTag)) hubBookFilterTag = '전체';
    if (hubBookTags) {
      hubBookTags.innerHTML = '';
      if (tags.length) {
        for (const tag of ['전체', ...tags]) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'sbp-tag-chip' + (hubBookFilterTag === tag ? ' is-active' : '');
          btn.textContent = tag === '전체' ? `전체 (${master.length})` : `#${tag}`;
          btn.addEventListener('click', () => {
            hubBookFilterTag = tag;
            renderHubBooksPane();
          });
          hubBookTags.append(btn);
        }
      }
    }

    if (!hubBookList) return;
    hubBookList.innerHTML = '';
    const q = hubBookQuery.trim().toLowerCase();
    const filtered = master.filter(b => {
      if (hubBookFilterTag !== '전체' && String(b.tag || '').trim() !== hubBookFilterTag) return false;
      if (!q) return true;
      const hay = `${b.title} ${b.author || ''} ${b.tag || ''} ${b.comment || ''}`.toLowerCase();
      return hay.includes(q);
    });

    if (!master.length) {
      const empty = document.createElement('div');
      empty.className = 'sd-tray-empty';
      empty.textContent = '아직 창고에 등록된 책이 없습니다. 위에서 좋아하는 책들을 자유롭게 추가해 두세요!';
      hubBookList.append(empty);
      return;
    }
    if (!filtered.length) {
      const empty = document.createElement('div');
      empty.className = 'sd-tray-empty';
      empty.textContent = '검색 조건과 일치하는 책이 없습니다.';
      hubBookList.append(empty);
      return;
    }

    for (const b of filtered) {
      const row = document.createElement('div');
      row.className = 'sbe-row' + (editingMasterBookId === b.id ? ' is-editing' : '');

      const sw = createBookThumbNode(b);

      const info = document.createElement('div');
      info.className = 'sbe-row-info';
      const t = document.createElement('strong');
      t.className = 'sbe-row-title';
      t.textContent = b.title;
      if (b.tag) {
        const tp = document.createElement('span');
        tp.className = 'sbp-tag-pill';
        tp.textContent = `#${b.tag}`;
        t.append(tp);
      }
      const placed = findShelvesContainingBook(hubDraftSlots, b.id);
      if (placed.length) {
        const pp = document.createElement('span');
        pp.className = 'sbp-tag-pill';
        pp.textContent = `꽂힘: ${placed.join(', ')}`;
        t.append(pp);
      }
      const sub = document.createElement('span');
      sub.className = 'sbe-row-sub';
      sub.textContent = [b.author, b.comment].filter(Boolean).join(' · ') || '한줄평 없음';
      info.append(t, sub);

      const acts = document.createElement('div');
      acts.className = 'sbe-row-actions';

      const edBtn = document.createElement('button');
      edBtn.type = 'button';
      edBtn.className = 'sbe-mini-btn';
      edBtn.textContent = '수정';
      edBtn.addEventListener('click', () => {
        editingMasterBookId = b.id;
        if (hubBookTitle) hubBookTitle.value = b.title || '';
        if (hubBookAuthor) hubBookAuthor.value = b.author || '';
        if (hubBookTag) hubBookTag.value = b.tag || '';
        if (hubBookComment) hubBookComment.value = b.comment || '';
        if (hubBookLink) hubBookLink.value = b.link || '';
        hubBookColor = b.color || BOOK_COLORS[0];
        renderHubBookSwatches();
        hubCoverCtrl.setCover(b.cover || '');
        if (hubBookCancelBtn) hubBookCancelBtn.hidden = false;
        if (hubBookSubmitBtn) hubBookSubmitBtn.textContent = '수정 반영';
        renderHubBooksPane();
        if (hubBookTitle) hubBookTitle.focus();
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'sbe-mini-btn is-del';
      delBtn.textContent = '삭제';
      delBtn.addEventListener('click', () => {
        const msg = placed.length
          ? `'${b.title}'을(를) 책 창고에서 삭제할까요? (꽂혀 있는 책꽂이에서도 함께 빠집니다)`
          : `'${b.title}'을(를) 책 창고에서 삭제할까요?`;
        if (!confirm(msg)) return;
        const idx = master.findIndex(x => x.id === b.id);
        if (idx >= 0) master.splice(idx, 1);
        if (editingMasterBookId === b.id) resetHubBookForm();
        hubDirty = true;
        syncMasterBooksToSlots(hubDraftSlots);
        desk.applySlots(hubDraftSlots);
        syncHubFooter();
        renderHubBooksPane();
        renderHubDecorPane();
        setHubStatus(`'${b.title}'을(를) 책 창고에서 삭제했습니다 · 저장을 눌러 확정하세요`);
      });

      acts.append(edBtn, delBtn);
      row.append(sw, info, acts);
      hubBookList.append(row);
    }
  }

  function syncHubTabUI() {
    const tabs = [
      { key: 'decor', btn: hubTabDecor, pane: hubPaneDecor },
      { key: 'works', btn: hubTabWorks, pane: hubPaneWorks },
      { key: 'books', btn: hubTabBooks, pane: hubPaneBooks }
    ];
    for (const t of tabs) {
      const active = hubTab === t.key;
      if (t.btn) {
        t.btn.classList.toggle('is-active', active);
        t.btn.setAttribute('aria-selected', String(active));
      }
      if (t.pane) t.pane.hidden = !active;
    }
    if (hubTab === 'decor') renderHubDecorPane();
    else if (hubTab === 'works') renderHubWorksPane();
    else if (hubTab === 'books') renderHubBooksPane();
  }

  function openStudioHub(initialTab = 'decor') {
    if (!hubModal) {
      enterDecoratingMode();
      return;
    }
    hubOpen = true;
    hubTab = initialTab;
    hubOriginalSlots = desk.getSlots();
    hubDraftSlots = JSON.parse(JSON.stringify(hubOriginalSlots));
    hubDirty = false;
    hubBookQuery = '';
    hubBookFilterTag = '전체';
    if (hubBookSearch) hubBookSearch.value = '';
    resetHubWorkForm();
    resetHubBookForm();

    const worksCnt = getEffectiveWorksList(hubDraftSlots).length;
    if (hubWorksCountEl) hubWorksCountEl.textContent = String(worksCnt);
    if (hubBooksCountEl) hubBooksCountEl.textContent = String(ensureMasterBooks(hubDraftSlots).length);

    syncHubTabUI();
    syncHubFooter();
    setHubStatus('꾸미기 · Works · 내 책 창고를 한곳에서 관리할 수 있어요');

    hubModal.hidden = false;
    hubModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('gb-open');
    requestAnimationFrame(() => hubModal.classList.add('is-open'));
  }

  function closeStudioHub(skipRevert = false) {
    if (!hubModal || !hubOpen) return;
    if (!skipRevert && hubDirty) {
      if (!confirm('저장하지 않은 변경 내용을 취소하고 닫을까요?')) return;
      if (hubOriginalSlots) desk.applySlots(hubOriginalSlots);
    }
    hubOpen = false;
    hubDirty = false;
    hubModal.classList.remove('is-open');
    hubModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('gb-open');
    setTimeout(() => {
      if (!hubModal.classList.contains('is-open')) hubModal.hidden = true;
    }, 240);
  }

  async function saveStudioHub() {
    if (!hubDraftSlots) return;
    if (hubSaveBtn) {
      hubSaveBtn.disabled = true;
      hubSaveBtn.textContent = '저장 중...';
    }
    setHubStatus('변경 내용을 저장하는 중...');
    try {
      syncMasterBooksToSlots(hubDraftSlots);
      if (Array.isArray(hubDraftSlots._works)) syncAllSlotWorksToMaster(hubDraftSlots);
      await auth.sbFetch('rpc/studio_save_shelf', {
        method: 'POST',
        body: JSON.stringify({ p_slots: buildCompactSavePayload(hubDraftSlots) })
      }, true);
      hubOriginalSlots = JSON.parse(JSON.stringify(hubDraftSlots));
      hubDirty = false;
      if (desk.cacheSlots) desk.cacheSlots(hubOriginalSlots);
      desk.applySlots(hubOriginalSlots);
      syncHubFooter();
      setHubStatus('저장 완료! 모든 방문객에게 바로 반영됩니다.');
    } catch (err) {
      setHubStatus(`저장 실패: ${formatSaveError(err)}`, true);
    } finally {
      if (hubSaveBtn) {
        hubSaveBtn.disabled = false;
        hubSaveBtn.textContent = '저장';
      }
    }
  }

  if (hubTabDecor) hubTabDecor.addEventListener('click', () => { hubTab = 'decor'; syncHubTabUI(); });
  if (hubTabWorks) hubTabWorks.addEventListener('click', () => { hubTab = 'works'; syncHubTabUI(); });
  if (hubTabBooks) hubTabBooks.addEventListener('click', () => { hubTab = 'books'; syncHubTabUI(); });
  if (hubCloseBtn) hubCloseBtn.addEventListener('click', () => closeStudioHub(false));
  if (hubModal) {
    hubModal.addEventListener('click', e => {
      if (e.target === hubModal) closeStudioHub(false);
    });
  }
  if (hubLogoutBtn) {
    hubLogoutBtn.addEventListener('click', () => {
      if (hubDirty && !confirm('저장하지 않은 변경 내용을 취소하고 로그아웃할까요?')) return;
      if (hubDirty && hubOriginalSlots) desk.applySlots(hubOriginalSlots);
      closeStudioHub(true);
      (window.studioAccount || auth).logout();
    });
  }
  function launchDecorFromHub(targetView) {
    if (hubDirty && !confirm('아직 저장하지 않은 Works/책 창고 변경이 있습니다. 취소하고 꾸미기 모드로 이동할까요?')) return;
    if (hubDirty && hubOriginalSlots) desk.applySlots(hubOriginalSlots);
    closeStudioHub(true);
    enterDecoratingMode(targetView);
  }
  if (hubEnterDecorBtn) {
    hubEnterDecorBtn.addEventListener('click', () => launchDecorFromHub('pc'));
  }
  if (hubEnterDecorMobBtn) {
    hubEnterDecorMobBtn.addEventListener('click', () => launchDecorFromHub('mobile'));
  }
  if (hubSaveBtn) hubSaveBtn.addEventListener('click', saveStudioHub);
  if (hubDiscardBtn) {
    hubDiscardBtn.addEventListener('click', () => {
      if (!confirm('저장하지 않은 변경 내용을 모두 되돌릴까요?')) return;
      hubDraftSlots = JSON.parse(JSON.stringify(hubOriginalSlots));
      hubDirty = false;
      desk.applySlots(hubDraftSlots);
      resetHubWorkForm();
      resetHubBookForm();
      syncHubTabUI();
      syncHubFooter();
      setHubStatus('변경 내용을 되돌렸습니다.');
    });
  }

  if (hubWorkCategory) {
    hubWorkCategory.addEventListener('input', renderHubWorkCatChips);
  }
  if (hubWorkCancelBtn) hubWorkCancelBtn.addEventListener('click', () => { resetHubWorkForm(); renderHubWorksPane(); });
  if (hubWorkForm) {
    hubWorkForm.addEventListener('submit', e => {
      e.preventDefault();
      const name = hubWorkName ? hubWorkName.value.trim() : '';
      const rawHref = hubWorkHref ? hubWorkHref.value.trim() : '';
      const href = sanitizeWorkHref(rawHref);
      if (!name) { if (hubWorkName) hubWorkName.focus(); return; }
      if (!href) {
        setHubStatus('링크 URL은 /경로 또는 https://... 형식으로 입력해 주세요.', true);
        if (hubWorkHref) hubWorkHref.focus();
        return;
      }
      const works = ensureHubWorksList();
      if (editingWorkIdx < 0 && works.length >= MAX_WORKS) {
        alert(`Works는 최대 ${MAX_WORKS}개까지 등록할 수 있습니다.`);
        return;
      }
      const prevWork = (editingWorkIdx >= 0 && editingWorkIdx < works.length) ? works[editingWorkIdx] : null;
      const entry = {
        id: (prevWork && prevWork.id) || makeUniqueWorkId(works, ''),
        name: name.slice(0, 40),
        href,
        category: (hubWorkCategory ? hubWorkCategory.value.trim().slice(0, 28) : '') || 'Project',
        desc: hubWorkDesc ? hubWorkDesc.value.trim().slice(0, 160) : '',
        story: hubWorkStory ? hubWorkStory.value.trim().slice(0, 140) : '',
        cta: hubWorkCta ? hubWorkCta.value.trim().slice(0, 28) : ''
      };
      if (editingWorkIdx >= 0 && editingWorkIdx < works.length) {
        works[editingWorkIdx] = entry;
        if (prevWork) {
          const prevId = prevWork.id ? String(prevWork.id) : '';
          const prevNorm = normWorkHref(prevWork.href);
          for (const { key } of getAllSlotEntries(hubDraftSlots)) {
            const s = hubDraftSlots[key];
            if (!s || !s.showInWorks) continue;
            const sameId = Boolean(prevId && s.id === prevId);
            const sameHref = Boolean(prevNorm && normWorkHref(s.href) === prevNorm);
            if (!sameId && !sameHref) continue;
            s.id = entry.id;
            s.href = entry.href;
            s.category = entry.category;
            s.desc = entry.desc.slice(0, 140);
            s.story = entry.story.slice(0, 140);
            if (!s.name || s.name === prevWork.name || s.name === String(prevWork.name || '').slice(0, 28)) {
              s.name = entry.name.slice(0, 28);
            }
          }
        }
      } else {
        works.push(entry);
      }
      hubDirty = true;
      desk.applySlots(hubDraftSlots);
      resetHubWorkForm();
      syncHubFooter();
      renderHubWorksPane();
      renderHubDecorPane();
      setHubStatus(`'${entry.name}' 반영됨 · 오른쪽 아래 '저장'을 눌러 확정하세요`);
    });
  }

  if (hubBookCustomColor) {
    hubBookCustomColor.addEventListener('input', () => {
      hubBookColor = hubBookCustomColor.value;
      renderHubBookSwatches();
    });
  }
  if (hubBookSearch) {
    hubBookSearch.addEventListener('input', () => {
      hubBookQuery = hubBookSearch.value;
      renderHubBooksPane();
    });
  }
  if (hubBookCancelBtn) hubBookCancelBtn.addEventListener('click', () => { resetHubBookForm(); renderHubBooksPane(); });
  if (hubBookForm) {
    hubBookForm.addEventListener('submit', e => {
      e.preventDefault();
      const title = hubBookTitle ? hubBookTitle.value.trim() : '';
      if (!title) { if (hubBookTitle) hubBookTitle.focus(); return; }
      const master = ensureMasterBooks(hubDraftSlots);
      if (!editingMasterBookId && master.length >= MAX_MASTER_BOOKS) {
        alert(`내 책 창고에는 최대 ${MAX_MASTER_BOOKS}권까지 등록할 수 있습니다.`);
        return;
      }
      const cover = safeBookCover(hubCoverCtrl.getCover());
      const data = {
        title: title.slice(0, 48),
        author: hubBookAuthor ? hubBookAuthor.value.trim().slice(0, 32) : '',
        tag: hubBookTag ? hubBookTag.value.trim().slice(0, 20) : '',
        color: hubBookColor || '#8f3d32',
        comment: hubBookComment ? hubBookComment.value.trim().slice(0, 240) : '',
        link: hubBookLink ? hubBookLink.value.trim().slice(0, 300) : ''
      };
      if (cover) data.cover = cover;
      if (editingMasterBookId) {
        const target = master.find(b => b.id === editingMasterBookId);
        if (target) {
          Object.assign(target, data);
          if (!cover) delete target.cover;
        }
      } else {
        master.unshift({ id: makeBookId(master), ...data });
      }
      hubDirty = true;
      syncMasterBooksToSlots(hubDraftSlots);
      desk.applySlots(hubDraftSlots);
      resetHubBookForm();
      syncHubFooter();
      renderHubBooksPane();
      renderHubDecorPane();
      setHubStatus(`'${data.title}' 창고 반영됨 · 오른쪽 아래 '저장'을 눌러 확정하세요`);
      if (hubBookTitle) hubBookTitle.focus();
    });
  }

  if (settingsBtn) settingsBtn.addEventListener('click', openStudioSettings);

  addEventListener('keydown', e => {
    if (isDecorating && (e.ctrlKey || e.metaKey) && !e.altKey) {
      const activeTag = (document.activeElement && document.activeElement.tagName) || '';
      const inInput = activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT';
      if (!inInput) {
        const keyLow = String(e.key || '').toLowerCase();
        if (e.code === 'KeyZ' || keyLow === 'z') {
          e.preventDefault();
          if (e.shiftKey) redoDecor();
          else undoDecor();
          return;
        }
        if (e.code === 'KeyY' || keyLow === 'y') {
          e.preventDefault();
          redoDecor();
          return;
        }
      }
    }
    if (e.key === 'Escape') {
      if (postitModal && !postitModal.hidden) {
        closeOwnerPostit();
      } else if (bookEditorModal && !bookEditorModal.hidden) {
        closeBookEditor();
      } else if (hubOpen) {
        closeStudioHub(false);
      } else if (booksModal && !booksModal.hidden) {
        closeStudioBookshelf();
      } else if (isDecorating) {
        if (!dirty || confirm('저장하지 않은 변경을 취소하고 나갈까요?')) exitDecoratingMode(true);
      } else if (noteModal && !noteModal.hidden) {
        closeStudioNote();
      }
    }
  });

  if (hubEditPostitBtn) {
    hubEditPostitBtn.addEventListener('click', () => {
      if (hubDirty && !confirm('저장하지 않은 아지트 설정 변경 사항을 버리고 포스트잇 수정으로 이동할까요?')) return;
      closeStudioHub(true);
      setTimeout(() => openOwnerPostit(null, true), 260);
    });
  }

  auth.onChange(({ isOwner }) => {
    if (settingsBtn) settingsBtn.classList.toggle('is-owner', isOwner);
    if (sbEditBtn) sbEditBtn.hidden = !isOwner;
    if (postitEditBtn) postitEditBtn.hidden = !isOwner;
    if (!isOwner && isDecorating) exitDecoratingMode(true);
    if (!isOwner && hubOpen) closeStudioHub(true);
    if (!isOwner && isDirectBookEdit) closeBookEditor(true);
    if (!isOwner && postitEditing) setPostitEditMode(false);
    if (!isOwner && typeof closeInlineBookEdit === 'function') closeInlineBookEdit();
  });
})();
