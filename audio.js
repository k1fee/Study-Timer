// audio.js - ambient sound generated with the Web Audio API (no .mp3 files needed).
// 'rain'  = white noise through a band-pass filter
// 'brown' = low-passed random-walk noise (deep, steady hum)

const audioModule = (() => {
  let ctx, master, source;
  let kind = 'brown';
  let volume = 0.4;
  let playing = false;

  // Browsers block audio until a user gesture, so the context is created lazily on first Play.
  async function ensureContext() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);
    }
    await ctx.resume();
  }

  function noiseBuffer(type) {
    const length = ctx.sampleRate * 10; // 10s loop
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      if (type === 'brown') { last = (last + 0.02 * white) / 1.02; data[i] = last * 3.5; } // integrate white noise
      else data[i] = white;
    }
    return buffer;
  }

  function buildSource() {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(kind === 'rain' ? 'white' : 'brown');
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    if (kind === 'rain') { filter.type = 'bandpass'; filter.frequency.value = 1800; filter.Q.value = 0.35; }
    else { filter.type = 'lowpass'; filter.frequency.value = 500; }
    src.connect(filter).connect(master);
    src.start();
    return src;
  }

  const isPlaying = () => playing;
  const currentKind = () => (kind === 'rain' ? 'rain' : 'brown noise');

  async function play() {
    if (playing) return;
    await ensureContext();
    source = buildSource();
    playing = true;
    master.gain.setTargetAtTime(volume, ctx.currentTime, 0.4); // fade in
  }

  function pause() {
    if (!playing) return;
    playing = false;
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.3);      // fade out, then stop the source
    const old = source;
    setTimeout(() => old.stop(), 1500);
  }

  /** Pick the sound from the backend's recommended_audio filename (e.g. "heavy_rain.mp3"). */
  function setSound(file = '') {
    const next = /rain/i.test(file) ? 'rain' : 'brown';
    if (next === kind) return;
    kind = next;
    if (playing) { pause(); setTimeout(play, 400); }
  }

  function setVolume(v) { // v: 0..1
    volume = v;
    if (playing) master.gain.setTargetAtTime(volume, ctx.currentTime, 0.1);
  }

  /** Short soft bell when a Focus or Break block ends. */
  async function chime() {
    try {
      await ensureContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 660;
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.2);
    } catch (err) { console.warn('Chime failed:', err); }
  }

  return { isPlaying, currentKind, play, pause, setSound, setVolume, chime };
})();
