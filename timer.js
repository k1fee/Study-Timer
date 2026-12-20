// timer.js - Pomodoro logic. Renders the clock, progress bar and tab title itself.

const timerModule = (() => {
  const DURATIONS = { work: 25 * 60, break: 5 * 60 }; // seconds

  const formatTime = (s) =>
    `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  class PomodoroTimer {
    /**
     * @param els        { clock, mode, bar } DOM elements to update
     * @param onChange   called after every render (app.js uses it to relabel buttons)
     * @param onComplete called with the mode that just finished ('work' | 'break')
     */
    constructor({ els, onChange = () => {}, onComplete = () => {} }) {
      Object.assign(this, { els, onChange, onComplete });
      this.mode = 'work';
      this.remaining = DURATIONS.work;
      this.running = false;
      this._endsAt = 0;      // wall-clock target in ms. Using it (not a counter) prevents drift in throttled background tabs.
      this._interval = null;
      this._render();
    }

    get total() { return DURATIONS[this.mode]; }

    play() {
      if (this.running) return;
      this.running = true;
      this._endsAt = Date.now() + this.remaining * 1000;
      this._interval = setInterval(() => this._tick(), 250);
      this._render();
    }

    pause() {
      if (!this.running) return;
      this._sync();
      this._stop();
      this._render();
    }

    reset() {
      this._stop();
      this.remaining = this.total;
      this._render();
    }

    _setMode(mode) {
      this._stop();
      this.mode = mode;
      this.remaining = DURATIONS[mode];
      this._render();
    }

    _stop() { this.running = false; clearInterval(this._interval); }
    _sync() { this.remaining = Math.max(0, Math.ceil((this._endsAt - Date.now()) / 1000)); }

    _tick() {
      this._sync();
      if (this.remaining > 0) return this._render();
      // Finished: switch work <-> break and wait for the user to press Play.
      const finished = this.mode;
      this._setMode(finished === 'work' ? 'break' : 'work');
      this.onComplete(finished);
    }

    _render() {
      const time = formatTime(this.remaining);
      const label = this.mode === 'work' ? 'Focus' : 'Break';
      this.els.clock.textContent = time;
      this.els.mode.textContent = label;
      this.els.bar.style.transform = `scaleX(${1 - this.remaining / this.total})`;
      document.title = `${time} ${label}`;
      this.onChange(this);
    }
  }

  return { formatTime, PomodoroTimer };
})();
