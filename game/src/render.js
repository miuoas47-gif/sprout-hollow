// Sprout Hollow — all canvas drawing. Returns the clickable rects the input
// layer uses, so hit-testing and drawing never drift apart.

import {
  CAN_MAX, CROP_ORDER, CROPS, DAYS_PER_SEASON, FESTIVAL_GOAL,
  PLOTS_PER_BED, SEASON_COLORS, SEASONS, TOOLS, YEAR_DAYS,
} from './config.js';
import { basketCount, dayInSeason, growthStage, isRipe, seasonOfDay } from './world.js';

export const W = 1280;
export const H = 720;

const L = {
  topBar: { x: 0, y: 0, w: 1280, h: 46 },
  calendar: { x: 16, y: 52, w: 1248, h: 34 },
  garden: { x: 16, y: 96, w: 784, h: 380 },
  plotW: 118, plotH: 112, plotGapX: 7, plotGapY: 14,
  well: { x: 24, y: 486, w: 150, h: 76 },
  endDay: { x: 636, y: 490, w: 156, h: 52 },
  journal: { x: 24, y: 576, w: 768, h: 136 },
  panel: { x: 816, y: 96, w: 448, h: 616 },
  toolBelt: { x: 816, y: 96, w: 448, h: 124 },
  seedShop: { x: 816, y: 228, w: 448, h: 212 },
  basket: { x: 816, y: 448, w: 448, h: 92 },
  orders: { x: 816, y: 548, w: 448, h: 138 },
};

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function plotRect(bed, col) {
  return {
    x: L.garden.x + 8 + col * (L.plotW + L.plotGapX),
    y: L.garden.y + 4 + bed * (L.plotH + L.plotGapY),
    w: L.plotW,
    h: L.plotH,
  };
}

