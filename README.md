# Deep Work

A calm, distraction-free Pomodoro timer that reacts to the weather outside. Start a session and the interface fades away until only the clock is left, with a live sky behind it and ambient sound underneath.

No frameworks, no build step, no API keys. Just HTML, CSS and JavaScript.

## Features

- **Pomodoro timer:** 25 minute focus blocks and 5 minute breaks, with a progress bar and the time in the browser tab title
- **Focus mode:** the UI dissolves and the clock grows to fill the screen while a session runs
- **Weather-aware themes:** the look changes with real weather for your city (clear day, clear night, overcast, storm)
- **Animated sky:** stars and moon, sun, drifting clouds, rain, snow and lightning, all drawn with plain CSS
- **Ambient sound:** rain or brown noise generated live with the Web Audio API, so there are no audio files to load
- **Session goal:** write down what you're working on before you start
- **Soft chime** when a focus or break block ends
- Responsive layout, keyboard focus styles and reduced-motion support

## Project structure

```
deep-work/
├── index.html      Page markup
├── style.css       Styling, weather themes and focus-mode transitions
├── timer.js        Pomodoro logic (PomodoroTimer class)
├── theme.js        Weather lookup and theme switching
├── audio.js        Ambient sound and chime (Web Audio API)
├── scene.js        Weather / time-of-day backdrop
├── app.js          Connects everything to the page
├── favicon.png     Browser tab icon
├── LICENSE
└── README.md
```

## Getting started

1. Download or clone this repository.
2. Open `index.html` in a modern browser.
3. Type your city in the top-right corner, write a goal, and press **Play**.

Weather comes from [Open-Meteo](https://open-meteo.com/), which needs no account or API key. If the weather can't be loaded, Deep Work falls back to a dark theme and keeps working. An internet connection is only needed for weather and the Google Fonts.

### Run online with GitHub Pages

1. Go to your repository **Settings -> Pages**.
2. Under **Branch**, choose `main` and `/ (root)`, then click **Save**.
3. After a minute, it will be live at `https://<your-username>.github.io/<repo-name>/`.

## Optional backend

When opened locally, `app.js` first tries a backend at `http://localhost:8000` and quietly falls back to Open-Meteo if there isn't one. A compatible backend provides:

- `GET /api/v1/environment?location=<city>` for weather and theme data
- `POST /api/v1/session/start` to log the start of a focus session

When hosted online (for example on GitHub Pages) the backend is skipped entirely.

## Tech

- Vanilla HTML, CSS and JavaScript
- CSS custom properties (registered with `@property`) for smooth theme transitions
- Web Audio API for sound
- Open-Meteo for weather data

## License

This project is **free to use and test**, but you may **not copy, modify, or redistribute it without permission**. See the [LICENSE](LICENSE) file for the full terms.

If you would like permission to use it beyond what the license allows, please get in touch through my GitHub profile.
