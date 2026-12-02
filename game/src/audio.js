// Sprout Hollow — tiny WebAudio synth. No audio files, no network.
// Every effect is a short oscillator blip; created lazily on first use so
// browsers that block audio before a gesture stay silent instead of erroring.

let ctx = null;

function ac() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq, dur, type = 'sine', vol = 0.08, when = 0) {
  const c = ac();
  if (!c) return;
  try {
    const t0 = c.currentTime + when;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  } catch {
    // Audio is decoration; never break the game.
  }
}

export const sfx = {
  plant() { tone(420, 0.12, 'triangle'); tone(560, 0.1, 'triangle', 0.06, 0.07); },
  water() { tone(300, 0.25, 'sine', 0.06); tone(240, 0.3, 'sine', 0.05, 0.08); },
  harvest() { tone(660, 0.1, 'triangle'); tone(880, 0.14, 'triangle', 0.08, 0.08); },
  coin() { tone(990, 0.09, 'sine', 0.08); tone(1320, 0.16, 'sine', 0.08, 0.08); },
  till() { tone(180, 0.12, 'square', 0.04); },
  error() { tone(160, 0.18, 'sawtooth', 0.05); },
  day() { tone(523, 0.12, 'triangle'); tone(659, 0.12, 'triangle', 0.07, 0.1); tone(784, 0.2, 'triangle', 0.07, 0.2); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.08, i * 0.13)); },
};