export function drawSky(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#bfe3ff');
  g.addColorStop(0.55, '#cfeec2');
  g.addColorStop(1, '#9ccb7e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // soft sun
  ctx.fillStyle = 'rgba(255, 236, 140, 0.9)';
  ctx.beginPath();
  ctx.arc(1210, 26, 18, 0, Math.PI * 2);
  ctx.fill();
  // distant hills
  ctx.fillStyle = '#8fbf6f';
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.quadraticCurveTo(320, 420, 640, 462);
  ctx.quadraticCurveTo(960, 500, 1280, 440);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
}

function drawLeaf(ctx, x, y, size, color, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -size * 0.55, size * 0.32, size * 0.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawCrop(ctx, crop, cx, cy, size) {
  const def = CROPS[crop.id];
  const stage = growthStage(crop);
  const s = size;
  if (stage === 0) {
    drawLeaf(ctx, cx - 4, cy, s * 0.32, def.sprout, -0.5);
    drawLeaf(ctx, cx + 4, cy, s * 0.32, def.sprout, 0.5);
    return;
  }
  if (stage === 1) {
    ctx.strokeStyle = def.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy + s * 0.3);
    ctx.lineTo(cx, cy - s * 0.25);
    ctx.stroke();
    drawLeaf(ctx, cx - 7, cy - s * 0.1, s * 0.4, def.leaf, -0.7);
    drawLeaf(ctx, cx + 7, cy - s * 0.1, s * 0.4, def.leaf, 0.7);
    drawLeaf(ctx, cx, cy - s * 0.3, s * 0.36, def.leaf, 0);
    return;
  }
  if (stage === 2) {
    ctx.strokeStyle = def.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy + s * 0.35);
    ctx.lineTo(cx, cy - s * 0.3);
    ctx.stroke();
    drawLeaf(ctx, cx - 9, cy, s * 0.42, def.leaf, -0.8);
    drawLeaf(ctx, cx + 9, cy, s * 0.42, def.leaf, 0.8);
    ctx.fillStyle = def.fruit;
    for (const [dx, dy] of [[-6, -s * 0.32], [5, -s * 0.38], [0, -s * 0.22]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, cy + dy, s * 0.1, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  // stage 3 — mature, fruit on show
  ctx.strokeStyle = def.leaf;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.35);
  ctx.lineTo(cx, cy - s * 0.2);
  ctx.stroke();
  drawLeaf(ctx, cx - 11, cy - s * 0.05, s * 0.45, def.leaf, -0.9);
  drawLeaf(ctx, cx + 11, cy - s * 0.05, s * 0.45, def.leaf, 0.9);
  ctx.fillStyle = def.fruit;
  if (def.shape === 'root') {
    ctx.beginPath();
    ctx.moveTo(cx - 9, cy + s * 0.1);
    ctx.lineTo(cx + 9, cy + s * 0.1);
    ctx.lineTo(cx, cy + s * 0.42);
    ctx.closePath();
    ctx.fill();
  } else if (def.shape === 'leaf') {
    ctx.beginPath();
    ctx.ellipse(cx, cy + s * 0.1, s * 0.42, s * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(cx - 5, cy, s * 0.2, s * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (def.shape === 'flower') {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * s * 0.3, cy - s * 0.1 + Math.sin(a) * s * 0.3, s * 0.14, s * 0.1, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#7a4a12';
    ctx.beginPath();
    ctx.arc(cx, cy - s * 0.1, s * 0.18, 0, Math.PI * 2);
    ctx.fill();
  } else if (def.shape === 'round') {
    ctx.beginPath();
    ctx.ellipse(cx, cy + s * 0.12, s * 0.4, s * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b45a12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - s * 0.15);
    ctx.quadraticCurveTo(cx + 4, cy + s * 0.05, cx, cy + s * 0.4);
    ctx.stroke();
  } else {
    for (const [dx, dy, r] of [[-8, 0, 0.2], [8, -4, 0.22], [0, 8, 0.19]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, cy + dy, s * r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawWeed(ctx, x, y, w, h) {
  ctx.strokeStyle = '#2e7d32';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  const cx = x + w / 2;
  const cy = y + h / 2 + 8;
  for (const [dx, bend, len] of [[-16, -8, 34], [-6, 2, 42], [4, -4, 38], [14, 6, 32]]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx, cy + 10);
    ctx.quadraticCurveTo(cx + dx + bend, cy - len * 0.5, cx + dx + bend * 1.6, cy - len);
    ctx.stroke();
  }
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('weed', x + 6, y + 18);
}

export function drawPlot(ctx, plot, bed, col, hovered) {
  const r = plotRect(bed, col);
  ctx.save();
  if (!plot.tilled) {
    ctx.fillStyle = '#79b657';
    rr(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.ellipse(r.x + 18 + i * 20, r.y + 22 + ((i * 37) % 60), 5, 9, 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = plot.watered ? '#5a3d24' : '#8a6a45';
    rr(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(r.x + 8, r.y + (r.h / 4) * i);
      ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 4) * i);
      ctx.stroke();
    }
    if (plot.watered) {
      ctx.fillStyle = 'rgba(120,180,255,0.25)';
      rr(ctx, r.x + 4, r.y + 4, r.w - 8, r.h - 8, 8);
      ctx.fill();
    }
  }
  if (plot.weed) drawWeed(ctx, r.x, r.y, r.w, r.h);
  if (plot.crop) {
    drawCrop(ctx, plot.crop, r.x + r.w / 2, r.y + r.h / 2 + 6, 44);
    const def = CROPS[plot.crop.id];
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    rr(ctx, r.x + 6, r.y + r.h - 24, 108, 18, 5);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'left';
    const prog = `${Math.min(def.days, Math.floor(plot.crop.growth))}/${def.days}d`;
    ctx.fillText(`${def.name} ${isRipe(plot.crop) ? '· RIPE' : '· ' + prog}`, r.x + 10, r.y + r.h - 11);
    if (isRipe(plot.crop)) {
      ctx.fillStyle = '#ffd93b';
      ctx.beginPath();
      ctx.arc(r.x + r.w - 16, r.y + 16, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7a4a12';
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', r.x + r.w - 16, r.y + 21);
      ctx.textAlign = 'left';
    }
  } else if (plot.tilled && !plot.weed) {
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = '11px sans-serif';
    ctx.fillText('empty · tilled', r.x + 8, r.y + r.h - 10);
  }
  if (hovered) {
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    rr(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 12);
    ctx.stroke();
  }
  ctx.restore();
  return r;
}

export function drawWell(ctx) {
  const r = L.well;
  ctx.save();
  ctx.fillStyle = '#8a6a45';
  rr(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.fillStyle = '#3f6d8e';
  ctx.beginPath();
  ctx.ellipse(r.x + r.w / 2, r.y + 46, 44, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6fa8c9';
  ctx.beginPath();
  ctx.ellipse(r.x + r.w / 2, r.y + 44, 36, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a3d24';
  ctx.fillRect(r.x + 8, r.y + 6, 8, 40);
  ctx.fillRect(r.x + r.w - 16, r.y + 6, 8, 40);
  ctx.fillStyle = '#a33b2e';
  ctx.beginPath();
  ctx.moveTo(r.x + 4, r.y + 12);
  ctx.lineTo(r.x + r.w - 4, r.y + 12);
  ctx.lineTo(r.x + r.w / 2, r.y - 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WELL · refill (F)', r.x + r.w / 2, r.y + r.h - 6);
  ctx.textAlign = 'left';
  ctx.restore();
}

export function drawWateringCan(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#3f7fb5';
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-14, -22, 8, 12);
  ctx.strokeStyle = '#3f7fb5';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(18, -4);
  ctx.quadraticCurveTo(38, -14, 42, 4);
  ctx.stroke();
  ctx.strokeStyle = '#2c5a82';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-24, -8, 10, Math.PI * 0.4, Math.PI * 1.4);
  ctx.stroke();
  ctx.fillStyle = '#7fb3d5';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(44 + i * 3, 10 + i * 6, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawTopBar(ctx, state) {
  const r = L.topBar;
  ctx.save();
  ctx.fillStyle = 'rgba(30, 60, 30, 0.85)';
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('🌱 Sprout Hollow', 16, 30);
  const season = seasonOfDay(state.day);
  ctx.font = '16px sans-serif';
  ctx.fillText(`${season} · Day ${state.day} of ${YEAR_DAYS}`, 260, 29);
  ctx.fillText(`🪙 ${state.coins} coins`, 470, 29);
  // festival progress
  const px = 640;
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, px, 14, 300, 18, 9);
  ctx.fill();
  ctx.fillStyle = '#ffd93b';
  const frac = Math.min(1, state.earned / FESTIVAL_GOAL);
  if (frac > 0) {
    rr(ctx, px, 14, 300 * frac, 18, 9);
    ctx.fill();
  }
  ctx.fillStyle = '#fff';
  ctx.font = '13px sans-serif';
  ctx.fillText(`Festival goal ${state.earned}/${FESTIVAL_GOAL}c`, px + 310, 28);
  ctx.fillText(state.over ? (state.over.win ? '🏆 Champion!' : 'Festival over') : `Day ${dayInSeason(state.day)}/${DAYS_PER_SEASON} ${season}`, 1080, 29);
  ctx.restore();
}

export function drawCalendar(ctx, state) {
  const r = L.calendar;
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  rr(ctx, r.x, r.y, r.w, r.h, 8);
  ctx.fill();
  const cellW = 36;
  const x0 = r.x + 8;
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  for (let d = 1; d <= YEAR_DAYS; d++) {
    const x = x0 + (d - 1) * cellW;
    const season = seasonOfDay(d);
    ctx.fillStyle = d === state.day ? '#e8734a' : SEASON_COLORS[season];
    rr(ctx, x, r.y + 5, cellW - 4, 24, 4);
    ctx.fill();
    ctx.fillStyle = d === state.day ? '#fff' : '#23401c';
    ctx.fillText(String(d), x + (cellW - 4) / 2, r.y + 21);
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = '#23401c';
  ctx.font = '11px sans-serif';
  let lx = x0 + YEAR_DAYS * cellW + 10;
  for (const s of SEASONS) {
    ctx.fillStyle = SEASON_COLORS[s];
    ctx.fillRect(lx, r.y + 10, 12, 12);
    ctx.fillStyle = '#23401c';
    ctx.fillText(s, lx + 15, r.y + 21);
    lx += 54;
  }
  ctx.restore();
}

export function drawToolBelt(ctx, state) {
  const r = L.toolBelt;
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  rr(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.fillStyle = '#23401c';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('Tool belt', r.x + 12, r.y + 22);
  const rects = [];
  const tw = 82;
  const th = 64;
  const icons = { hoe: '⛏️', can: '🚿', basket: '🧺', shovel: '🪏', fertilizer: '🌿' };
  TOOLS.forEach((tool, i) => {
    const x = r.x + 10 + i * (tw + 6);
    const y = r.y + 30;
    const active = state.tool === tool.id && !state.seedSel;
    ctx.fillStyle = active ? '#ffd93b' : '#eef3e6';
    rr(ctx, x, y, tw, th, 8);
    ctx.fill();
    ctx.strokeStyle = active ? '#b45a12' : '#b9c9a8';
    ctx.lineWidth = active ? 3 : 1;
    rr(ctx, x, y, tw, th, 8);
    ctx.stroke();
    ctx.font = '22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(icons[tool.id], x + tw / 2, y + 30);
    ctx.fillStyle = '#23401c';
    ctx.font = '11px sans-serif';
    ctx.fillText(tool.name, x + tw / 2, y + 48);
    ctx.fillStyle = '#6b7d5a';
    ctx.font = '10px sans-serif';
    ctx.fillText(`key ${tool.key}`, x + tw / 2, y + 60);
    ctx.textAlign = 'left';
    rects.push({ id: tool.id, x, y, w: tw, h: th });
  });
  // can water level
  ctx.fillStyle = '#23401c';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText(`Watering can: ${state.can}/${CAN_MAX}`, r.x + 12, r.y + 116);
  ctx.fillStyle = '#cfe0ea';
  rr(ctx, r.x + 170, r.y + 104, 160, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#3f7fb5';
  if (state.can > 0) {
    rr(ctx, r.x + 170, r.y + 104, 160 * (state.can / CAN_MAX), 12, 6);
    ctx.fill();
  }
  ctx.fillStyle = '#6b7d5a';
  ctx.font = '11px sans-serif';
  ctx.fillText('Refill at well (F)', r.x + 340, r.y + 116);
  ctx.restore();
  return rects;
}

export function drawSeedShop(ctx, state) {
  const r = L.seedShop;
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  rr(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.fillStyle = '#23401c';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('Seed shop — click to buy & plant  ·  fertilizer: ' + state.fertilizer + ' (B buys, 6c)', r.x + 12, r.y + 22);
  const rects = [];
  const rowH = 30;
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const y = r.y + 30 + i * rowH;
    const selected = state.seedSel === id;
    ctx.fillStyle = selected ? '#fff3c4' : (i % 2 ? '#f4f8ee' : '#ffffff');
    rr(ctx, r.x + 8, y, r.w - 16, rowH - 4, 6);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#b45a12';
      ctx.lineWidth = 2;
      rr(ctx, r.x + 8, y, r.w - 16, rowH - 4, 6);
      ctx.stroke();
    }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(r.x + 26, y + 13, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#23401c';
    ctx.font = '13px sans-serif';
    ctx.fillText(`${crop.name}`, r.x + 42, y + 17);
    ctx.fillStyle = '#6b7d5a';
    ctx.font = '12px sans-serif';
    ctx.fillText(`${crop.days}d · ${crop.season}`, r.x + 150, y + 17);
    ctx.fillText(`seed ${crop.seed}c · sells ${crop.sell}c`, r.x + 260, y + 17);
    ctx.fillStyle = '#23401c';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(`×${state.seeds[id] || 0}`, r.x + 400, y + 17);
    rects.push({ id, x: r.x + 8, y, w: r.w - 16, h: rowH - 4 });
  });
  ctx.restore();
  return rects;
}

export function drawBasketAndOrders(ctx, state) {
  const rb = L.basket;
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  rr(ctx, rb.x, rb.y, rb.w, rb.h, 10);
  ctx.fill();
  ctx.fillStyle = '#23401c';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText(`Harvest basket — ${basketCount(state)} crops (click to sell one · S sells all)`, rb.x + 12, rb.y + 22);
  const ids = Object.keys(state.basket).filter((id) => state.basket[id] > 0);
  if (ids.length === 0) {
    ctx.fillStyle = '#6b7d5a';
    ctx.font = '12px sans-serif';
    ctx.fillText('Empty — harvest ripe crops with the basket tool.', rb.x + 12, rb.y + 52);
  } else {
    let x = rb.x + 14;
    ctx.font = '13px sans-serif';
    for (const id of ids) {
      ctx.fillStyle = CROPS[id].fruit;
      ctx.beginPath();
      ctx.arc(x + 8, rb.y + 50, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#23401c';
      ctx.fillText(`${CROPS[id].name} ×${state.basket[id]}`, x + 20, rb.y + 55);
      x += 20 + ctx.measureText(`${CROPS[id].name} ×${state.basket[id]}`).width + 18;
    }
  }
  const ro = L.orders;
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  rr(ctx, ro.x, ro.y, ro.w, ro.h, 10);
  ctx.fill();
  ctx.fillStyle = '#23401c';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('Market orders — fill automatically at harvest', ro.x + 12, ro.y + 22);
  state.orders.forEach((order, i) => {
    const y = ro.y + 44 + i * 28;
    ctx.fillStyle = order.done ? '#9db894' : '#23401c';
    ctx.font = '13px sans-serif';
    ctx.fillText(
      order.done ? `✓ ${order.qty}× ${CROPS[order.crop].name} — done (+${order.bonus}c)` : `${order.qty}× ${CROPS[order.crop].name} → +${order.bonus}c bonus`,
      ro.x + 14, y,
    );
    if (!order.done) {
      const have = state.basket[order.crop] || 0;
      ctx.fillStyle = have >= order.qty ? '#2f8f3a' : '#6b7d5a';
      ctx.fillText(`have ${have}/${order.qty}`, ro.x + 330, y);
    }
  });
  ctx.restore();
  return { x: rb.x, y: rb.y, w: rb.w, h: rb.h };
}

export function drawJournal(ctx, state) {
  const r = L.journal;
  ctx.save();
  ctx.fillStyle = 'rgba(20, 40, 20, 0.82)';
  rr(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.fillStyle = '#ffd93b';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('📖 Garden journal', r.x + 12, r.y + 20);
  ctx.fillStyle = '#e8f3e0';
  ctx.font = '12px sans-serif';
  state.log.slice(0, 5).forEach((line, i) => {
    ctx.fillText(line.slice(0, 95), r.x + 12, r.y + 42 + i * 18);
  });
  ctx.fillStyle = '#9db894';
  ctx.font = '11px sans-serif';
  ctx.fillText('Keys: 1–5 tools · 6 7 8 9 0 - seeds · Space end day · S sell all · F refill · B fertilizer · H help', r.x + 12, r.y + r.h - 10);
  ctx.restore();
}

export function drawEndDayButton(ctx, state) {
  const r = L.endDay;
  ctx.save();
  ctx.fillStyle = state.over ? '#9db894' : '#2f8f3a';
  rr(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.over ? 'Year over' : 'End Day ⏎', r.x + r.w / 2, r.y + 26);
  ctx.font = '12px sans-serif';
  ctx.fillText(state.over ? 'see the festival!' : 'Space', r.x + r.w / 2, r.y + 44);
  ctx.textAlign = 'left';
  ctx.restore();
  return r;
}

function drawTooltip(ctx, state, mouse) {
  if (!mouse || mouse.plot == null) return;
  const plot = state.plots[mouse.plot];
  if (!plot) return;
  let text;
  if (plot.crop) {
    const def = CROPS[plot.crop.id];
    text = isRipe(plot.crop)
      ? `${def.name} — ripe! Harvest it`
      : `${def.name} — ${Math.min(def.days, Math.floor(plot.crop.growth))}/${def.days} days · ${plot.watered ? 'watered' : 'dry'}`;
  } else if (plot.weed) text = 'Weeds — pull them with the hoe';
  else if (plot.tilled) text = plot.watered ? 'Tilled · watered — plant a seed' : 'Tilled · dry — water it or plant';
  else text = 'Grass — till it with the hoe';
  ctx.save();
  ctx.font = '13px sans-serif';
  const w = ctx.measureText(text).width + 20;
  const x = Math.min(W - w - 8, mouse.x + 16);
  const y = Math.max(50, mouse.y - 30);
  ctx.fillStyle = 'rgba(20, 40, 20, 0.92)';
  rr(ctx, x, y, w, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '13px sans-serif';
  ctx.fillText(text, x + 10, y + 18);
  ctx.restore();
}

function drawFestivalBanner(ctx, state) {
  if (!state.over) return;
  ctx.save();
  ctx.fillStyle = 'rgba(20, 30, 20, 0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = state.over.win ? '#ffd93b' : '#e8e0d0';
  rr(ctx, 290, 220, 700, 240, 18);
  ctx.fill();
  ctx.fillStyle = '#23401c';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.over.win ? '🏆 Harvest Festival Champion!' : 'The Harvest Festival has ended', 640, 300);
  ctx.font = '18px sans-serif';
  ctx.fillText(
    state.over.win
      ? `You earned ${state.earned} coins — past the ${FESTIVAL_GOAL}-coin goal!`
      : `You earned ${state.earned} of ${FESTIVAL_GOAL} coins. The garden keeps growing — try again!`,
    640, 340,
  );
  ctx.fillText(`Final purse: ${state.coins} coins · 28 days · Sprout Hollow`, 640, 380);
  ctx.font = '14px sans-serif';
  ctx.fillText('Press R or “Start a new garden” to play again.', 640, 420);
  ctx.textAlign = 'left';
  ctx.restore();
}

export function render(ctx, state, mouse) {
  drawSky(ctx);
  drawTopBar(ctx, state);
  drawCalendar(ctx, state);
  // garden beds
  const plotRects = [];
  let hoverPlot = null;
  if (mouse) {
    for (let i = 0; i < state.plots.length; i++) {
      const r = plotRect(Math.floor(i / PLOTS_PER_BED), i % PLOTS_PER_BED);
      if (mouse.x >= r.x && mouse.x < r.x + r.w && mouse.y >= r.y && mouse.y < r.y + r.h) hoverPlot = i;
    }
  }
  for (let i = 0; i < state.plots.length; i++) {
    const bed = Math.floor(i / PLOTS_PER_BED);
    const col = i % PLOTS_PER_BED;
    plotRects.push(drawPlot(ctx, state.plots[i], bed, col, hoverPlot === i));
  }
  drawWell(ctx);
  const endDay = drawEndDayButton(ctx, state);
  drawJournal(ctx, state);
  const tools = drawToolBelt(ctx, state);
  const seeds = drawSeedShop(ctx, state);
  const basket = drawBasketAndOrders(ctx, state);
  if (mouse && state.tool === 'can' && !state.seedSel && !state.over) {
    drawWateringCan(ctx, mouse.x, mouse.y - 6);
  }
  drawTooltip(ctx, state, mouse ? { ...mouse, plot: hoverPlot } : null);
  drawFestivalBanner(ctx, state);
  return { well: L.well, endDay, tools, seeds, basket, plots: plotRects };
}
