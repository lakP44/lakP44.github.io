// 락락의 아지트 · LP 피아노 + 빗소리 + 모닥불 3트랙 MP3 믹서 엔진
(() => {
  'use strict';

  const STORAGE_KEY = 'rakrak_studio_audio_v3';

  const TRACK_CONFIG = {
    piano: { src: 'audio/bgm.mp3',  gain: 0.78, label: 'LP 피아노' },
    rain:  { src: 'audio/rain.mp3', gain: 0.13, soloGain: 0.22, label: '빗소리' },
    fire:  { src: 'audio/fire.mp3', gain: 0.12, soloGain: 0.20, label: '모닥불' }
  };

  const isCoarsePointer = (() => {
    try { return Boolean(window.matchMedia && window.matchMedia('(pointer: coarse)').matches); } catch (_) { return false; }
  })();
  const AudioCtx = (location.protocol === 'http:' || location.protocol === 'https:')
    ? (window.AudioContext || window.webkitAudioContext || null)
    : null;
  let audioCtx = null;

  function ensureAudioCtx() {
    if (!AudioCtx) return null;
    if (!audioCtx) {
      try { audioCtx = new AudioCtx(); } catch (_) { audioCtx = null; }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      try {
        const p = audioCtx.resume();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } catch (_) {}
    }
    return audioCtx;
  }

  function getTrackTargetGain(key) {
    const cfg = TRACK_CONFIG[key];
    if (!cfg) return 0;
    if (key === 'piano') return cfg.gain;
    const base = state.piano ? cfg.gain : (cfg.soloGain || cfg.gain);
    // 모바일 소형 스피커에서는 고역대 백색소음(빗소리/모닥불)이 더 크게 들리므로 살짝 더 눌러준다.
    return isCoarsePointer ? base * 0.85 : base;
  }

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

  /* ── 트랙별 MP3 플레이어 (지연 로딩 + Web Audio GainNode 모바일 볼륨 호환 + 부드러운 페이드) ──── */
  const tracks = {};

  function setEntryLevel(entry, val) {
    const v = Math.min(1, Math.max(0, val));
    entry.level = v;
    if (entry.gainNode && audioCtx) {
      try {
        entry.gainNode.gain.setTargetAtTime(v, audioCtx.currentTime, 0.015);
        return;
      } catch (_) {}
      entry.gainNode.gain.value = v;
    } else {
      entry.el.volume = v;
    }
  }

  function getTrack(key) {
    if (tracks[key]) return tracks[key];
    const cfg = TRACK_CONFIG[key];
    const el = new Audio(cfg.src);
    el.loop = true;
    el.preload = 'auto';
    el.playsInline = true;
    el.addEventListener('ended', () => {
      if (state.playing && state[key]) {
        el.currentTime = 0;
        const p = el.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
    });
    const entry = { el, gainNode: null, level: 0, fadeTimer: 0, playAttempt: 0 };
    const ctx = ensureAudioCtx();
    if (ctx) {
      try {
        const source = ctx.createMediaElementSource(el);
        const gainNode = ctx.createGain();
        gainNode.gain.value = 0;
        source.connect(gainNode);
        gainNode.connect(ctx.destination);
        el.volume = 1;
        entry.gainNode = gainNode;
      } catch (_) {
        el.volume = 0;
      }
    } else {
      el.volume = 0;
    }
    tracks[key] = entry;
    return entry;
  }

  function fadeTrack(entry, target, durationMs, onDone) {
    clearInterval(entry.fadeTimer);
    entry.fadeTimer = 0;
    const startVol = entry.level;
    const clampedTarget = Math.min(1, Math.max(0, target));
    if (durationMs <= 16 || Math.abs(clampedTarget - startVol) < 0.002) {
      setEntryLevel(entry, clampedTarget);
      if (onDone) onDone();
      return;
    }
    const t0 = Date.now();
    entry.fadeTimer = setInterval(() => {
      const u = Math.min(1, (Date.now() - t0) / durationMs);
      const eased = u * (2 - u);
      setEntryLevel(entry, startVol + (clampedTarget - startVol) * eased);
      if (u >= 1) {
        clearInterval(entry.fadeTimer);
        entry.fadeTimer = 0;
        if (onDone) onDone();
      }
    }, 24);
  }

  function syncTrack(key, instant = false) {
    const want = state.playing && state[key];
    if (want) {
      ensureAudioCtx();
      const entry = getTrack(key);
      const target = Math.min(1, Math.max(0, state.volume * getTrackTargetGain(key)));
      if (entry.el.paused) {
        clearInterval(entry.fadeTimer);
        entry.fadeTimer = 0;
        setEntryLevel(entry, instant ? target : 0);
        const attempt = ++entry.playAttempt;
        const p = entry.el.play();
        if (p && typeof p.catch === 'function') {
          p.catch(err => {
            // 탭 전환/bfcache 복원 중의 일시 중단은 다음 복원 이벤트에서 다시 재생한다.
            if (attempt !== entry.playAttempt || document.hidden || !state.playing || !state[key]) return;
            if (err && err.name === 'AbortError') return;
            // 브라우저가 재생을 막았다면 LP만 돌고 소리가 나지 않는 상태를 남기지 않는다.
            state.playing = false;
            syncAudioLevels(true);
            syncUi();
          });
        }
        if (!instant) fadeTrack(entry, target, 520);
      } else if (instant) {
        clearInterval(entry.fadeTimer);
        entry.fadeTimer = 0;
        setEntryLevel(entry, target);
      } else {
        fadeTrack(entry, target, 280);
      }
    } else if (tracks[key] && !tracks[key].el.paused) {
      const entry = tracks[key];
      fadeTrack(entry, 0, instant ? 0 : 320, () => {
        if (!state.playing || !state[key]) {
          entry.el.pause();
        }
      });
    }
  }

  function syncAudioLevels(instant = false) {
    syncTrack('piano', instant);
    syncTrack('rain', instant);
    syncTrack('fire', instant);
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
      const activeNames = ['piano', 'rain', 'fire']
        .filter(k => state[k])
        .map(k => TRACK_CONFIG[k].label);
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
    const notifyPop = document.getElementById('ownerNotifyPopover');
    if (notifyPop && !notifyPop.hidden) {
      notifyPop.classList.remove('is-open');
      notifyPop.hidden = true;
      const notifyBtn = document.getElementById('ownerNotifyBtn');
      if (notifyBtn) notifyBtn.setAttribute('aria-expanded', 'false');
    }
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

  // bfcache에서 돌아오거나 백그라운드 탭이 다시 보일 때 브라우저가 멈춘 트랙을 이어서 재생한다.
  function resumePlaybackIfNeeded() {
    if (!state.playing || document.hidden) return;
    syncAudioLevels(true);
  }
  addEventListener('pageshow', resumePlaybackIfNeeded);
  addEventListener('focus', resumePlaybackIfNeeded);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) resumePlaybackIfNeeded();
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
