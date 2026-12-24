// 락락의 아지트 · 겨울 책방 펠트 피아노 + 빗소리 + 벽난로 장작 Web Audio BGM 엔진 (용량 0KB · 저작권 자유)
(() => {
  'use strict';

  const STORAGE_KEY = 'rakrak_studio_audio_v1';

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
    volume: typeof saved.volume === 'number' ? Math.min(1, Math.max(0.05, saved.volume)) : 0.62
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

  let ctx = null;
  let masterGain = null;
  let pianoBus = null;
  let reverbNode = null;
  let rainGain = null;
  let fireGain = null;
  let fireCrackleTimer = 0;
  let pianoTimer = 0;
  let barIndex = 0;
  let progIndex = 0;

  // MIDI -> Hz
  const m2f = m => 440 * Math.pow(2, (m - 69) / 12);

  // 따뜻한 겨울 책방 코드 진행 (F Major / D Minor, 펠트 피아노 보이싱)
  const PROGRESSIONS = [
    [
      { bass: 41, chord: [53, 57, 60, 64, 67], mel: [72, 74, 76, 77, 79] }, // Fmaj9
      { bass: 45, chord: [52, 55, 60, 64],     mel: [72, 74, 76, 79] },     // Am7
      { bass: 50, chord: [53, 57, 60, 64],     mel: [69, 72, 74, 76] },     // Dm9
      { bass: 46, chord: [53, 57, 62, 65],     mel: [69, 70, 74, 77] }      // Bbmaj7
    ],
    [
      { bass: 41, chord: [53, 57, 60, 64],     mel: [72, 74, 77, 79] },     // Fmaj7
      { bass: 40, chord: [52, 55, 57, 60],     mel: [72, 74, 76] },         // C6/E
      { bass: 50, chord: [53, 57, 60, 64],     mel: [69, 72, 74, 76] },     // Dm9
      { bass: 43, chord: [53, 55, 58, 62],     mel: [69, 70, 72, 74] }      // Gm9
    ],
    [
      { bass: 46, chord: [53, 57, 60, 62],     mel: [70, 72, 74, 77] },     // Bbmaj9
      { bass: 45, chord: [53, 57, 60, 64],     mel: [72, 74, 76] },         // Fmaj7/A
      { bass: 43, chord: [53, 58, 62, 65],     mel: [69, 72, 74] },         // Gm7
      { bass: 48, chord: [53, 55, 58, 62],     mel: [70, 72, 74, 76] }      // C9sus4
    ]
  ];

  function createWarmReverb(audioCtx) {
    const rate = audioCtx.sampleRate;
    const len = Math.floor(rate * 2.9);
    const buf = audioCtx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      let prev = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        // 부드러운 원목 실내 울림 (고음은 빠르게 감쇠, 따뜻한 중저음 잔향)
        const env = Math.pow(1 - t, 2.75);
        const white = Math.random() * 2 - 1;
        prev = prev * 0.72 + white * 0.28;
        data[i] = prev * env * 0.65;
      }
    }
    const conv = audioCtx.createConvolver();
    conv.buffer = buf;
    return conv;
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
        out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.045;
        b6 = w * 0.115926;
      }
    }
    return buf;
  }

  function createBrownNoiseBuffer(audioCtx, seconds = 6) {
    const rate = audioCtx.sampleRate;
    const len = rate * seconds;
    const buf = audioCtx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const out = buf.getChannelData(ch);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        last = (last + 0.02 * w) / 1.02;
        out[i] = last * 1.4;
      }
    }
    return buf;
  }

  function ensureAudioContext() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();

    // 마스터 체인: 컴프레서 -> 마스터 볼륨 -> 출력
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 18;
    comp.ratio.value = 3;
    comp.attack.value = 0.02;
    comp.release.value = 0.25;

    masterGain = ctx.createGain();
    masterGain.gain.value = 0.0001;
    comp.connect(masterGain);
    masterGain.connect(ctx.destination);

    // 피아노 전용 따뜻한 톤 버스 (로우쉘프 + 소프트 로우패스 + 드라이/리버브 믹스)
    const warmth = ctx.createBiquadFilter();
    warmth.type = 'lowshelf';
    warmth.frequency.value = 200;
    warmth.gain.value = 2.6;

    const airCut = ctx.createBiquadFilter();
    airCut.type = 'lowpass';
    airCut.frequency.value = 3400;
    airCut.Q.value = 0.5;

    pianoBus = ctx.createGain();
    pianoBus.gain.value = 0.92;
    pianoBus.connect(warmth);
    warmth.connect(airCut);

    const dryGain = ctx.createGain();
    dryGain.gain.value = 0.62;
    airCut.connect(dryGain);
    dryGain.connect(comp);

    reverbNode = createWarmReverb(ctx);
    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.48;
    airCut.connect(reverbNode);
    reverbNode.connect(wetGain);
    wetGain.connect(comp);

    // 빗소리 레이어 (부드러운 핑크노이즈 + 창밖 필터 + 미세한 숨결 LFO)
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = createPinkNoiseBuffer(ctx, 6);
    rainSrc.loop = true;

    const rainHP = ctx.createBiquadFilter();
    rainHP.type = 'highpass';
    rainHP.frequency.value = 260;

    const rainLP = ctx.createBiquadFilter();
    rainLP.type = 'lowpass';
    rainLP.frequency.value = 1450;

    const rainLfo = ctx.createOscillator();
    rainLfo.frequency.value = 0.085;
    const rainLfoDepth = ctx.createGain();
    rainLfoDepth.gain.value = 180;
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

    // 벽난로 장작불 저음 럼블 레이어
    const fireSrc = ctx.createBufferSource();
    fireSrc.buffer = createBrownNoiseBuffer(ctx, 6);
    fireSrc.loop = true;

    const fireLP = ctx.createBiquadFilter();
    fireLP.type = 'lowpass';
    fireLP.frequency.value = 140;

    fireGain = ctx.createGain();
    fireGain.gain.value = 0.0001;
    fireSrc.connect(fireLP);
    fireLP.connect(fireGain);
    fireGain.connect(comp);
    fireSrc.start();

    return ctx;
  }

  function playFeltNote(midi, when, vel = 0.16, dur = 3.2) {
    if (!ctx || !pianoBus || !state.playing || !state.piano) return;
    const freq = m2f(midi);

    // 노트별 음색 로우패스 (어택 시 살짝 열렸다 따뜻하게 닫힘 -> 펠트 피아노 질감)
    const flt = ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(Math.min(3200, freq * 4.2), when);
    flt.frequency.exponentialRampToValueAtTime(Math.max(240, freq * 1.45), when + Math.min(2.2, dur * 0.72));
    flt.Q.value = 0.65;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, when);
    env.gain.linearRampToValueAtTime(vel, when + 0.018);
    env.gain.exponentialRampToValueAtTime(vel * 0.34, when + dur * 0.42);
    env.gain.exponentialRampToValueAtTime(0.0001, when + dur);

    // 음높이에 따른 미세 스테레오 패닝 (저음 좌측, 고음 우측)
    let dest = pianoBus;
    if (typeof ctx.createStereoPanner === 'function') {
      const pan = ctx.createStereoPanner();
      pan.pan.value = Math.max(-0.35, Math.min(0.35, (midi - 60) / 48));
      env.connect(pan);
      pan.connect(pianoBus);
      dest = env;
    } else {
      env.connect(pianoBus);
      dest = env;
    }
    flt.connect(dest);

    // 1) 기본음 (따뜻한 사인파)
    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, when);
    const g1 = ctx.createGain();
    g1.gain.value = 0.78;
    osc1.connect(g1);
    g1.connect(flt);

    // 2) 아주 살짝 디튠된 삼각파 (어쿠스틱 공명감)
    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 1.0014, when);
    const g2 = ctx.createGain();
    g2.gain.value = 0.22;
    osc2.connect(g2);
    g2.connect(flt);

    // 3) 빠르게 감쇠하는 2배음 (부드러운 펠트 해머 터치감)
    const osc3 = ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(freq * 2, when);
    const g3 = ctx.createGain();
    g3.gain.setValueAtTime(0.14, when);
    g3.gain.exponentialRampToValueAtTime(0.001, when + Math.min(0.9, dur * 0.35));
    osc3.connect(g3);
    g3.connect(flt);

    const stopAt = when + dur + 0.06;
    osc1.start(when); osc1.stop(stopAt);
    osc2.start(when); osc2.stop(stopAt);
    osc3.start(when); osc3.stop(stopAt);
  }

  function schedulePianoBar() {
    if (!state.playing || !ctx) return;
    const prog = PROGRESSIONS[progIndex % PROGRESSIONS.length];
    const bar = prog[barIndex % prog.length];
    const now = ctx.currentTime + 0.06;
    const barSec = 4.4 + Math.random() * 0.55; // 여유롭고 숨 쉬는 듯한 루바토 템포

    if (state.piano) {
      // 왼손 베이스 + 따뜻한 코드 롤링
      playFeltNote(bar.bass, now, 0.145, barSec * 1.08);
      bar.chord.forEach((m, i) => {
        const roll = 0.055 * (i + 1) + Math.random() * 0.025;
        playFeltNote(m, now + roll, 0.082 - i * 0.006, barSec * 0.96);
      });

      // 중간 즈음 부드러운 아르페지오 터치 1~2음
      if (Math.random() > 0.25) {
        const midNote = bar.chord[Math.floor(Math.random() * bar.chord.length)];
        playFeltNote(midNote + 12, now + barSec * 0.48 + Math.random() * 0.12, 0.055, 2.8);
      }

      // 오른손 서정적인 겨울 멜로디 (여백이 많을수록 평화로움)
      const beats = [0.24, 0.56, 0.78];
      let lastMel = null;
      beats.forEach((ratio, idx) => {
        if (Math.random() < (idx === 1 ? 0.35 : 0.45)) return;
        const pool = bar.mel;
        let pick = pool[Math.floor(Math.random() * pool.length)];
        if (pick === lastMel && pool.length > 1) {
          pick = pool[(pool.indexOf(pick) + 1) % pool.length];
        }
        lastMel = pick;
        const t = now + barSec * ratio + (Math.random() * 0.08 - 0.04);
        playFeltNote(pick, t, 0.088 + Math.random() * 0.022, 2.7 + Math.random() * 1.1);
      });
    }

    barIndex++;
    if (barIndex >= prog.length) {
      barIndex = 0;
      progIndex = (progIndex + 1 + (Math.random() > 0.6 ? 1 : 0)) % PROGRESSIONS.length;
    }

    pianoTimer = setTimeout(schedulePianoBar, Math.round(barSec * 1000));
  }

  function scheduleFireCrackle() {
    if (!state.playing || !state.fire || !ctx || !fireGain) return;
    // 장작 탁탁거리는 아주 작고 자연스러운 파열음
    const len = Math.floor(ctx.sampleRate * 0.022);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1800 + Math.random() * 2600;
    bp.Q.value = 1.4;

    const g = ctx.createGain();
    g.gain.value = 0.045 + Math.random() * 0.08;

    src.connect(bp);
    bp.connect(g);
    g.connect(fireGain);
    src.start();

    fireCrackleTimer = setTimeout(scheduleFireCrackle, 240 + Math.random() * 1450);
  }

  function syncAudioLevels() {
    if (!ctx || !masterGain) return;
    const now = ctx.currentTime;
    const targetMaster = state.playing ? state.volume : 0.0001;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setTargetAtTime(targetMaster, now, state.playing ? 0.35 : 0.16);

    if (rainGain) {
      rainGain.gain.cancelScheduledValues(now);
      rainGain.gain.setTargetAtTime(state.playing && state.rain ? 0.28 : 0.0001, now, 0.3);
    }
    if (fireGain) {
      fireGain.gain.cancelScheduledValues(now);
      fireGain.gain.setTargetAtTime(state.playing && state.fire ? 0.24 : 0.0001, now, 0.3);
    }
  }

  async function startAudio() {
    const audioCtx = ensureAudioContext();
    if (!audioCtx) return;
    if (audioCtx.state === 'suspended') {
      try { await audioCtx.resume(); } catch (_) {}
    }
    // 세 레이어가 다 꺼져 있으면 피아노를 기본으로 켬
    if (!state.piano && !state.rain && !state.fire) {
      state.piano = true;
    }
    state.playing = true;
    syncAudioLevels();
    clearTimeout(pianoTimer);
    schedulePianoBar();
    clearTimeout(fireCrackleTimer);
    if (state.fire) scheduleFireCrackle();
    syncUi();
  }

  function stopAudio() {
    state.playing = false;
    clearTimeout(pianoTimer);
    clearTimeout(fireCrackleTimer);
    syncAudioLevels();
    syncUi();
  }

  function togglePlay() {
    if (state.playing) stopAudio();
    else startAudio();
  }

  function syncUi() {
    toggleBtn.classList.toggle('is-playing', state.playing);
    toggleBtn.setAttribute('aria-pressed', String(state.playing));
    if (playBtn) {
      playBtn.textContent = state.playing ? '일시정지' : '재생하기';
      playBtn.classList.toggle('is-playing', state.playing);
    }
    if (statusEl) {
      const activeNames = [
        state.piano ? '펠트 피아노' : '',
        state.rain ? '빗소리' : '',
        state.fire ? '벽난로' : ''
      ].filter(Boolean);
      statusEl.textContent = state.playing
        ? `재생 중 · ${activeNames.join(' + ') || '무음'}`
        : '겨울 책방 · 잔잔한 펠트 피아노';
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
      // 처음 누를 때 꺼져 있으면 바로 잔잔하게 재생 시작!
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
        clearTimeout(fireCrackleTimer);
        if (state.playing && state.fire) scheduleFireCrackle();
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
      syncAudioLevels();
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
    start: startAudio,
    stop: stopAudio,
    isPlaying: () => state.playing
  };
})();
