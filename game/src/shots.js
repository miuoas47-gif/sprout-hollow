// Sprout Hollow — the four staged ?shot= scenarios. Each is built only from
// the game's own rules: a fresh game, then plots/crops/coins set through the
// same fields world.js owns. No save is written in shot mode (see main.js).

import { CROPS } from './config.js';
import { log, newGame } from './world.js';

function setPlot(state, index, cropId, growth, watered = true) {
  const plot = state.plots[index];
  plot.tilled = true;
  plot.watered = watered;
  plot.weed = false;
  plot.crop = cropId ? { id: cropId, growth } : null;
}

function setBasket(state, items) {
  state.basket = { ...items };
}

function setOrders(state, orders) {
  state.orders = orders.map((o) => ({ ...o, done: false }));
}

export function applyShot(state, name) {
  if (name === 'cover') {
    state.day = 10; // Summer, day 3 of the season
    state.coins = 87;
    state.earned = 63;
    state.can = 5;
    state.tool = 'can';
    state.seedSel = null;
    // All beds full at mixed stages: sprouts, growing, buds, ripe.
    const plan = [
      ['carrot', 2], ['lettuce', 0.4], ['strawberry', 1.6], ['sunflower', 2.4], ['tomato', 3.9], ['pumpkin', 2.2],
      ['lettuce', 2], ['carrot', 0.8], ['tomato', 1.2], ['strawberry', 3], ['pumpkin', 4.1], ['sunflower', 0.5],
      ['sunflower', 3], ['tomato', 4], ['carrot', 1.1], ['pumpkin', 0.6], ['lettuce', 1.4], ['strawberry', 2.2],
    ];
    plan.forEach(([id, growth], i) => setPlot(state, i, id, growth, i % 3 !== 0));
    setBasket(state, { carrot: 2, lettuce: 2, strawberry: 1, tomato: 1 });
    setOrders(state, [
      { crop: 'tomato', qty: 3, bonus: 6 },
      { crop: 'lettuce', qty: 2, bonus: 4 },
      { crop: 'carrot', qty: 4, bonus: 7 },
    ]);
    state.seeds = { carrot: 2, lettuce: 2, strawberry: 1, sunflower: 3, tomato: 1, pumpkin: 2 };
    log(state, 'Summer morning — the beds are full and the can is in hand.');
    return true;
  }
  if (name === 'spring') {
    state.day = 2; // Spring, day 2
    state.coins = 24;
    state.earned = 0;
    state.can = 8;
    state.tool = 'plant';
    state.seedSel = 'lettuce';
    setPlot(state, 0, 'lettuce', 0.3, true);
    setPlot(state, 1, 'lettuce', 0.3, true);
    setPlot(state, 2, 'carrot', 0.2, true);
    setPlot(state, 3, 'strawberry', 0.2, false);
    setPlot(state, 6, 'lettuce', 0.3, true);
    setPlot(state, 7, 'carrot', 0.2, true);
    state.plots[4].tilled = true;
    state.plots[4].weed = true;
    state.plots[5].tilled = true;
    setBasket(state, {});
    setOrders(state, [
      { crop: 'lettuce', qty: 3, bonus: 4 },
      { crop: 'carrot', qty: 2, bonus: 5 },
      { crop: 'strawberry', qty: 2, bonus: 8 },
    ]);
    log(state, 'First sprouts are up! A weed snuck into bed one.');
    return true;
  }
  if (name === 'harvest') {
    state.day = 19; // Autumn, day 5 of the season
    state.coins = 168;
    state.earned = 144;
    state.can = 3;
    state.tool = 'basket';
    state.seedSel = null;
    const plan = [
      ['pumpkin', 5], ['tomato', 4], ['pumpkin', 5], ['carrot', 2], ['tomato', 4], ['pumpkin', 4.6],
      ['tomato', 4], ['pumpkin', 5], ['carrot', 1.4], ['lettuce', 2], ['tomato', 3.2], ['pumpkin', 5],
      ['carrot', 2], ['lettuce', 1.2], ['pumpkin', 5], ['tomato', 4], ['sunflower', 2.6], ['pumpkin', 3.8],
    ];
    plan.forEach(([id, growth], i) => setPlot(state, i, id, growth, i % 4 !== 0));
    setBasket(state, { pumpkin: 5, tomato: 4, carrot: 3, lettuce: 2 });
    setOrders(state, [
      { crop: 'pumpkin', qty: 3, bonus: 8, done: true },
      { crop: 'tomato', qty: 4, bonus: 6 },
      { crop: 'carrot', qty: 2, bonus: 4 },
    ]);
    state.orders[0].done = true;
    log(state, 'Autumn harvest! The pumpkins are ripe — pick them before the frost.');
    return true;
  }
  if (name === 'festival') {
    state.day = 28;
    state.coins = 214;
    state.earned = 214;
    state.can = 8;
    state.tool = 'basket';
    state.seedSel = null;
    const plan = [
      ['pumpkin', 5], ['sunflower', 3], ['tomato', 4], ['carrot', 2], ['strawberry', 3], ['lettuce', 2],
      ['lettuce', 2], ['carrot', 2], ['sunflower', 3], ['tomato', 4], ['pumpkin', 5], ['strawberry', 3],
      ['carrot', 2], ['lettuce', 2], ['tomato', 4], ['pumpkin', 5], ['sunflower', 3], ['carrot', 2],
    ];
    plan.forEach(([id, growth], i) => setPlot(state, i, id, growth, false));
    setBasket(state, { pumpkin: 2, tomato: 2, carrot: 1, lettuce: 1 });
    setOrders(state, [
      { crop: 'pumpkin', qty: 3, bonus: 8, done: true },
      { crop: 'tomato', qty: 4, bonus: 6, done: true },
      { crop: 'lettuce', qty: 2, bonus: 4, done: true },
    ]);
    state.orders.forEach((o) => { o.done = true; });
    state.over = { win: true, earned: 214, coins: 214, harvested: 214 };
    log(state, 'Harvest Festival Champion! You earned 200+ coins!');
    return true;
  }
  return false;
}

// Where the staged cursor sits for each screenshot (canvas coordinates),
// so the watering can / tooltip show in the frame.
export function stagedMouse(name) {
  if (name === 'cover') return { x: 320, y: 300 }; // over a mid-bed plot, can in hand
  if (name === 'spring') return { x: 150, y: 200 }; // over a fresh sprout
  if (name === 'harvest') return { x: 90, y: 180 }; // over a ripe pumpkin
  if (name === 'festival') return { x: 640, y: 480 };
  return null;
}

export function buildShotState(name, seed = 20261201) {
  const state = newGame(seed);
  return applyShot(state, name) ? state : null;
}

export { CROPS };
