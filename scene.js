// scene.js - paints the weather / time-of-day backdrop into #scene.
// Everything is plain divs animated by CSS, so there are no assets to load.

const sceneModule = (() => {
  const scene = document.getElementById('scene');
  const rand = (a, b) => a + Math.random() * (b - a);
  let thunder;

  // Create a div and set its inline styles / custom properties.
  function add(cls, style = {}) {
    const el = document.createElement('div');
    el.className = cls;
    for (const [k, v] of Object.entries(style)) el.style.setProperty(k, v);
    scene.append(el);
    return el;
  }

  function renderScene({ condition = 'Clear', is_night = true } = {}) {
    clearInterval(thunder);
    scene.replaceChildren();

    const rain = ['Rain', 'Drizzle', 'Thunderstorm'].includes(condition);
    const snow = condition === 'Snow';
    const cloudy = rain || snow || ['Clouds', 'Mist', 'Fog', 'Haze', 'Smoke', 'Dust'].includes(condition);
    scene.dataset.tone = is_night || rain ? 'dark' : 'light'; // picks the cloud colour in CSS

    // Night sky: stars (fewer behind cloud) and a moon.
    if (is_night && !rain && !snow) {
      for (let i = 0; i < (cloudy ? 25 : 90); i++) {
        add('star', { left: `${rand(0, 100)}%`, top: `${rand(0, 75)}%`, '--s': `${rand(1, 3)}px`,
                      '--d': `${rand(2, 6)}s`, '--delay': `-${rand(0, 6)}s` });
      }
      add('moon');
    }
    // Day sky: sun, unless it's overcast.
    if (!is_night && !cloudy) add('sun');

    // Clouds drift across; added after the moon so they can pass in front of it.
    const clouds = rain || snow ? 7 : cloudy ? 6 : 2;
    for (let i = 0; i < clouds; i++) {
      add('cloud', { top: `${rand(0, 45)}%`, '--w': `${rand(220, 460)}px`,
                     '--d': `${rand(70, 140)}s`, '--delay': `-${rand(0, 140)}s` });
    }

    if (rain) {
      for (let i = 0; i < 90; i++) {
        add('drop', { left: `${rand(0, 100)}%`, '--len': `${rand(40, 90)}px`,
                      '--d': `${rand(0.5, 0.9)}s`, '--delay': `-${rand(0, 1)}s` });
      }
    }
    if (snow) {
      for (let i = 0; i < 60; i++) {
        add('flake', { left: `${rand(0, 100)}%`, '--s': `${rand(3, 7)}px`,
                       '--d': `${rand(7, 14)}s`, '--delay': `-${rand(0, 14)}s` });
      }
    }
    if (condition === 'Thunderstorm') {
      const flash = add('flash');
      thunder = setInterval(() => {
        if (Math.random() < 0.6) flash.animate(
          [{ opacity: 0 }, { opacity: 0.5 }, { opacity: 0 }, { opacity: 0.3 }, { opacity: 0 }], { duration: 700 });
      }, 6000);
    }
  }

  return { renderScene };
})();
