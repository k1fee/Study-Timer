// app.js - orchestrator: wires the modules to the UI and sets the scene on load.
const { PomodoroTimer } = timerModule;
const { syncTheme } = themeModule;
const { renderScene } = sceneModule;
const audio = audioModule;

// Backend URL: same origin when served by FastAPI (:8000), localhost:8000 for Live Server / double-clicked file.
// null = hosted online (GitHub Pages): skip the backend and let theme.js use Open-Meteo.
const isLocal = ['localhost', '127.0.0.1', ''].includes(location.hostname);
const API_BASE = !isLocal ? null : location.port === '8000' ? '' : 'http://localhost:8000';
const DEFAULT_CITY = 'Kutaisi';
const $ = (id) => document.getElementById(id);

// --- Timer ------------------------------------------------------------------
// body[data-state] drives every visual state in the CSS: idle | focus | paused | break
const timer = new PomodoroTimer({
  els: { clock: $('clock'), mode: $('mode'), bar: $('bar-fill') },
  onChange: (t) => {
    $('btn-toggle').textContent = t.running ? 'Pause' : 'Play';
    const started = t.remaining < t.total;
    document.body.dataset.state = t.running ? (t.mode === 'work' ? 'focus' : 'break')
                                            : started ? 'paused' : 'idle';
  },
  onComplete: () => audio.chime(),
});

// Tell the backend a new Focus session started. Failure is harmless; the timer works offline.
async function logSession() {
  if (API_BASE === null) return; // static hosting: nothing to log to
  try {
    const res = await fetch(`${API_BASE}/api/v1/session/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ goal: $('goal').value.trim(), duration_minutes: Math.round(timer.total / 60) }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
  } catch (err) {
    console.warn('Session not logged:', err);
  }
}

$('btn-toggle').addEventListener('click', () => {
  if (timer.running) return timer.pause();
  const fresh = timer.mode === 'work' && timer.remaining === timer.total;
  if (fresh) logSession(); // only on a full, untouched Focus block
  timer.play();            // flips data-state -> the UI fades out and the clock expands
  if (!audio.isPlaying()) audio.play().then(renderAudio).catch(console.warn); // ambient sound fades in
});
$('btn-reset').addEventListener('click', () => timer.reset());

// --- Audio ------------------------------------------------------------------
function renderAudio() {
  $('btn-audio').textContent = audio.isPlaying() ? `Playing ${audio.currentKind()}` : 'Ambient sound off';
}
$('btn-audio').addEventListener('click', async () => {
  if (audio.isPlaying()) audio.pause(); else await audio.play();
  renderAudio();
});
$('vol').addEventListener('input', (e) => audio.setVolume(e.target.value / 100));

// --- Environment ------------------------------------------------------------
async function loadScene(city) {
  const env = await syncTheme(API_BASE, city);
  $('env-condition').textContent = env.fallback
    ? 'Weather unavailable'
    : `${env.condition}, ${env.temp_c}°C`;
  if (!env.fallback) $('env-location').value = env.location;
  renderScene(env); // fallback has no condition/is_night -> defaults to a clear night
  audio.setSound(env.recommended_audio);
  renderAudio();
}
$('env-location').addEventListener('change', (e) => loadScene(e.target.value.trim() || DEFAULT_CITY));

loadScene(DEFAULT_CITY);
