// Sprout Hollow — state and rules only. No drawing, no DOM, no audio here.
// Every function is pure over the state object except the log helper.

import {
  APHID_CHANCE, APHID_DAMAGE, CAN_MAX, CROP_ORDER, CROPS, DAYS_PER_SEASON,
  FERTILIZER_PRICE, FESTIVAL_GOAL, ORDER_BONUS_MAX, ORDER_BONUS_MIN, ORDER_COUNT,
  ORDER_QTY_MAX, ORDER_QTY_MIN, PLOT_COUNT, RAIN_CHANCE, SEASONS, START_COINS,
  START_FERTILIZER, START_SEEDS, WEED_CHANCE, YEAR_DAYS,
} from './config.js';
import { makeRng } from './random.js';

export function seasonOfDay(day) {
  return SEASONS[Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON))];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function seasonFactor(cropId, day) {
  const season = seasonOfDay(day);
  if (season === 'Winter') return 0.5;
  return CROPS[cropId].season === season ? 1.5 : 1;
}

// Growth stages: 0 sprout, 1 growing, 2 buds, 3 mature (ripe at full growth).
export function growthStage(crop) {
  const frac = crop.growth / CROPS[crop.id].days;
  if (frac >= 1) return 3;
  if (frac >= 0.66) return 2;
  if (frac >= 0.33) return 1;
  return 0;
}

export function isRipe(crop) {
  return crop && crop.growth >= CROPS[crop.id].days;
}

export function newPlot() {
  return { tilled: false, watered: false, weed: false, crop: null };
}

export function newGame(seed = 20261201) {
  const rng = makeRng(seed);
  const state = {
    seed,
    day: 1,
    coins: START_COINS,
    earned: 0,
    can: CAN_MAX,
    fertilizer: START_FERTILIZER,
    seeds: { ...START_SEEDS },
    basket: {},
    plots: Array.from({ length: PLOT_COUNT }, () => newPlot()),
    orders: [],
    log: [],
    tool: 'hoe',
    seedSel: null,
    over: null,
    rained: false,
    rngState: seed,
  };
  state.orders = rollOrders(state, rng);
  log(state, 'Welcome to Sprout Hollow! Till a plot with the hoe, then plant a seed.');
  log(state, 'Goal: earn 200 coins by day 28 to win the Harvest Festival.');
  return state;
}

export function log(state, msg) {
  state.log.unshift(`Day ${state.day} — ${msg}`);
  if (state.log.length > 8) state.log.length = 8;
}

export function rollOrders(state, rng) {
  const orders = [];
  const used = new Set();
  while (orders.length < ORDER_COUNT) {
    const crop = rng.pick(CROP_ORDER);
    if (used.has(crop)) continue;
    used.add(crop);
    orders.push({
      crop,
      qty: rng.int(ORDER_QTY_MIN, ORDER_QTY_MAX),
      bonus: rng.int(ORDER_BONUS_MIN, ORDER_BONUS_MAX),
      done: false,
    });
  }
  return orders;
}

function rngFor(state) {
  // Advance the stored seed so overnight rolls differ day to day but stay
  // deterministic for a given starting seed.
  state.rngState = (state.rngState * 1103515245 + 12345) >>> 0;
  return makeRng(state.rngState);
}

export function basketCount(state) {
  return Object.values(state.basket).reduce((a, b) => a + b, 0);
}

export function checkOrders(state) {
  for (const order of state.orders) {
    if (order.done) continue;
    if ((state.basket[order.crop] || 0) >= order.qty) {
      state.basket[order.crop] -= order.qty;
      if (state.basket[order.crop] === 0) delete state.basket[order.crop];
      state.coins += order.bonus;
      state.earned += order.bonus;
      order.done = true;
      log(state, `Market order filled: ${order.qty}× ${CROPS[order.crop].name} → +${order.bonus}c bonus!`);
    }
  }
}

