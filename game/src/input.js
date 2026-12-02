// Sprout Hollow — mouse + keyboard input. Hit-testing uses the rects that
// render() returns, so a click always lands where the drawing says it does.

import { SEED_KEYS, TOOLS } from './config.js';
import { actOnPlot, buyFertilizer, buySeeds, endDay, refillCan, sellAll, sellHarvest } from './world.js';
import { sfx } from './audio.js';

function inside(p, r) {
  return p.x >= r.x && p.x < r.x + r.w && p.y >= r.y && p.y < r.y + r.h;
}

export function handleClick(state, point, rects, save) {
  if (!rects || state.over) return;
  if (inside(point, rects.endDay)) {
    endDay(state);
    sfx.day();
    save();
    return;
  }
  if (inside(point, rects.well)) {
    refillCan(state);
    sfx.water();
    save();
    return;
  }
  if (inside(point, rects.basket)) {
    const before = state.coins;
    sellHarvest(state);
    if (state.coins !== before) sfx.coin();
    save();
    return;
  }
  for (const t of rects.tools) {
    if (inside(point, t)) {
      state.tool = t.id;
      state.seedSel = null;
      save();
      return;
    }
  }
  for (const s of rects.seeds) {
    if (inside(point, s)) {
      buySeeds(state, s.id);
      sfx.coin();
      save();
      return;
    }
  }
  for (let i = 0; i < rects.plots.length; i++) {
    if (inside(point, rects.plots[i])) {
      const before = JSON.stringify(state.plots[i]);
      actOnPlot(state, i);
      if (JSON.stringify(state.plots[i]) !== before) {
        if (state.tool === 'can') sfx.water();
        else if (state.tool === 'hoe') sfx.till();
        else if (state.seedSel) sfx.plant();
        else if (state.tool === 'basket') sfx.harvest();
      }
      save();
      return;
    }
  }
}

export function handleKey(state, key, save) {
  const k = key.toLowerCase();
  if (k === ' ' || k === 'enter') {
    if (!state.over) { endDay(state); sfx.day(); save(); }
    return;
  }
  if (state.over) return;
  if (k === 's') { sellAll(state); sfx.coin(); save(); return; }
  if (k === 'f') { refillCan(state); sfx.water(); save(); return; }
  if (k === 'b') { buyFertilizer(state); sfx.coin(); save(); return; }
  if (k === 'h') {
    state.log.unshift('Help — 1–5 tools, 6/7/8/9/0/- seeds, Space end day, S sell all, F refill, B fertilizer.');
    if (state.log.length > 8) state.log.length = 8;
    save();
    return;
  }
  const tool = TOOLS.find((t) => t.key === key);
  if (tool) { state.tool = tool.id; state.seedSel = null; save(); return; }
  const seed = SEED_KEYS[key];
  if (seed) { state.seedSel = seed; state.tool = 'plant'; save(); }
}
