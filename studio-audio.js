// 락락의 아지트 · LP 피아노 MP3 + 빗소리 + 모닥불 선택형 배경음 엔진
(() => {
  'use strict';

  const STORAGE_KEY = 'rakrak_studio_audio_v3';
  const BGM_SRC = 'audio/bgm.mp3';

  const toggleBtn = document.getElementById('audioToggle');
  const popover = document.getElementById('studioAudioPopover');
  const playBtn = document.getElementById('saPlayBtn');
  const statusEl = document.getElementById('saStatus');
  const layerPianoBtn = document.getElementById('saLayerPiano');
  const layerRainBtn = document.getElementById('saLayerRain');
  const layerFireBtn = document.getElementById('saLayerFire');
  const volSlider = document.getElementById('saVolume');

  if (!toggleBtn || !popover) return;

  const saved = (() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch (_) { return {}; }
  })();

  const state = {
    playing: false,
    piano: saved.piano !== undefined ? Boolean(saved.piano) : true,
    rain: Boolean(saved.rain),
    fire: Boolean(saved.fire),
    volume: typeof saved.volume === 'number' ? Math.min(1, Math.max(0.05, saved.volume)) : 0.48
  };

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        piano: state.piano,
        rain: state.rain,
        fire: state.fire,
        volume: state.volume
      }));
    } catch (_) {}
  }

  /* ── MP3 LP 피아노 플레이어 (부드러운 페이드인/아웃 + 안정적 무한 루프) ── */
  let bgmEl = null;
  let bgmFadeTimer = 0;

  function ensureBgmElement() {
    if (bgmEl) return bgmEl;
    const el = new Audio(BGM_SRC);
    el.loop = true;
    el.preload = 'auto';
    el.volume = 0;
    el.addEventListener('ended', () => {
      if (state.playing && state.piano) {
        el.currentTime = 0;
        const p = el.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
    });
    bgmEl = el;
    return el;
  }

  function targetBgmVolume() {
    return Math.min(1, Math.max(0, state.volume * 0.62));
  }

  function fadeBgmTo(target, durationMs, onDone) {
    if (!bgmEl) {
      if (onDone) onDone();
      return;
    }
    clearInterval(bgmFadeTimer);
    bgmFadeTimer = 0;
    const startVol = bgmEl.volume;
    const clampedTarget = Math.min(1, Math.max(0, target));
    if (durationMs <= 16 || Math.abs(clampedTarget - startVol) < 0.002) {
      bgmEl.volume = clampedTarget;
      if (onDone) onDone();
      return;
    }
    const t0 = Date.now();
    bgmFadeTimer = setInterval(() => {
      const u = Math.min(1, (Date.now() - t0) / durationMs);
      const eased = u * (2 - u);
      bgmEl.volume = startVol + (clampedTarget - startVol) * eased;
      if (u >= 1) {
        clearInterval(bgmFadeTimer);
        bgmFadeTimer = 0;
        if (onDone) onDone();
      }
    }, 24);
  }

  function syncBgmPlayback(instant = false) {
    const wantBgm = state.playing && state.piano;
    if (wantBgm) {
      const el = ensureBgmElement();
      const target = targetBgmVolume();
      if (el.paused) {
        el.volume = instant ? target : 0;
        const p = el.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {});
        }
        if (!instant) fadeBgmTo(target, 520);
      } else if (instant) {
        clearInterval(bgmFadeTimer);
        bgmFadeTimer = 0;
        el.volume = target;
      } else {
        fadeBgmTo(target, 280);
      }
    } else if (bgmEl && !bgmEl.paused) {
      fadeBgmTo(0, instant ? 0 : 320, () => {
        if ((!state.playing || !state.piano) && bgmEl) {
          bgmEl.pause();
        }
      });
    }
  }

  /* ── Web Audio 선택형 환경음 (빗소리 + 모닥불) ───────────────────────── */
  let ctx = null;
  let masterGain = null;
  let rainGain = null;
  let fireGain = null;
  let fireCrackleTimer = 0;

  function normalizeBufferRms(buf, targetRms = 0.25) {
    let sumSq = 0;
    let total = 0;
    for (let ch = 0; ch < buf.numberOfChannels; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < d.length; i++) sumSq += d[i] * d[i];
      total += d.length;
    }
    const rms = Math.sqrt(sumSq / Math.max(1, total));
    if (rms < 1e-6) return buf;
    const scale = targetRms / rms;
    for (let ch = 0; ch < buf.numberOfChannels; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < d.length; i++) {
        d[i] = Math.max(-0.96, Math.min(0.96, d[i] * scale));
      }
    }
    return buf;
  }

  function createPinkNoiseBuffer(audioCtx, seconds = 6) {
    const rate = audioCtx.sampleRate;
    const len = rate * seconds;
    const buf = audioCtx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const out = buf.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + w * 0.0555179;
        b1 = 0.99332 * b1 + w * 0.0750759;
        b2 = 0.96900 * b2 + w * 0.1538520;
        b3 = 0.86650 * b3 + w * 0.3104856;
        b4 = 0.55000 * b4 + w * 0.5329522;
        b5 = -0.7616 * b5 - w * 0.0168980;
        out[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362;
        b6 = w * 0.115926;
      }
    }
    return normalizeBufferRms(buf, 0.075);
  }

  function createFireRoarBuffer(audioCtx, seconds = 6) {
    const rate = audioCtx.sampleRate;
    const len = rate * seconds;
    const buf = audioCtx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const out = buf.getChannelData(ch);
      let brown = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        brown = (brown + 0.025 * w) / 1.025;
        const flicker = 0.82 + 0.18 * Math.sin((i / rate) * 1.4 + ch * 1.2);
        out[i] = brown * flicker;
      }
    }
    return normalizeBufferRms(buf, 0.08);
  }

  function ensureAmbientContext() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 18;
    comp.ratio.value = 3;
    comp.attack.value = 0.01;
    comp.release.value = 0.22;

    masterGain = ctx.createGain();
    masterGain.gain.value = 0.0001;
    comp.connect(masterGain);
    masterGain.connect(ctx.destination);

    // 빗소리 레이어 (창문 너머로 잔잔하고 촉촉하게 내리는 빗소리)
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = createPinkNoiseBuffer(ctx, 6);
    rainSrc.loop = true;

    const rainHP = ctx.createBiquadFilter();
    rainHP.type = 'highpass';
    rainHP.frequency.value = 340;

    const rainLP = ctx.createBiquadFilter();
    rainLP.type = 'lowpass';
    rainLP.frequency.value = 1850;

    const rainLfo = ctx.createOscillator();
    rainLfo.frequency.value = 0.08;
    const rainLfoDepth = ctx.createGain();
    rainLfoDepth.gain.value = 220;
    rainLfo.connect(rainLfoDepth);
    rainLfoDepth.connect(rainLP.frequency);
    rainLfo.start();

    rainGain = ctx.createGain();
    rainGain.gain.value = 0.0001;
    rainSrc.connect(rainHP);
    rainHP.connect(rainLP);
    rainLP.connect(rainGain);
    rainGain.connect(comp);
    rainSrc.start();

    // 모닥불 레이어 (잡음 없이 아주 은은한 난로 저음 + 깔끔하고 짧은 장작 타닥타닥)
    fireGain = ctx.createGain();
    fireGain.gain.value = 0.0001;
    fireGain.connect(comp);

    const fireSrc = ctx.createBufferSource();
    fireSrc.buffer = createFireRoarBuffer(ctx, 6);
    fireSrc.loop = true;

    const fireHP = ctx.createBiquadFilter();
    fireHP.type = 'highpass';
    fireHP.frequency.value = 45;

    const fireLP = ctx.createBiquadFilter();
    fireLP.type = 'lowpass';
    fireLP.frequency.value = 175;

    const fireRoarGain = ctx.createGain();
    fireRoarGain.gain.value = 0.36;
    fireSrc.connect(fireHP);
    fireHP.connect(fireLP);
    fireLP.connect(fireRoarGain);
    fireRoarGain.connect(fireGain);
    fireSrc.start();

    return ctx;
  }

  function triggerOneCrackle(delaySec = 0) {
    if (!ctx || !fireGain) return;
    const isWoodSnap = Math.random() < 0.32;
    // 진짜 장작 튀는 소리는 아주 짧은(3~13ms) 깔끔한 임펄스
    const durSec = isWoodSnap ? (0.009 + Math.random() * 0.007) : (0.0035 + Math.random() * 0.0045);
    const len = Math.max(32, Math.floor(ctx.sampleRate * durSec));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.pow(1 - i / len, isWoodSnap ? 4.2 : 5.4);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = isWoodSnap ? (950 + Math.random() * 650) : (2200 + Math.random() * 2400);
    bp.Q.value = isWoodSnap ? 2.2 : 2.8;

    const g = ctx.createGain();
    g.gain.value = isWoodSnap ? (0.55 + Math.random() * 0.35) : (0.38 + Math.random() * 0.36);

    src.connect(bp);
    bp.connect(g);
    g.connect(fireGain);
    src.start(ctx.currentTime + delaySec);
  }

  function scheduleFireCrackle() {
    if (!state.playing || !state.fire || !ctx || !fireGain) return;
    triggerOneCrackle(0);
    if (Math.random() < 0.35) {
      triggerOneCrackle(0.035 + Math.random() * 0.075);
    }
    const nextDelay = Math.random() < 0.25 ? (120 + Math.random() * 190) : (280 + Math.random() * 780);
    fireCrackleTimer = setTimeout(scheduleFireCrackle, nextDelay);
  }

  async function syncAmbientLevels() {
    const needAmbient = state.playing && (state.rain || state.fire);
    if (needAmbient) {
      const audioCtx = ensureAmbientContext();
      if (audioCtx && audioCtx.state === 'suspended') {
        try { await audioCtx.resume(); } catch (_) {}
      }
    }
    if (!ctx || !masterGain) return;

    const now = ctx.currentTime;
    const targetMaster = needAmbient ? Math.min(1.0, state.volume * 0.85) : 0.0001;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setTargetAtTime(targetMaster, now, needAmbient ? 0.35 : 0.16);

    if (rainGain) {
      rainGain.gain.cancelScheduledValues(now);
      rainGain.gain.setTargetAtTime(state.playing && state.rain ? 0.52 : 0.0001, now, 0.3);
    }
    if (fireGain) {
      fireGain.gain.cancelScheduledValues(now);
      fireGain.gain.setTargetAtTime(state.playing && state.fire ? 0.82 : 0.0001, now, 0.3);
    }

    clearTimeout(fireCrackleTimer);
    if (state.playing && state.fire) scheduleFireCrackle();
  }

  function syncAudioLevels(instantBgm = false) {
    syncBgmPlayback(instantBgm);
    syncAmbientLevels();
  }

  function startAudio() {
    if (!state.piano && !state.rain && !state.fire) {
      state.piano = true;
    }
    state.playing = true;
    syncAudioLevels();
    syncUi();
  }

  function stopAudio() {
    state.playing = false;
    clearTimeout(fireCrackleTimer);
    syncAudioLevels();
    syncUi();
  }

  function togglePlay() {
    if (state.playing) stopAudio();
    else startAudio();
  }

  // LP 턴테이블 전용 토글: 정지 상태에서 누르면 LP 음악만 재생,
  // 재생 중 다시 누르면 LP 음악 정지 (모닥불/빗소리를 따로 켠 상태면 유지, 아니면 전체 정지)
  function toggleLp() {
    if (!state.playing) {
      state.piano = true;
      state.rain = false;
      state.fire = false;
      persist();
      startAudio();
      return;
    }
    if (state.piano) {
      if (state.rain || state.fire) {
        state.piano = false;
        persist();
        syncAudioLevels();
        syncUi();
      } else {
        stopAudio();
      }
    } else {
      state.piano = true;
      persist();
      syncAudioLevels();
      syncUi();
    }
  }

  function syncUi() {
    const lpPlaying = state.playing && state.piano;
    document.documentElement.classList.toggle('is-audio-playing', state.playing);
    document.documentElement.classList.toggle('is-lp-playing', lpPlaying);

    toggleBtn.classList.toggle('is-playing', state.playing);
    toggleBtn.setAttribute('aria-pressed', String(state.playing));

    for (const el of document.querySelectorAll('#desk [data-audio-toggle="1"]')) {
      const isLp = el.dataset.audioProp === 'turntable';
      el.setAttribute('aria-pressed', String(isLp ? lpPlaying : state.playing));
    }

    if (playBtn) {
      playBtn.textContent = state.playing ? '일시정지' : '재생하기';
      playBtn.classList.toggle('is-playing', state.playing);
    }
    if (statusEl) {
      const activeNames = [
        state.piano ? 'LP 피아노' : '',
        state.rain ? '빗소리' : '',
        state.fire ? '모닥불' : ''
      ].filter(Boolean);
      statusEl.textContent = state.playing
        ? `재생 중 · ${activeNames.join(' + ') || '무음'}`
        : '겨울 책방 · 잔잔한 LP 피아노';
    }
    if (layerPianoBtn) {
      layerPianoBtn.classList.toggle('is-active', state.piano);
      layerPianoBtn.setAttribute('aria-pressed', String(state.piano));
    }
    if (layerRainBtn) {
      layerRainBtn.classList.toggle('is-active', state.rain);
      layerRainBtn.setAttribute('aria-pressed', String(state.rain));
    }
    if (layerFireBtn) {
      layerFireBtn.classList.toggle('is-active', state.fire);
      layerFireBtn.setAttribute('aria-pressed', String(state.fire));
    }
    if (volSlider) volSlider.value = String(Math.round(state.volume * 100));
  }

  function openPopover() {
    popover.hidden = false;
    toggleBtn.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(() => popover.classList.add('is-open'));
  }

  function closePopover() {
    popover.classList.remove('is-open');
    toggleBtn.setAttribute('aria-expanded', 'false');
    setTimeout(() => {
      if (!popover.classList.contains('is-open')) popover.hidden = true;
    }, 180);
  }

  toggleBtn.addEventListener('click', e => {
    e.stopPropagation();
    const wasHidden = popover.hidden;
    if (wasHidden) {
      openPopover();
      if (!state.playing) startAudio();
    } else {
      closePopover();
    }
  });

  if (playBtn) playBtn.addEventListener('click', togglePlay);

  function bindLayer(btn, key) {
    if (!btn) return;
    btn.addEventListener('click', () => {
      state[key] = !state[key];
      persist();
      if (!state.playing && state[key]) {
        startAudio();
      } else {
        if (!state.piano && !state.rain && !state.fire && state.playing) {
          stopAudio();
          return;
        }
        syncAudioLevels();
        syncUi();
      }
    });
  }
  bindLayer(layerPianoBtn, 'piano');
  bindLayer(layerRainBtn, 'rain');
  bindLayer(layerFireBtn, 'fire');

  if (volSlider) {
    volSlider.addEventListener('input', () => {
      state.volume = Math.max(0.05, Math.min(1, Number(volSlider.value) / 100));
      persist();
      syncAudioLevels(true);
    });
  }

  document.addEventListener('click', e => {
    if (popover.hidden) return;
    if (!popover.contains(e.target) && !toggleBtn.contains(e.target)) {
      closePopover();
    }
  });

  addEventListener('keydown', e => {
    if (e.key === 'Escape' && !popover.hidden) closePopover();
  });

  syncUi();

  window.studioAudio = {
    toggle: togglePlay,
    toggleLp,
    start: startAudio,
    stop: stopAudio,
    isPlaying: () => state.playing,
    isLpPlaying: () => state.playing && state.piano
  };
})();