export function actOnPlot(state, index) {
  const plot = state.plots[index];
  if (!plot || state.over) return;
  const tool = state.tool;

  if (state.seedSel) {
    if (!plot.tilled) { log(state, 'Till the plot with the hoe first.'); return; }
    if (plot.crop || plot.weed) { log(state, 'That plot is occupied.'); return; }
    const id = state.seedSel;
    if ((state.seeds[id] || 0) <= 0) { log(state, `No ${CROPS[id].name} seeds left — buy more in the seed shop.`); return; }
    state.seeds[id] -= 1;
    plot.crop = { id, growth: 0 };
    plot.watered = false;
    log(state, `Planted ${CROPS[id].name}. Water it so it grows.`);
    return;
  }

  if (tool === 'hoe') {
    if (plot.weed) { plot.weed = false; log(state, 'Pulled a weed.'); return; }
    if (!plot.tilled) { plot.tilled = true; log(state, 'Tilled a plot. Ready for seeds.'); return; }
    log(state, 'Already tilled. Plant a seed (keys 6–0).');
    return;
  }
  if (tool === 'can') {
    if (!plot.tilled) { log(state, 'Nothing to water — till the plot first.'); return; }
    if (plot.watered) { log(state, 'Already watered today.'); return; }
    if (state.can <= 0) { log(state, 'The can is empty! Refill at the well (F).'); return; }
    state.can -= 1;
    plot.watered = true;
    log(state, 'Watered a plot.');
    return;
  }
  if (tool === 'basket') {
    if (plot.weed) { plot.weed = false; log(state, 'Pulled a weed.'); return; }
    if (plot.crop && isRipe(plot.crop)) {
      const id = plot.crop.id;
      state.basket[id] = (state.basket[id] || 0) + 1;
      plot.crop = null;
      log(state, `Harvested a ${CROPS[id].name}!`);
      checkOrders(state);
      return;
    }
    if (plot.crop) { log(state, `${CROPS[plot.crop.id].name} is not ripe yet.`); return; }
    log(state, 'Nothing to harvest here.');
    return;
  }
  if (tool === 'shovel') {
    if (!plot.tilled && !plot.crop && !plot.weed) { log(state, 'Nothing to clear.'); return; }
    plot.crop = null;
    plot.weed = false;
    plot.tilled = false;
    plot.watered = false;
    log(state, 'Cleared the plot back to grass.');
    return;
  }
  if (tool === 'fertilizer') {
    if (!plot.crop) { log(state, 'Fertilizer needs a growing crop.'); return; }
    if (state.fertilizer <= 0) { log(state, 'Out of fertilizer — press B to buy more (6c).'); return; }
    if (isRipe(plot.crop)) { log(state, 'That crop is already ripe.'); return; }
    state.fertilizer -= 1;
    plot.crop.growth = Math.min(CROPS[plot.crop.id].days, plot.crop.growth + 1);
    log(state, `Fed the ${CROPS[plot.crop.id].name} (+1 growth).`);
    return;
  }
}

export function buySeeds(state, cropId) {
  if (state.over) return;
  const crop = CROPS[cropId];
  if (state.coins < crop.seed) { log(state, `Not enough coins for ${crop.name} seeds (${crop.seed}c).`); return; }
  state.coins -= crop.seed;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  state.seedSel = cropId;
  state.tool = 'plant';
  log(state, `Bought 1 ${crop.name} seed for ${crop.seed}c. Click a tilled plot to plant it.`);
}

export function buyFertilizer(state) {
  if (state.over) return;
  if (state.coins < FERTILIZER_PRICE) { log(state, `Fertilizer costs ${FERTILIZER_PRICE}c.`); return; }
  state.coins -= FERTILIZER_PRICE;
  state.fertilizer += 1;
  log(state, `Bought fertilizer (${FERTILIZER_PRICE}c).`);
}

export function sellHarvest(state) {
  if (state.over) return;
  const ids = Object.keys(state.basket).filter((id) => state.basket[id] > 0);
  if (ids.length === 0) { log(state, 'The basket is empty — harvest something first.'); return; }
  // Sell the most valuable crop in the basket.
  ids.sort((a, b) => CROPS[b].sell - CROPS[a].sell);
  const id = ids[0];
  state.basket[id] -= 1;
  if (state.basket[id] === 0) delete state.basket[id];
  state.coins += CROPS[id].sell;
  state.earned += CROPS[id].sell;
  log(state, `Sold a ${CROPS[id].name} for ${CROPS[id].sell}c.`);
}

export function sellAll(state) {
  if (state.over) return;
  const ids = Object.keys(state.basket).filter((id) => state.basket[id] > 0);
  if (ids.length === 0) { log(state, 'The basket is empty — harvest something first.'); return; }
  let total = 0;
  let count = 0;
  for (const id of ids) {
    total += state.basket[id] * CROPS[id].sell;
    count += state.basket[id];
  }
  state.basket = {};
  state.coins += total;
  state.earned += total;
  log(state, `Sold ${count} crops for ${total}c!`);
}

export function refillCan(state) {
  if (state.over) return;
  if (state.can >= CAN_MAX) { log(state, 'The watering can is already full.'); return; }
  state.can = CAN_MAX;
  log(state, 'Refilled the watering can at the well.');
}

export function endDay(state) {
  if (state.over) return;
  const rng = rngFor(state);
  const season = seasonOfDay(state.day);
  const rain = rng.chance(RAIN_CHANCE[season]);
  state.rained = rain;

  for (const plot of state.plots) {
    if (plot.crop) {
      if (plot.watered) {
        plot.crop.growth = Math.min(
          CROPS[plot.crop.id].days,
          plot.crop.growth + seasonFactor(plot.crop.id, state.day),
        );
      }
      if (rng.chance(APHID_CHANCE)) {
        plot.crop.growth = Math.max(0, plot.crop.growth - APHID_DAMAGE);
        log(state, `Aphids nibbled a ${CROPS[plot.crop.id].name}!`);
      }
    } else if (plot.tilled && !plot.weed && rng.chance(WEED_CHANCE)) {
      plot.weed = true;
    }
    plot.watered = rain ? plot.tilled : false;
  }

  state.day += 1;
  if (rain) log(state, `Rain overnight watered every tilled plot.`);
  if (state.day > YEAR_DAYS) {
    const win = state.earned >= FESTIVAL_GOAL;
    state.over = {
      win,
      earned: state.earned,
      coins: state.coins,
      harvested: state.earned,
    };
    log(state, win
      ? 'Harvest Festival Champion! You earned 200+ coins!'
      : 'The festival ended — the 200-coin goal was not reached.');
    return;
  }
  state.orders = rollOrders(state, rng);
  log(state, `Day ${state.day} — ${seasonOfDay(state.day)}. New market orders are in!`);
}
