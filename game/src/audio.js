// audio.js — all sound is synthesized with the Web Audio API.
// No audio files, no fetch. The AudioContext is created only after the
// first user gesture (autoplay policy); every call fails soft if it is absent.
export function createAudio() {
  const api = {
    ctx: null,
    master: null,
    musicGain: null,
    sfxGain: null,
    crowdGain: null,
    noiseBuf: null,
    muted: false,
    musicTimer: null,
    musicStep: 0,
    musicOn: false,
  };

  function loadMuted() {
    try {
      return window.localStorage.getItem('kampung-cup-muted') === '1';
    } catch {
      return false;
    }
  }
  api.muted = loadMuted();

  function saveMuted() {
    try {
      window.localStorage.setItem('kampung-cup-muted', api.muted ? '1' : '0');
    } catch { /* storage may be unavailable — sound still works */ }
  }

  function makeNoise(ctx, seconds) {
    const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  function tone(freq, dur, type, gain, when, slideTo) {
    if (!api.ctx) return;
    const t0 = api.ctx.currentTime + (when || 0);
    const osc = api.ctx.createOscillator();
    const g = api.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g);
    g.connect(api.sfxGain);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noise(dur, filterType, freq, gain, when, sweepTo) {
    if (!api.ctx) return;
    const t0 = api.ctx.currentTime + (when || 0);
    const src = api.ctx.createBufferSource();
    src.buffer = api.noiseBuf;
    src.loop = true;
    const filter = api.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(freq, t0);
    if (sweepTo) filter.frequency.exponentialRampToValueAtTime(sweepTo, t0 + dur);
    filter.Q.value = 1.2;
    const g = api.ctx.createGain();
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(api.sfxGain);
    src.start(t0);
    src.stop(t0 + dur + 0.02);
  }

  api.ensure = function ensure() {
    if (api.ctx) {
      if (api.ctx.state === 'suspended') api.ctx.resume();
      return;
    }
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      api.ctx = new Ctx();
      api.master = api.ctx.createGain();
      api.master.gain.value = api.muted ? 0 : 1;
      api.master.connect(api.ctx.destination);
      api.musicGain = api.ctx.createGain();
      api.musicGain.gain.value = 0.12;
      api.musicGain.connect(api.master);
      api.sfxGain = api.ctx.createGain();
      api.sfxGain.gain.value = 0.9;
      api.sfxGain.connect(api.master);
      api.noiseBuf = makeNoise(api.ctx, 1);
      startCrowd();
      api.startMusic();
    } catch { /* no audio — the game still runs fully */ }
  };

  function startCrowd() {
    // Brown-noise ambience loop, very quiet, swells near either goal.
    const src = api.ctx.createBufferSource();
    src.buffer = api.noiseBuf;
    src.loop = true;
    const filter = api.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 500;
    api.crowdGain = api.ctx.createGain();
    api.crowdGain.gain.value = 0.045;
    src.connect(filter);
    filter.connect(api.crowdGain);
    api.crowdGain.connect(api.master);
    src.start();
  }

  api.setCrowd = function setCrowd(level) {
    if (!api.ctx || !api.crowdGain) return;
    api.crowdGain.gain.setTargetAtTime(0.04 + 0.09 * level, api.ctx.currentTime, 0.3);
  };

  api.setMuted = function setMuted(m) {
    api.muted = m;
    saveMuted();
    if (api.master) api.master.gain.value = m ? 0 : 1;
  };

  api.toggleMuted = function toggleMuted() {
    api.setMuted(!api.muted);
    return api.muted;
  };

  // A1 — kick thump, louder with shot power.
  api.kick = function kick(power) {
    tone(120, 0.12, 'sine', 0.4 + 0.4 * (power || 0.5), 0, 60);
    noise(0.05, 'lowpass', 800, 0.25, 0);
  };
  // A2 — short pass click.
  api.pass = function pass() { tone(800, 0.03, 'sine', 0.22, 0); };
  // A3 — metallic post ping.
  api.bounce = function bounce() {
    tone(1200, 0.15, 'triangle', 0.35, 0);
    tone(2400, 0.1, 'triangle', 0.15, 0);
  };
  // A4 — referee whistle: count short blasts, last one may be long.
  api.whistle = function whistle(count, longLast) {
    for (let i = 0; i < count; i++) {
      const last = i === count - 1;
      const dur = last && longLast ? 1.1 : 0.38;
      noise(dur, 'bandpass', 2200, 0.4, i * 0.55);
    }
  };
  // A5 — crowd cheer swell plus a few random fan whistles.
  api.cheer = function cheer() {
    noise(1.6, 'bandpass', 1200, 0.5, 0);
    for (let i = 0; i < 3; i++) {
      tone(1800 + Math.random() * 800, 0.2, 'sine', 0.06, 0.2 + i * 0.3);
    }
  };
  // A7 — UI click.
  api.click = function click() { tone(600, 0.04, 'square', 0.15, 0); };
  // A8 — goal horn: three-note brass fanfare.
  api.horn = function horn() {
    [261.6, 329.6, 392.0].forEach((f) => tone(f, 0.7, 'sawtooth', 0.12, 0));
    tone(523.3, 0.3, 'sawtooth', 0.12, 0.7);
  };
  // A9 — countdown beep; final beep is higher.
  api.beep = function beep(final) {
    tone(final ? 1320 : 880, final ? 0.25 : 0.12, 'sine', 0.28, 0);
  };
  // A11 — tackle swish (plus a small thump on success).
  api.tackle = function tackle(success) {
    noise(0.18, 'highpass', 400, 0.28, 0, 4000);
    if (success) tone(90, 0.08, 'sine', 0.3, 0.02);
  };

  // A10 — chiptune loop: C-major pentatonic lead (square) + triangle bass.
  // Melody: 16 eighth-note steps, tempo 112 BPM.
  const MELODY = [
    72, 0, 76, 79, 81, 79, 76, 0,
    74, 0, 76, 79, 76, 74, 72, 0,
  ];
  const BASS = [48, 48, 45, 43, 48, 48, 45, 43];
  function midiToFreq(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  api.startMusic = function startMusic() {
    if (!api.ctx || api.musicOn) return;
    api.musicOn = true;
    api.musicStep = 0;
    const stepDur = 60 / 112 / 2; // eighth note at 112 BPM
    api.musicTimer = window.setInterval(() => {
      if (!api.ctx || api.muted) return;
      const step = api.musicStep % 16;
      const lead = MELODY[step];
      if (lead) {
        const osc = api.ctx.createOscillator();
        const g = api.ctx.createGain();
        osc.type = 'square';
        osc.frequency.value = midiToFreq(lead);
        g.gain.setValueAtTime(0.05, api.ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, api.ctx.currentTime + stepDur * 0.9);
        osc.connect(g);
        g.connect(api.musicGain);
        osc.start();
        osc.stop(api.ctx.currentTime + stepDur);
      }
      if (step % 2 === 0) {
        const osc = api.ctx.createOscillator();
        const g = api.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = midiToFreq(BASS[(step / 2) | 0]);
        g.gain.setValueAtTime(0.09, api.ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, api.ctx.currentTime + stepDur * 1.8);
        osc.connect(g);
        g.connect(api.musicGain);
        osc.start();
        osc.stop(api.ctx.currentTime + stepDur * 2);
      }
      api.musicStep++;
    }, stepDur * 1000);
  };

  api.stopMusic = function stopMusic() {
    api.musicOn = false;
    if (api.musicTimer) {
      window.clearInterval(api.musicTimer);
      api.musicTimer = null;
    }
  };

  api.setMusicLevel = function setMusicLevel(level) {
    if (api.musicGain) api.musicGain.gain.setTargetAtTime(level, api.ctx.currentTime, 0.3);
  };

  return api;
}
