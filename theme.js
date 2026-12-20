// theme.js - maps weather to a CSS theme class on <body>.
// Data source order: FastAPI backend -> Open-Meteo (no API key, so it works anywhere) -> dark fallback.

const themeModule = (() => {
  const THEMES = ['clear-day', 'clear-night', 'overcast', 'moody-storm'];
  const FALLBACK_THEME = 'clear-night'; // default dark theme

  function applyTheme(command) {
    const theme = THEMES.includes(command) ? command : FALLBACK_THEME; // unknown command -> safe default
    document.body.classList.remove(...THEMES.map((t) => `theme-${t}`));
    document.body.classList.add(`theme-${theme}`);
  }

  async function getJson(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }

  // WMO weather code -> OpenWeather-style condition, so the rest of the app sees one format.
  function wmoCondition(code) {
    if (code >= 95) return 'Thunderstorm';
    if (code >= 85) return 'Snow';
    if (code >= 80) return 'Rain';
    if (code >= 71) return 'Snow';
    if (code >= 61) return 'Rain';
    if (code >= 51) return 'Drizzle';
    if (code >= 45) return 'Fog';
    return code >= 2 ? 'Clouds' : 'Clear';
  }

  async function fromOpenMeteo(city) {
    const geo = await getJson(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`);
    const place = geo.results?.[0];
    if (!place) throw new Error('City not found');
    const { current } = await getJson(
      `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,weather_code,is_day`);
    const condition = wmoCondition(current.weather_code);
    const is_night = !current.is_day;
    const stormy = ['Thunderstorm', 'Rain', 'Drizzle'].includes(condition);
    const theme_command = stormy ? 'moody-storm' : condition === 'Clear' ? (is_night ? 'clear-night' : 'clear-day') : 'overcast';
    return { location: place.name, condition, temp_c: Math.round(current.temperature_2m), is_night, theme_command,
             recommended_audio: stormy ? 'heavy_rain.mp3' : 'brown_noise.mp3', fallback: false };
  }

  /** Fetch the environment, apply its theme, and return the data. Never throws. apiBase === null means "no backend". */
  async function syncTheme(apiBase, city) {
    let env;
    try {
      if (apiBase === null) throw new Error('no backend');
      env = await getJson(`${apiBase}/api/v1/environment?location=${encodeURIComponent(city)}`);
      if (env.fallback) throw new Error('backend has no weather key');
    } catch {
      try {
        env = await fromOpenMeteo(city);
      } catch (err) {
        console.warn('No weather available, using dark fallback theme:', err);
        env = { location: city, condition: 'Unknown', theme_command: FALLBACK_THEME,
                recommended_audio: 'brown_noise.mp3', fallback: true };
      }
    }
    applyTheme(env.theme_command);
    return env;
  }

  return { applyTheme, syncTheme };
})();
