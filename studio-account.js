// 설정 창: 구글 로그인, 내 기록(방명록 글과 받은 답글, 나눔함 책), 주인장 메뉴.
// 로그인은 book-exchange/store.js 하나를 나눔함·방명록과 함께 쓴다. 그 파일을 못 불러오면 설정 버튼은 예전처럼 주인장 로그인 창을 연다.
(() => {
  'use strict';

  const auth = window.studioAuth;
  const store = window.exchangeStore;
  const btn = document.getElementById('studioSettingsBtn');
  if (!auth || !store || !btn) return;

  const MINE_KEY = 'rakrak_my_notes';     // { ids: 내 글 번호, seen: 답글을 마지막으로 본 때 }
  const NICK_KEY = 'rakrak_gb_nick';      // 방명록에 마지막으로 쓴 별명
  const LINKED_KEY = 'rakrak_owner_google'; // 이 기기의 구글 계정이 주인장으로 연결됨
  const get = key => { try { return JSON.parse(localStorage.getItem(key)); } catch (_) { return null; } };
  const put = (key, value) => {
    try {
      if (value == null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {}
  };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const day = iso => {
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? '' : `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
  };

  const GOOGLE = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
  const PERSON = '<svg class="ctrl-person" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.8-4 3.7-6 7.5-6s6.7 2 7.5 6"/></svg>';
  const PRIVACY = '<details class="exm-privacy"><summary>개인정보 안내</summary>구글에서 이메일 주소, 이름, 프로필 사진을 받아요. 같은 사람인지 확인하는 데만 쓰고 다른 사람에게는 보이지 않아요. 방명록 글에는 어느 계정이 썼는지 적지 않고, 본인인지 맞춰 볼 때만 쓰는 암호값을 남겨요. 로그인 기록까지 지우고 싶으면 인스타그램 @parallax.note 로 알려 주세요. 기록은 Supabase 서버에 보관해요.</details>';

  /* ── 내 글과 새 답글 ───────────────────────────────────────────────── */
  let mine = null;    // 서버에서 받은 내 글. 아직 안 받았으면 null
  let books = null;   // 나눔함의 내 책
  const heard = [];   // 로그인이나 내 글이 바뀌면 알려 줄 곳(방명록)
  let publicNotes = []; // 방명록 화면이 불러온 전체 글. 새 답글이 있는지 서버에 따로 묻지 않고 여기서 본다

  const kept = () => { const k = get(MINE_KEY) || {}; return { ids: Array.isArray(k.ids) ? k.ids : [], seen: Number(k.seen) || Date.now() }; };
  const isMine = id => store.signedIn() && kept().ids.includes(id);
  const isNew = (note, seen) => Boolean(note.owner_reply) && Date.parse(note.replied_at) > seen;

  async function loadNotes() {
    const list = await store.run('guestbook_my_notes', {});
    mine = Array.isArray(list) ? list : [];
    put(MINE_KEY, { ids: mine.map(n => n.id), seen: kept().seen });
    paintButton();
    heard.forEach(fn => fn());
    return mine;
  }

  /* ── 설정 버튼: 로그인하면 사람 모양으로 바뀌고 테두리가 빛난다 ──────── */
  const gear = btn.querySelector('svg').outerHTML;
  function paintButton() {
    const on = store.signedIn(), owner = auth.isOwner(), { ids, seen } = kept();
    const fresh = on ? publicNotes.filter(n => ids.includes(n.id) && isNew(n, seen)).length : 0;
    const label = owner ? '주인장' : '내 기록';
    btn.classList.toggle('is-signed', on || owner);
    btn.innerHTML = on || owner
      ? `${PERSON}<span class="ctrl-text">${label}</span>${fresh ? `<span class="notify-badge">${fresh}</span>` : ''}`
      : gear;
    btn.setAttribute('aria-label', on || owner ? `${label} (로그인되어 있음)${fresh ? `, 새 답글 ${fresh}개` : ''}` : '설정');
    btn.title = on || owner ? `${label} · 로그인되어 있어요` : '설정';
  }

  // 로그인하고 돌아온 뒤 한 번, 버튼 아래에 말풍선을 띄운다. 창이 열려 있으면 닫힌 뒤에 띄운다
  let bubble = null;
  function hello() {
    if (document.body.classList.contains('gb-open')) {
      const watch = new MutationObserver(() => {
        if (document.body.classList.contains('gb-open')) return;
        watch.disconnect();
        setTimeout(hello, 320);
      });
      watch.observe(document.body, { attributes: true, attributeFilter: ['class'] });
      return;
    }
    if (bubble || !store.signedIn()) return;
    bubble = document.createElement('button');
    bubble.type = 'button';
    bubble.className = 'acc-hello';
    bubble.innerHTML = '<b>로그인했어요</b>내가 남긴 글과 책은 여기에 모여요.';
    bubble.addEventListener('click', () => { gone(); open(); });
    document.body.append(bubble);
    const r = btn.getBoundingClientRect();
    bubble.style.top = `${r.bottom + 10}px`;
    bubble.style.right = `${Math.max(12, document.documentElement.clientWidth - r.right)}px`;
    requestAnimationFrame(() => bubble && bubble.classList.add('is-open'));
    setTimeout(gone, 6000);
  }
  function gone() {
    if (!bubble) return;
    const b = bubble;
    bubble = null;
    b.classList.remove('is-open');
    setTimeout(() => b.remove(), 260);
  }

  /* ── 창 ────────────────────────────────────────────────────────────── */
  const modal = document.createElement('div');
  modal.className = 'gb-backdrop exm acc';
  modal.id = 'accountModal';
  modal.hidden = true;
  modal.innerHTML = `<div class="gb-sheet exm-sheet" role="dialog" aria-modal="true" aria-labelledby="accTitle">
    <div class="gb-handle" aria-hidden="true"><span></span></div>
    <header class="gb-header"><div class="gb-heading"><span class="gb-eyebrow">MY PAGE</span><h2 class="gb-title" id="accTitle" tabindex="-1">설정</h2></div>
      <button type="button" class="gb-icon-btn" data-a="close" aria-label="설정 닫기"><svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15"/></svg></button></header>
    <div class="exm-scroll"><div class="exm-body"></div></div></div>`;
  document.body.append(modal);
  const body = modal.querySelector('.exm-body'), title = modal.querySelector('.gb-title');
  let lastFocus = null, message = '', welcome = false, more = false, seenBefore = 0;

  const err = () => (message ? `<p class="exm-err" role="alert">${esc(message)}</p>` : '');
  const googleButton = `<button type="button" class="exm-google" data-a="google">${GOOGLE}Google로 계속하기</button>`;

  function ownerPart() {
    if (!auth.isOwner()) return '';
    const link = !store.signedIn() ? '<p>구글로 로그인해 연결해 두면 다음부터 비밀번호 없이 들어올 수 있어요.</p>'
      : get(LINKED_KEY) ? '' : '<div class="exm-note acc-link"><p><b>이 구글 계정을 주인장으로 연결할까요?</b> 다음부터 비밀번호와 인증 숫자 없이 구글로만 들어올 수 있어요.</p><button type="button" class="exm-sub" data-a="link">주인장으로 연결하기</button></div>';
    return `<section><h4>아지트 관리</h4><div class="acc-menu">
      <button type="button" data-a="hub" data-v="decor">꾸미기</button><button type="button" data-a="hub" data-v="works">Works</button>
      <button type="button" data-a="hub" data-v="books">책 창고</button><button type="button" data-a="books" data-v="owner">들어온 책</button></div>${link}</section>`;
  }

  function loginPart() {
    const app = store.inApp();
    if (app) return `<div class="exm-note"><p><b>${esc(app.name)} 안에서는 구글 로그인이 막혀 있어요.</b> 크롬이나 사파리로 열면 바로 할 수 있어요.</p></div>${err()}
      ${app.os === 'other' ? '' : `<a class="exm-main" href="${esc(store.outsideLink(app, store.link('settings')))}">브라우저로 열기</a>`}
      <button type="button" class="exm-sub" data-a="copy">주소 복사</button>`;
    return `${err()}${googleButton}`;
  }

  function notesPart() {
    if (!mine) return '<section><h4>방명록에 남긴 글</h4><p>불러오고 있어요…</p></section>';
    if (!mine.length) return '<section><h4>방명록에 남긴 글</h4><p>로그인하고 남긴 글이 여기에 모여요.</p><button type="button" class="exm-sub" data-a="guestbook">방명록 쓰기</button></section>';
    const shown = more ? mine : mine.slice(0, 3);
    return `<section><h4>방명록에 남긴 글 ${mine.length}개</h4><ul class="acc-notes">${shown.map(n => `<li>
        <p class="acc-msg">${esc(String(n.message).replace(/\u2063$/, ''))}</p><small>${esc(n.nickname)} · ${day(n.created_at)}</small>
        ${n.owner_reply ? `<div class="acc-reply"><b>락락의 답글${isNew(n, seenBefore) ? '<i>새 답글</i>' : ''}</b>${esc(n.owner_reply)}</div>` : ''}</li>`).join('')}</ul>
      <div class="exm-links">${mine.length > shown.length ? `<button type="button" data-a="more">${mine.length - shown.length}개 더 보기</button>` : ''}<button type="button" data-a="guestbook">방명록 열기</button></div></section>`;
  }

  function booksPart() {
    if (!books) return '<section><h4>책 나눔</h4><p>불러오고 있어요…</p></section>';
    const got = (books.got || []).length, left = (books.left || []).length, given = (books.left || []).reduce((n, b) => n + (Number(b.taken) || 0), 0);
    if (!got && !left) return '<section><h4>책 나눔</h4><p>두고 가거나 받은 책이 여기에 모여요.</p><button type="button" class="exm-sub" data-a="books" data-v="guide">책 나눔함 열기</button></section>';
    return `<section><h4>책 나눔</h4><p>받은 책 <b>${got}권</b> · 둔 책 <b>${left}권</b>${given ? `<br>내가 둔 책을 ${given}명이 받아 갔어요.` : ''}</p>
      <button type="button" class="exm-sub" data-a="books" data-v="mine">내 책 보기</button></section>`;
  }

  function render() {
    const on = store.signedIn(), at = document.activeElement, had = isOpen() && (at === document.body || body.contains(at));
    title.textContent = on ? '내 기록' : '설정';
    if (on) {
      body.innerHTML = `${err()}${welcome ? '<p class="exm-ok" role="status">로그인했어요. 이제 방명록과 책 나눔함도 로그인된 상태예요.</p>' : ''}${ownerPart()}${notesPart()}${booksPart()}
        <div class="acc-foot"><p>글과 책에는 별명만 남아요. 구글 이름과 이메일은 보이지 않아요.</p><button type="button" class="gb-link-btn" data-a="logout">로그아웃</button></div>${PRIVACY}`;
    } else {
      body.innerHTML = `${ownerPart()}<h3>로그인하면 내 기록이 모여요</h3>
        <ul class="exm-how"><li><b>방명록</b>비밀번호 없이 쓰고, 답글도 모아 봐요.</li><li><b>책 나눔</b>두고 간 책과 받은 책을 모아 봐요.</li></ul>
        <p>글과 책에는 별명만 남아요. 구글 이름과 이메일은 보이지 않아요.</p>${loginPart()}${PRIVACY}
        ${auth.isOwner() ? '<div class="exm-links"><button type="button" data-a="logout">로그아웃</button></div>' : ''}`;
    }
    if (had) title.focus({ preventScroll: true }); // 누른 버튼이 없어져도 키보드 자리를 잃지 않게 한다
  }
  // 로그인이 하나이니 어디서 로그아웃하든 구글과 주인장에서 함께 나간다
  async function logout() {
    try { if (store.signedIn()) await store.signOut(); else await auth.logout(); } catch (_) { /* 이 기기의 기록은 이미 지워졌다 */ }
  }
  const isOpen = () => !modal.hidden && modal.classList.contains('is-open');

  function load() {
    if (!store.signedIn()) return;
    const fail = e => { message = e.message; if (isOpen()) render(); };
    // 이미 로그인된 기기에서 주인장으로 연결했을 수 있으니 열 때 한 번 묻는다
    if (!auth.isOwner()) store.ownerLogin().catch(() => {});
    loadNotes().then(() => {
      if (!isOpen()) return;
      render();
      put(MINE_KEY, { ids: kept().ids, seen: Date.now() }); // 답글을 보여 줬으니 버튼의 숫자를 지운다
      paintButton();
    }, e => { mine = mine || []; fail(e); });
    store.me().then(b => { books = b; if (isOpen()) render(); }, e => { books = books || {}; fail(e); });
  }

  function open(text, arrived = false) {
    gone();
    message = typeof text === 'string' ? text : '';
    welcome = arrived;
    more = false;
    seenBefore = kept().seen;
    if (modal.hidden) lastFocus = document.activeElement;
    render();
    modal.hidden = false;
    document.body.classList.add('gb-open');
    requestAnimationFrame(() => { modal.classList.add('is-open'); load(); });
    setTimeout(() => modal.querySelector('[data-a="close"]').focus(), 60);
  }
  function close() {
    modal.classList.remove('is-open');
    document.body.classList.remove('gb-open');
    setTimeout(() => { if (!modal.classList.contains('is-open')) modal.hidden = true; }, 240);
    if (lastFocus && lastFocus.isConnected) lastFocus.focus({ preventScroll: true });
  }
  // 다른 창을 이어서 열 때는 뒤의 화면이 깜빡이지 않게 바로 숨긴다
  function hand(next) { modal.classList.remove('is-open'); modal.hidden = true; next(); }

  modal.addEventListener('click', async e => {
    if (e.target === modal) return close();
    const b = e.target.closest('[data-a]');
    if (!b || b.disabled) return;
    const v = b.dataset.v;
    switch (b.dataset.a) {
      case 'close': return close();
      case 'more': more = true; return render();
      case 'hub': return hand(() => window.openStudioHub && window.openStudioHub(v));
      case 'books': return hand(() => window.openExchange && window.openExchange(v));
      case 'guestbook': return hand(() => window.openGuestbook && window.openGuestbook());
      case 'google':
        b.disabled = true;
        try { await store.signIn(null, 'settings'); } catch (x) { message = x.message; render(); }
        return;
      case 'link':
        b.disabled = true;
        try {
          // 주인장 확인 값은 studioAuth 만 알고 있어서, 그 값과 구글 로그인을 함께 보내는 일은 거기에 맡긴다
          await auth.linkGoogle(args => store.run('studio_google_link', args));
          put(LINKED_KEY, true); message = '';
        } catch (x) { message = x.message; }
        return render();
      case 'copy':
        try { await navigator.clipboard.writeText(store.link('settings')); b.textContent = '복사했어요. 브라우저 주소창에 붙여 넣어 주세요'; }
        catch (_) { b.outerHTML = `<input readonly value="${esc(store.link('settings'))}" aria-label="설정 주소">`; }
        return;
      case 'logout':
        b.disabled = true;
        await logout();
        message = '';
        welcome = false;
        return render();
    }
  });
  document.addEventListener('keydown', e => {
    if (!isOpen()) return;
    if (e.key === 'Escape') { e.stopPropagation(); return close(); }
    if (e.key !== 'Tab') return;
    const list = [...modal.querySelectorAll('button,input,a[href],summary')].filter(x => x.offsetParent && !x.disabled), first = list[0], last = list[list.length - 1];
    if (e.shiftKey && (document.activeElement === first || !list.includes(document.activeElement))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (document.activeElement === last || !modal.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
  }, true);

  /* ── 다른 화면이 쓰는 것 ───────────────────────────────────────────── */
  window.studioAccount = {
    open, isMine, logout,
    signedIn: store.signedIn,
    canSignIn: () => !store.signedIn() && !store.inApp(),
    signIn: draft => store.signIn(draft, 'guestbook'),
    onChange: fn => { heard.push(fn); fn(); },
    nick: v => (v === undefined ? get(NICK_KEY) || store.name() || '' : put(NICK_KEY, v)),
    // 방명록 화면이 글을 불러올 때마다 부른다
    sync(notes) { publicNotes = notes; paintButton(); },
    async post(args) {
      const note = await store.run('guestbook_member_post', args), { ids, seen } = kept();
      put(MINE_KEY, { ids: [note.id, ...ids], seen });
      mine = null;
      return note;
    },
    update: args => { mine = null; return store.run('guestbook_member_update', args); },
    remove: async id => { await store.run('guestbook_member_delete', { p_id: id }); mine = null; },
    // 구글에서 돌아왔을 때 로그인을 누른 화면으로 이어 준다
    back(b) {
      if (!b) return;
      if (b.what === 'settings') return open(b.error, !b.error);
      if (b.what === 'guestbook' && window.openGuestbook) window.openGuestbook(b.draft, b.error);
      if (!b.error) setTimeout(hello, 400); // 이어서 열리는 창이 먼저 뜨게 한다
    }
  };

  let was = store.signedIn();
  store.onAccount(on => {
    if (was && !on) { mine = null; books = null; put(MINE_KEY, null); put(LINKED_KEY, null); }
    was = on;
    paintButton();
    if (isOpen()) { render(); if (on) load(); }
    // 이 기기에서 처음이면 내 글이 어느 것인지 받아 둔다. 그래야 방명록에서 바로 고칠 수 있다
    else if (on && !get(MINE_KEY)) loadNotes().catch(() => {});
    heard.forEach(fn => fn());
  });
  auth.onChange(({ isOwner, by }) => {
    if (isOwner && by === 'google') put(LINKED_KEY, true);
    paintButton();
    if (isOpen()) render();
  });

  document.addEventListener('DOMContentLoaded', async () => {
    const back = await store.resume();
    if (back) return window.studioAccount.back(back);
    const want = new URLSearchParams(location.search).get('open');
    if (want === 'settings') return open();
    // 구글 계정을 연결하기 전이나 구글을 못 쓸 때를 위한 주인장만의 입구
    if (want === 'owner') {
      if (await auth.ready()) open();
      else if (window.openOwnerGate) window.openOwnerGate();
    }
  });
})();
