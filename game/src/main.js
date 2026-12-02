// Sprout Hollow — boot, render loop, input wiring, save.
// A ?shot= scenario starts fresh and never touches localStorage.

import { H, W, render } from './render.js';
import { handleClick, handleKey } from './input.js';
import { buildShotState, stagedMouse } from './shots.js';
import { newGame } from './world.js';

const SAVE_KEY = 'sprout-hollow-save-v1';
const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || '20261201') || 20261201;

let state;
let mouse = null;
let rects = null;

function save() {
  if (shotName) return; // staged screenshots never save
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // storage full or blocked: the game still plays
  }
}

function load() {
  if (shotName) return null;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.plots) || parsed.plots.length !== 18) return null;
    return parsed;
  } catch {
    return null;
  }
}

function freshState() {
  const s = buildShotState(shotName, seed);
  if (s) {
    mouse = stagedMouse(shotName);
    return s;
  }
  return load() || newGame(seed);
}

state = freshState();

function toCanvasCoords(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * W,
    y: ((e.clientY - r.top) / r.height) * H,
  };
}

canvas.addEventListener('mousemove', (e) => { mouse = toCanvasCoords(e); });
canvas.addEventListener('mouseleave', () => { mouse = shotName ? stagedMouse(shotName) : null; });
canvas.addEventListener('click', (e) => {
  const p = toCanvasCoords(e);
  mouse = p;
  handleClick(state, p, rects, save);
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'r' || e.key === 'R') {
    if (state.over) {
      state = newGame(seed);
      save();
    }
    return;
  }
  if (e.key === ' ' || e.key.startsWith('Arrow')) e.preventDefault();
  handleKey(state, e.key, save);
});

const newBtn = document.getElementById('new-game');
if (newBtn) {
  newBtn.addEventListener('click', () => {
    state = newGame(seed);
    save();
  });
}

function frame() {
  rects = render(ctx, state, mouse);
  if (statusEl) {
    statusEl.textContent = `Sprout Hollow, day ${state.day} of 28, ${state.coins} coins, festival goal ${state.earned} of 200.`;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
