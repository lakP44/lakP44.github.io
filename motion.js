// 책상 위의 움직임 엔진.
// 로켓(창문), 책(book), 24시간 시계(clock), 스마트폰(phone) 프리셋이 현재 화면에 있을 때 자동으로 연결된다.
// ?move=hover → 마우스를 올릴 때만 / ?move=auto → 기기 설정과 무관하게 자동으로.
const deskMotion = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const want = new URLSearchParams(location.search).get('move');
  const onMotionChange = () => dispatchEvent(new Event('resize'));
  if (calm.addEventListener) calm.addEventListener('change', onMotionChange);
  else calm.addListener(onMotionChange);

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = t => t * t * (3 - 2 * t);
  const out = t => 1 - (1 - t) ** 3;
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const f = v => v.toFixed(2);

  let run = 0;
  let over = null;
  let busy = {};
  let acts = {};
  let clock = null;

  addEventListener('blur', () => { over = null; });
  addEventListener('pageshow', () => { over = null; });

  function play(name) {
    if (!acts[name]) return Promise.resolve();
    if (busy[name]) return busy[name];
    const myRun = run;
    const [seconds, frame] = acts[name]();
    return (busy[name] = new Promise(done => {
      let start = null;
      const step = now => {
        if (myRun !== run) return done();
        if (start === null) start = now;
        const s = Math.min(seconds, (now - start) / 1000);
        frame(s);
        if (s < seconds) requestAnimationFrame(step);
        else {
          delete busy[name];
          done();
        }
      };
      requestAnimationFrame(step);
    }));
  }

  /* ── rocket: a slow crouch, a fast arc, a small flash at the planet ── */
  function setRocket(svg, g, siteId) {
    const ship = svg.querySelector('.rocket');
    const thrust = svg.querySelector('.thrust');
    const smoke = svg.querySelector('.trail');
    const planet = svg.querySelector('.planet');
    if (!ship || !thrust || !smoke || !planet) return;

    const angle = 40 * Math.PI / 180;
    const dx = Math.sin(angle), dy = -Math.cos(angle);
    const low = (g.wh - g.ry) * .55;
    const far = Math.hypot(g.sx - g.rx, g.sy - g.ry);
    const room = clamp(g.room / 110);
    const shipScale = g.shipScale || 1;
    const c0 = [g.rx - dx * low, g.ry - dy * low];
    const from = [c0[0] - g.ww * .03, g.wh + 72];
    const c1 = [g.rx + dx * far * (.12 + .24 * room), g.ry + dy * far * (.12 + .24 * room)];
    const c2 = [g.sx - far * .42, g.sy + far * (.16 - .26 * room)];

    const where = t => {
      if (t <= 1) {
        const u = 1 - t;
        return [0, 1].map(i => u * u * from[i] + 2 * u * t * c0[i] + t * t * [g.rx, g.ry][i]);
      }
      const v = t - 1, u = 1 - v;
      return [0, 1].map(i => u ** 3 * [g.rx, g.ry][i] + 3 * u * u * v * c1[i] + 3 * u * v * v * c2[i] + v ** 3 * [g.sx, g.sy][i]);
    };
    const heading = t => {
      const a = where(Math.max(0, t - .012));
      const b = where(Math.min(2, t + .012));
      return Math.atan2(b[0] - a[0], a[1] - b[1]);
    };
    const size = t => t <= 1 ? 1 : .06 + .94 * (2 - t) ** .75;
    const put = (t, lift = 0, shake = 0, fire = 1) => {
      const [x, y] = where(t), a = heading(t);
      ship.setAttribute('transform',
        `translate(${f(x - Math.sin(a) * lift + shake)} ${f(y + Math.cos(a) * lift)}) ` +
        `rotate(${f(a * 180 / Math.PI)}) scale(${f(shipScale * size(t))})`);
      ship.setAttribute('opacity', t < 1.94 ? 1 : f((2 - t) / .06));
      thrust.setAttribute('transform', `translate(0 28) scale(1 ${f(fire)}) translate(0 -28)`);
    };
    const trail = (t0, t1) => {
      if (t1 - t0 < .004) return smoke.setAttribute('d', '');
      const L = [], R = [], n = 44;
      for (let i = 0; i <= n; i++) {
        const t = t0 + (t1 - t0) * i / n;
        const [x, y] = where(t), a = heading(t);
        const w = 5.2 * size(t) * (t0 > 0 ? Math.min(1, i / n * 3) : 1);
        const nx = Math.cos(a) * w, ny = Math.sin(a) * w;
        L.push(f(x - nx) + ' ' + f(y - ny));
        R.unshift(f(x + nx) + ' ' + f(y + ny));
      }
      smoke.setAttribute('d', 'M' + L.concat(R).join('L') + 'Z');
    };
    const rest = () => {
      put(1);
      trail(0, 1);
      planet.setAttribute('transform', 'scale(1)');
    };
    rest();

    acts[siteId] = () => [6.4, s => {
      if (s < .62) {
        const u = s / .62;
        put(1, 10 * Math.sin(u * Math.PI / 2), Math.sin(s * 76) * 1.3 * u, 1 + u * .8);
        trail(0, 1);
      } else if (s < 3.35) {
        const u = (s - .62) / 2.73, k = ease(u);
        put(1 + k, 10 * (1 - clamp(u * 5)), 0, 1.8 - .55 * u);
        trail(2 * ease(clamp((s - .92) / 2.73)), 1 + k);
      } else if (s < 4.28) {
        const u = clamp((s - 3.35) / .93);
        ship.setAttribute('opacity', 0);
        trail(2 * ease(clamp((s - .92) / 2.73)), 2);
        planet.setAttribute('transform', `scale(${f(1 + .05 * Math.sin(u * Math.PI))})`);
      } else {
        const u = clamp((s - 4.28) / 2.12), k = out(u);
        planet.setAttribute('transform', 'scale(1)');
        put(k, 0, 0, 1.7 - .7 * u);
        trail(0, k);
      }
      if (s >= 6.4) rest();
    }];
  }

  /* ── phone: subtle glass sweep + warm heart pulse ── */
  function setPhone(svg, siteId) {
    const scope = svg.querySelector(`[data-site="${CSS.escape(siteId)}"]`);
    if (!scope) return;
    const sheen = scope.querySelector('.phone-sheen');
    const heart = scope.querySelector('.phone-heart');
    if (!sheen && !heart) return;
    acts[siteId] = () => [1.35, s => {
      const u = clamp(s / 1.35, 0, 1);
      if (sheen) {
        const x = -110 + ease(u) * 230;
        sheen.setAttribute('transform', `translate(${f(x)} 0)`);
        sheen.setAttribute('opacity', f(Math.sin(u * Math.PI) * .28));
      }
      if (heart) {
        const pulse = 1 + .26 * Math.sin(clamp((u - .18) / .52, 0, 1) * Math.PI);
        heart.setAttribute('transform', `scale(${f(pulse)})`);
      }
      if (u >= 1) {
        if (sheen) { sheen.setAttribute('transform', 'translate(-110 0)'); sheen.setAttribute('opacity', '0'); }
        if (heart) heart.setAttribute('transform', 'scale(1)');
      }
    }];
  }

  /* ── camera: shutter press + lens iris blink + warm flash pop ── */
  function setCamera(svg, siteId) {
    const scope = svg.querySelector(`[data-site="${CSS.escape(siteId)}"]`);
    if (!scope) return;
    const shutter = scope.querySelector('.cam-shutter');
    const aperture = scope.querySelector('.cam-aperture');
    const flash = scope.querySelector('.cam-flash');
    const body = scope.querySelector('.cam-body');
    if (!flash && !shutter && !aperture) return;

    acts[siteId] = () => [.92, s => {
      // 0..0.14s: 셔터 버튼 눌림 / 0.12..0.28s: 조리개 찰칵 / 0.14..0.72s: 플래시 섬광 팝 & 페이드
      const press = s < .14 ? ease(s / .14) : s < .34 ? 1 - ease((s - .14) / .20) : 0;
      if (shutter) shutter.setAttribute('transform', `translate(0 ${f(press * 4.5)})`);
      if (body) body.setAttribute('transform', `translate(0 ${f(press * 1.8)})`);

      if (aperture) {
        const blink = s > .10 && s < .28 ? Math.sin(((s - .10) / .18) * Math.PI) : 0;
        aperture.setAttribute('opacity', f(blink * .92));
      }

      if (flash) {
        let op = 0, sc = .45, rot = 0;
        if (s >= .13 && s < .22) {
          const u = (s - .13) / .09;
          op = out(u);
          sc = .45 + out(u) * .72;
          rot = u * 12;
        } else if (s >= .22 && s < .82) {
          const u = (s - .22) / .60;
          op = (1 - u) ** 2.1;
          sc = 1.17 + u * .22;
          rot = 12 + u * 10;
        }
        flash.setAttribute('opacity', f(op));
        flash.setAttribute('transform', `translate(63 -114) scale(${f(sc)}) rotate(${f(rot)})`);
      }

      if (s >= .92) {
        if (shutter) shutter.setAttribute('transform', '');
        if (body) body.setAttribute('transform', '');
        if (aperture) aperture.setAttribute('opacity', '0');
        if (flash) {
          flash.setAttribute('opacity', '0');
          flash.setAttribute('transform', 'translate(63 -114)');
        }
      }
    }];
  }

  return {
    hour(h) {
      if (clock) clock.setHour(h);
    },

    play(name) {
      return play(name);
    },

    start(svg, g) {
      const myRun = ++run;
      const still = want === 'still' || (want !== 'auto' && calm.matches);
      const ids = g.ids || {};
      over = null;
      busy = {};
      acts = {};
      document.documentElement.classList.toggle('still', still);
      clock = g.clock || null;

      if (ids.window) setRocket(svg, g, ids.window);
      if (ids.book && g.playBook) acts[ids.book] = g.playBook;
      if (ids.clock && g.clock) acts[ids.clock] = g.clock.play;
      if (ids.phone) setPhone(svg, ids.phone);
      if (ids.camera) setCamera(svg, ids.camera);
      if (clock) clock.setHour(g.initialHour ?? clockHour());

      for (const a of svg.querySelectorAll('a[data-site]')) {
        const name = a.dataset.site;
        if (!acts[name]) continue;
        const enter = () => {
          if (over === name) return;
          over = name;
          play(name);
        };
        const leave = () => { if (over === name) over = null; };
        a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' || e.pointerType === 'pen') enter(); });
        a.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' || e.pointerType === 'pen') leave(); });
        a.addEventListener('pointercancel', leave);
        a.addEventListener('focus', () => { if (a.matches(':focus-visible')) enter(); });
        a.addEventListener('blur', leave);
      }

      const sequence = [ids.book, ids.window, ids.clock, ids.camera, ids.phone].filter(id => id && acts[id]);
      if (!still && want !== 'hover' && sequence.length) (async () => {
        let inView = true;
        let wake = null;
        const poke = () => { if (wake) { const fn = wake; wake = null; fn(); } };
        const onVis = () => { if (!document.hidden) poke(); };
        document.addEventListener('visibilitychange', onVis);
        let io = null;
        if (typeof IntersectionObserver === 'function') {
          io = new IntersectionObserver(entries => {
            inView = entries.some(e => e.isIntersecting);
            if (inView) poke();
          }, { threshold: 0.05 });
          io.observe(svg);
        }
        const canRun = () => !document.hidden && inView && !document.body.classList.contains('gb-open') && Object.keys(busy).length === 0;
        const ready = async () => {
          while (myRun === run && !canRun()) {
            await new Promise(resolve => {
              wake = resolve;
              setTimeout(() => { if (wake === resolve) { wake = null; resolve(); } }, document.hidden || !inView ? 4000 : 350);
            });
          }
          return myRun === run && canRun();
        };
        try {
          await wait(1200);
          while (myRun === run) {
            for (const name of sequence) {
              if (myRun !== run) break;
              if (await ready()) await play(name);
              if (name === ids.book) {
                await wait(650);
                if (await ready()) await play(name);
              }
              await wait(1850);
            }
            await wait(1800);
          }
        } finally {
          document.removeEventListener('visibilitychange', onVis);
          if (io) io.disconnect();
        }
      })();
    }
  };

  function clockHour() {
    const d = new Date();
    return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
  }
})();
