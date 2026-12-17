// Canvas view of the game state. Reads state and logic events; never changes gameplay.
import { PAL, sprite, makeCanvas, drawText, textWidth } from './art.js';
import { TUNE as T, SKINS } from './data.js';
import { maxHp, isBoss, heroActive } from './logic.js';
import { fmt } from './format.js';

export const W = 180, H = 112, GROUND = 99;
const HERO_X = { wren: 15, orrin: 36, sable: 58 }, ENEMY_X = 134;

const THEMES = [
  { sky: ['#0b0e16', '#121725', '#1b2132', '#242b3e'], moon: '#c9c4b0', far: '#191e2b', mid: '#0f121a', win: '#d9a24a', ground: ['#2b2933', '#211f28', '#18161d'], fx: 'rain', fog: '#8c96aa', tower: true },
  { sky: ['#08110f', '#0e1b18', '#152822', '#1d352e'], moon: '#b9d6c6', far: '#13211e', mid: '#0b1412', win: '#8fd0a8', ground: ['#24322e', '#1a2421', '#121a18'], fx: 'rain', fog: '#88b0a0', water: true, bridge: true },
  { sky: ['#120908', '#22110c', '#351a10', '#4a2414'], moon: '#e08a4a', far: '#20110d', mid: '#130a08', win: '#ff9a3a', ground: ['#302622', '#251d1a', '#1a1412'], fx: 'embers', fog: '#c07a50', stacks: true },
  { sky: ['#0f080a', '#1a0d11', '#261318', '#331a20'], moon: '#b8322a', far: '#190e11', mid: '#0e080a', win: '#c0503a', ground: ['#2a2426', '#1f1a1c', '#161214'], fx: 'ash', fog: '#a07070', gallows: true },
  { sky: ['#110f17', '#1c1925', '#2a2635', '#3a3547'], moon: '#efe6cf', far: '#221e2d', mid: '#15121b', win: '#ecc96a', ground: ['#3a3640', '#2c2832', '#1f1c24'], fx: 'ash', fog: '#d8ccb8', cathedral: true },
  { sky: ['#070406', '#10070a', '#1b0a0f', '#270d14'], moon: '#7c1a1d', far: '#140809', mid: '#0a0405', win: '#b8322a', ground: ['#221a1c', '#191315', '#100c0d'], fx: 'ash', fog: '#7a3a3a' },
];
export function themeIndex(stage) {
  if (stage > T.chapterEnd) return 5;
  const s = isBoss(stage) ? stage - 1 : stage;
  return Math.min(4, Math.floor((s - 1) / 5));
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function seeded(seed) { return () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296); }

function buildBackground(th) {
  const c = makeCanvas(W, H), x = c.getContext('2d');
  const r = seeded(th.sky.length * 977 + th.moon.charCodeAt(1));
  // sky bands with ordered dithering between them
  const bandH = (GROUND - 10) / (th.sky.length - 1);
  for (let y = 0; y < GROUND; y++) {
    const f = Math.min(th.sky.length - 1.001, y / bandH), i = Math.floor(f), t = f - i;
    for (let px = 0; px < W; px++) {
      x.fillStyle = (t * 16 > BAYER[(y % 4) * 4 + (px % 4)]) ? th.sky[i + 1] : th.sky[i];
      x.fillRect(px, y, 1, 1);
    }
  }
  // stars, sparse and dim
  for (let i = 0; i < 26; i++) { x.fillStyle = i % 5 ? '#3a3f52' : '#6c6f80'; x.fillRect(Math.floor(r() * W), Math.floor(r() * 40), 1, 1); }
  // moon with a dithered halo
  const mx = 146, my = 20;
  for (let dy = -16; dy <= 16; dy++) for (let dx = -16; dx <= 16; dx++) {
    const d = Math.hypot(dx, dy);
    if (d < 8.5) { x.fillStyle = th.moon; x.fillRect(mx + dx, my + dy, 1, 1); }
    else if (d < 16 && BAYER[((my + dy) % 4) * 4 + ((mx + dx) % 4)] < (16 - d) * 0.9) { x.globalAlpha = 0.18; x.fillStyle = th.moon; x.fillRect(mx + dx, my + dy, 1, 1); x.globalAlpha = 1; }
  }
  x.fillStyle = 'rgba(0,0,0,0.18)';
  [[-3, -2, 2], [2, 2, 3], [-1, 4, 1], [3, -4, 1]].forEach(([dx, dy, rr]) => { x.beginPath(); x.arc(mx + dx, my + dy, rr, 0, 7); x.fill(); });
  // far skyline: roofs and spires
  x.fillStyle = th.far;
  let px = -4;
  while (px < W) {
    const w = 8 + Math.floor(r() * 14), top = 52 + Math.floor(r() * 18);
    x.fillRect(px, top, w, GROUND - top);
    if (r() < 0.45) { // pointed roof
      for (let k = 0; k < w / 2; k++) x.fillRect(px + k, top - k, w - 2 * k, 1);
    }
    if (r() < 0.25) { const sx = px + Math.floor(w / 2); x.fillRect(sx, top - 20, 1, 20); x.fillRect(sx - 1, top - 12, 3, 12); }
    for (let wy = top + 4; wy < GROUND - 8; wy += 5) for (let wx = px + 2; wx < px + w - 2; wx += 4)
      if (r() < 0.12) { x.fillStyle = th.win; x.globalAlpha = 0.5; x.fillRect(wx, wy, 1, 2); x.globalAlpha = 1; x.fillStyle = th.far; }
    px += w + Math.floor(r() * 3);
  }
  if (th.cathedral) {
    x.fillStyle = th.far;
    x.fillRect(64, 30, 52, GROUND - 30);
    for (let k = 0; k < 26; k++) x.fillRect(64 + k, 30 - k * 0.6, 52 - 2 * k, 1);
    x.fillRect(60, 14, 8, GROUND - 14); x.fillRect(112, 14, 8, GROUND - 14);
    for (let k = 0; k < 4; k++) { x.fillRect(60 + k, 14 - k * 3, 8 - 2 * k, 3); x.fillRect(112 + k, 14 - k * 3, 8 - 2 * k, 3); }
    x.fillStyle = th.win; x.globalAlpha = 0.55;
    for (let a = 0; a < 12; a++) x.fillRect(90 + Math.round(Math.cos(a / 12 * 6.283) * 5), 46 + Math.round(Math.sin(a / 12 * 6.283) * 5), 1, 1);
    x.fillRect(89, 45, 3, 3); x.globalAlpha = 1;
  }
  if (th.tower) { // the Synod's ash-lantern tower: the landmark of Lowgate
    x.fillStyle = th.far;
    x.fillRect(96, 26, 9, GROUND - 26); x.fillRect(94, 34, 13, 3); x.fillRect(95, 22, 11, 4);
    for (let k = 0; k < 6; k++) x.fillRect(96 + k / 2, 22 - k, 9 - k, 1);
    for (let dy = -10; dy <= 10; dy++) for (let dx = -10; dx <= 10; dx++) {
      const d = Math.hypot(dx, dy);
      if (d < 10 && BAYER[(((24 + dy) % 4) + 4) % 4 * 4 + (((100 + dx) % 4) + 4) % 4] < (10 - d) * 1.1) { x.globalAlpha = 0.2; x.fillStyle = '#c9a060'; x.fillRect(100 + dx, 24 + dy, 1, 1); }
    }
    x.globalAlpha = 1; x.fillStyle = '#e8b860'; x.fillRect(99, 23, 3, 2); x.fillStyle = '#6a5a40'; x.fillRect(100, 40, 1, 2); x.fillRect(100, 48, 1, 2);
  }
  if (th.bridge) { // a broken canal bridge
    x.fillStyle = th.far;
    for (let px2 = 20; px2 < 120; px2++) { const yy = 58 + Math.round(Math.pow((px2 - 70) / 50, 2) * 12); x.fillRect(px2, yy, 1, 4); }
    x.fillRect(22, 70, 6, GROUND - 70); x.fillRect(112, 70, 6, GROUND - 70); x.fillRect(66, 58, 8, GROUND - 58);
    x.fillStyle = th.sky[2]; x.fillRect(88, 50, 6, 14); // the gap where it broke
  }
  if (th.stacks) { // smokestacks of Cinder Row, ember-lit
    x.fillStyle = th.far;
    [[40, 24, 5], [52, 34, 4], [118, 18, 6]].forEach(([sx, top, w]) => {
      x.fillRect(sx, top, w, GROUND - top); x.fillRect(sx - 1, top, w + 2, 2);
      x.fillStyle = '#ff7a2a'; x.globalAlpha = 0.6; x.fillRect(sx, top - 1, w, 1); x.globalAlpha = 0.12; x.fillStyle = '#8a7a70';
      for (let k = 1; k < 10; k++) x.fillRect(sx + Math.round(Math.sin(k) * 2), top - 2 - k * 2, w - 1, 2);
      x.globalAlpha = 1; x.fillStyle = th.far;
    });
  }
  // near buildings, darker, with hanging ash-lanterns
  x.fillStyle = th.mid;
  px = -6;
  const lanterns = [];
  while (px < W) {
    const w = 14 + Math.floor(r() * 18), top = 66 + Math.floor(r() * 12);
    x.fillRect(px, top, w, GROUND - top);
    for (let k = 0; k < 3; k++) x.fillRect(px - 1 + k, top - 1 - k, w + 2 - 2 * k, 1);
    if (r() < 0.5) { x.fillRect(px + 3, top - 8, 3, 8); } // chimney
    if (r() < 0.5) lanterns.push([px + Math.floor(w / 2), top + 6]);
    px += w + 2 + Math.floor(r() * 6);
  }
  if (th.gallows) {
    x.fillStyle = th.mid;
    x.fillRect(84, 50, 2, GROUND - 50); x.fillRect(84, 50, 18, 2); x.fillRect(86, 54, 4, 1); x.fillRect(87, 53, 1, 3);
    x.fillStyle = '#3a2f2a'; x.fillRect(100, 52, 1, 9); x.fillStyle = th.mid; x.fillRect(98, 61, 5, 6); x.fillRect(99, 59, 3, 2);
  }
  for (const [lx, ly] of lanterns) {
    for (let dy = -8; dy <= 8; dy++) for (let dx = -8; dx <= 8; dx++) {
      const d = Math.hypot(dx, dy);
      if (d < 8 && BAYER[(((ly + dy) % 4) + 4) % 4 * 4 + (((lx + dx) % 4) + 4) % 4] < (8 - d) * 1.2) { x.globalAlpha = 0.16; x.fillStyle = th.win; x.fillRect(lx + dx, ly + dy, 1, 1); }
    }
    x.globalAlpha = 1;
    x.fillStyle = PAL.k; x.fillRect(lx, ly - 4, 1, 3);
    x.fillStyle = th.win; x.fillRect(lx - 1, ly - 1, 3, 3); x.fillStyle = PAL.k; x.fillRect(lx - 1, ly - 2, 3, 1);
  }
  // ground: cobbles
  const [g1, g2, g3] = th.ground;
  x.fillStyle = g3; x.fillRect(0, GROUND - 3, W, H - GROUND + 3);
  if (th.water) {
    x.fillStyle = '#0d1a18'; x.fillRect(0, GROUND - 3, W, 3);
    x.fillStyle = '#2a4a44'; for (let i = 0; i < 20; i++) x.fillRect(Math.floor(r() * W), GROUND - 2 + Math.floor(r() * 2), 3 + Math.floor(r() * 4), 1);
  }
  for (let row = 0, y = GROUND; y < H; row++, y += 4) {
    let sx = (row % 2) * -4;
    while (sx < W) {
      const w = 6 + Math.floor(r() * 4);
      x.fillStyle = r() < 0.5 ? g1 : g2; x.fillRect(sx + 1, y + 1, w - 1, 3);
      x.fillStyle = 'rgba(255,255,255,0.06)'; x.fillRect(sx + 1, y + 1, w - 2, 1);
      sx += w;
    }
  }
  // vignette (dithered dark corners)
  x.fillStyle = '#000';
  for (let y = 0; y < H; y++) for (let px2 = 0; px2 < W; px2++) {
    const dx = (px2 - W / 2) / (W / 2), dy = (y - H / 2) / (H / 2), d = dx * dx * 0.8 + dy * dy * 0.5;
    if (d > 0.55 && BAYER[(y % 4) * 4 + (px2 % 4)] < (d - 0.55) * 30) { x.globalAlpha = 0.35; x.fillRect(px2, y, 1, 1); }
  }
  x.globalAlpha = 1;
  return c;
}

function buildFog(color) {
  const c = makeCanvas(W * 2, 24), x = c.getContext('2d');
  const r = seeded(7);
  x.fillStyle = color;
  for (let y = 0; y < 24; y++) for (let px = 0; px < W * 2; px++) {
    const n = Math.sin(px * 0.05 + Math.sin(px * 0.013) * 3) * 0.5 + 0.5;
    const v = n * (1 - Math.abs(y - 12) / 12);
    if (BAYER[(y % 4) * 4 + (px % 4)] < v * 7 && r() < 0.9) x.fillRect(px, y, 1, 1);
  }
  return c;
}

export function heroSprite(s, h) {
  const k = SKINS.find(x => x.id === (s.skin && s.skin[h])) || SKINS.find(x => x.id === h);
  return sprite(h, null, null, k.map);
}

class Pool {
  constructor(n, make) { this.items = Array.from({ length: n }, make); this.i = 0; }
  get() { const it = this.items[this.i]; this.i = (this.i + 1) % this.items.length; it.on = true; return it; }
}

export class Renderer {
  constructor(canvas) {
    this.c = canvas; this.x = canvas.getContext('2d');
    this.c.width = W; this.c.height = H; this.x.imageSmoothingEnabled = false;
    this.bg = new Map(); this.fog = new Map();
    this.t = 0; this.freeze = 0; this.trauma = 0; this.shakeOn = true;
    this.anim = { sable: { lunge: 0, hurt: 0 }, orrin: { lunge: 0, hurt: 0 }, wren: { lunge: 0, hurt: 0 }, enemy: { lunge: 0, hurt: 0, enter: 0 } };
    this.dying = null; this.step = 0; this.shadowstep = 0;
    this.nums = new Pool(28, () => ({ on: false }));
    this.sparks = new Pool(80, () => ({ on: false }));
    this.coins = new Pool(20, () => ({ on: false }));
    this.smoke = new Pool(40, () => ({ on: false }));
    this.weather = Array.from({ length: 70 }, (_, i) => ({ x: (i * 37) % W, y: (i * 53) % H, v: 0.6 + ((i * 7) % 10) / 10 }));
    this.coinTarget = null; // set by UI to the gold counter position in canvas pixels
  }

  addShake(a) { if (this.shakeOn) this.trauma = Math.min(1, this.trauma + a); }

  num(text, x, y, color, big = false) {
    const n = this.nums.get(); Object.assign(n, { text, x, y, color, life: 0, max: big ? 1.0 : 0.75, big });
  }
  spark(x, y, color, n = 6, speed = 40) {
    for (let i = 0; i < n; i++) {
      const s = this.sparks.get(), a = Math.random() * 6.283, v = speed * (0.4 + Math.random());
      Object.assign(s, { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, life: 0, max: 0.25 + Math.random() * 0.3, color });
    }
  }
  puff(x, y, n = 8) {
    for (let i = 0; i < n; i++) {
      const s = this.smoke.get();
      Object.assign(s, { x: x + (Math.random() - 0.5) * 14, y: y - Math.random() * 18, vx: (Math.random() - 0.5) * 10, vy: -6 - Math.random() * 8, life: 0, max: 0.6 + Math.random() * 0.5, r: 2 + Math.random() * 3 });
    }
  }

  // Translate logic events into effects.
  events(evs, s) {
    const ey = GROUND - (s.enemy && s.enemy.boss ? 44 : 16);
    for (const e of evs) {
      switch (e.t) {
        case 'swing': {
          const a = this.anim[e.who]; a.lunge = 1;
          this.anim.enemy.hurt = 0.1;
          this.num(fmt(e.dmg) + (e.crit ? '!' : ''), ENEMY_X - 6 + Math.random() * 12, ey - 6, e.crit ? PAL.O : e.who === 'orrin' ? '#c9a88a' : e.who === 'wren' ? '#a8b888' : PAL.b, e.crit);
          this.spark(ENEMY_X - 6, ey + 6, e.crit ? PAL.O : PAL.w, e.crit ? 10 : 4);
          if (e.crit) { this.freeze = 0.05; this.addShake(0.18); }
          break;
        }
        case 'tap':
          this.anim.enemy.hurt = 0.1;
          this.num(fmt(e.dmg) + (e.crit ? '!' : ''), ENEMY_X - 10 + Math.random() * 20, ey - 2 + Math.random() * 8, e.crit ? PAL.O : '#ffffff', e.crit);
          this.spark(ENEMY_X - 8 + Math.random() * 16, ey + 4 + Math.random() * 10, e.crit ? PAL.O : PAL.R, e.crit ? 8 : 3, 50);
          if (e.crit) this.addShake(0.12);
          break;
        case 'skill':
          if (e.id === 'shadowstep') {
            this.shadowstep = 0.45; this.puff(HERO_X.sable, GROUND, 10); this.puff(ENEMY_X + 18, GROUND, 8);
            this.num(fmt(e.dmg) + '!', ENEMY_X - 8, ey - 14, PAL.R, true); this.freeze = 0.08; this.addShake(0.35);
          } else if (e.id === 'blossom') {
            this.shadowstep = 0.6; this.spark(ENEMY_X, ey + 6, PAL.M, 40, 90);
            this.num(fmt(e.dmg) + '!', ENEMY_X - 8, ey - 16, PAL.O, true); this.freeze = 0.12; this.addShake(0.5);
          } else if (e.id === 'veil' || e.id === 'sanctuary') { this.puff(HERO_X.sable, GROUND, 14); this.puff(HERO_X.orrin, GROUND, 10); }
          else if (e.id === 'mark') this.spark(ENEMY_X, ey, PAL.R, 14, 30);
          else if (e.id === 'flurry') this.puff(HERO_X.sable, GROUND, 6);
          else if (e.id === 'volley') { this.spark(ENEMY_X - 8, ey + 6, PAL.M, 16, 60); this.num(fmt(e.dmg) + '!', ENEMY_X - 8, ey - 14, '#a8b888', true); }
          else if (e.id === 'fence' || e.id === 'windfall') this.spark(HERO_X.wren, GROUND - 14, PAL.O, 14, 30);
          else if (e.id === 'bloodlet') this.spark(HERO_X.orrin, GROUND - 14, PAL.R, 12, 30);
          break;
        case 'loot': this.num('+' + fmt(e.gold), HERO_X.wren - 6, GROUND - 36, PAL.O, true); for (let i = 0; i < 6; i++) { const c = this.coins.get(); Object.assign(c, { x: HERO_X.wren, y: GROUND - 16, vx: (Math.random() - 0.5) * 40, vy: -50, life: 0 }); } break;
        case 'down': this.puff(HERO_X[e.who], GROUND, 8); this.num('down', HERO_X[e.who] - 8, GROUND - 34, PAL.R); break;
        case 'revive': this.num('up!', HERO_X[e.who] - 6, GROUND - 34, '#9fd08a'); break;
        case 'miracle': this.num('miracle', HERO_X[e.who] - 14, GROUND - 40, PAL.O, true); this.spark(HERO_X[e.who], GROUND - 12, PAL.O, 16, 40); break;
        case 'heal':
          this.num('+' + fmt(e.amt), HERO_X.orrin - 6, GROUND - 32, '#9fd08a');
          for (let i = 0; i < 8; i++) { const sp = this.sparks.get(); Object.assign(sp, { x: 20 + Math.random() * 46, y: GROUND - Math.random() * 20, vx: 0, vy: -18, life: 0, max: 0.8, color: '#9fd08a' }); }
          break;
        case 'enemyHit':
          this.anim.enemy.lunge = 1;
          if (e.blocked) { const hx = HERO_X[e.who] || HERO_X.sable; this.num('miss', hx - 6, GROUND - 30, PAL.l); this.puff(hx, GROUND, 3); }
          else {
            const hx = HERO_X[e.who] || HERO_X.sable;
            this.anim[e.who || 'sable'].hurt = 0.15;
            this.num('-' + fmt(e.dmg), hx - 4, GROUND - 30, PAL.R);
            this.addShake(s.enemy && s.enemy.boss ? 0.3 : 0.1);
          }
          break;
        case 'kill': {
          const sp = sprite(...this.enemyKey(this.lastEnemy || s.enemy || { kind: 'thug', tint: 'cutpurse' }));
          this.dying = { spr: sp, t: 0, boss: e.boss };
          this.spark(ENEMY_X, GROUND - 10, PAL.r, e.boss ? 30 : 12, e.boss ? 70 : 45);
          this.freeze = e.boss ? 0.15 : 0.04;
          if (e.boss) this.addShake(0.6);
          const n = e.boss ? 12 : 3;
          for (let i = 0; i < n; i++) { const c = this.coins.get(); Object.assign(c, { x: ENEMY_X + (Math.random() - 0.5) * 16, y: GROUND - 10 - Math.random() * 10, vx: (Math.random() - 0.5) * 40, vy: -40 - Math.random() * 30, life: 0, phase: 0 }); }
          this.num('+' + fmt(e.gold), ENEMY_X - 6, GROUND - 40, PAL.O);
          break;
        }
        case 'spawn': this.anim.enemy.enter = 1; break;
        case 'fall': this.addShake(0.7); this.puff(HERO_X.sable, GROUND, 12); break;
        case 'level': this.num('LEVEL ' + e.level, HERO_X.sable - 16, GROUND - 44, PAL.O, true); break;
      }
    }
    if (s.enemy) this.lastEnemy = s.enemy;
  }

  enemyKey(e) { return [e.kind, e.tint, e.boss ? (e.extra || {}) : undefined]; }

  frame(dt, s) {
    const x = this.x;
    if (this.freeze > 0) { this.freeze -= dt; dt *= 0.08; }
    this.t += dt;
    const th = themeIndex(s.stage);
    if (!this.bg.has(th)) { this.bg.set(th, buildBackground(THEMES[th])); this.fog.set(th, buildFog(THEMES[th].fog)); }
    // shake (offset only, integer pixels)
    this.trauma = Math.max(0, this.trauma - dt * 1.8);
    const sh = this.trauma * this.trauma * 4;
    const ox = Math.round((Math.sin(this.t * 61) + Math.sin(this.t * 37)) * 0.5 * sh), oy = Math.round(Math.sin(this.t * 53) * sh * 0.6);
    x.setTransform(1, 0, 0, 1, ox, oy);
    x.drawImage(this.bg.get(th), 0, 0);
    // drifting fog behind actors
    const fog = this.fog.get(th), fx = -((this.t * 4) % W);
    x.globalAlpha = 0.22; x.drawImage(fog, fx, GROUND - 30); x.drawImage(fog, fx + W * 2, GROUND - 30); x.globalAlpha = 1;

    // party
    const veil = s.buff.veil > 0 || s.buff.sanctuary > 0;
    const allDown = s.recover > 0;
    if (heroActive(s, 'wren')) this.drawActor('wren', heroSprite(s, 'wren'), HERO_X.wren, dt, false, veil, allDown || s.heroes.wren.down > 0);
    if (heroActive(s, 'orrin')) this.drawActor('orrin', heroSprite(s, 'orrin'), HERO_X.orrin, dt, false, veil, allDown || s.heroes.orrin.down > 0);
    if (this.shadowstep > 0) {
      this.shadowstep -= dt;
      const sp = heroSprite(s, 'sable');
      x.drawImage(flipCache(sp), ENEMY_X + 12 - sp.w / 2, GROUND - sp.h);
    } else this.drawActor('sable', heroSprite(s, 'sable'), HERO_X.sable, dt, false, veil, allDown || s.heroes.sable.down > 0);
    if (s.buff.flurry > 0 && Math.floor(this.t * 12) % 2 === 0) { x.globalAlpha = 0.3; x.drawImage(heroSprite(s, 'sable').img, HERO_X.sable - 14, GROUND - 24); x.globalAlpha = 1; }

    // enemy
    const e = s.enemy;
    if (e) {
      const sp = sprite(...this.enemyKey(e));
      this.drawActor('enemy', sp, ENEMY_X, dt, true, false, false);
      if (s.buff.mark > 0) { x.fillStyle = PAL.R; const my = GROUND - sp.h - 12 + Math.round(Math.sin(this.t * 5)); x.fillRect(ENEMY_X - 1, my, 3, 1); x.fillRect(ENEMY_X, my - 1, 1, 3); }
      if (!e.boss) this.bar(ENEMY_X - 14, GROUND - sp.h - 6, 28, e.hp / e.maxHp, PAL.R);
    }
    if (this.dying) {
      const d = this.dying; d.t += dt;
      const k = d.t / (d.boss ? 0.9 : 0.45);
      if (k >= 1) this.dying = null;
      else {
        x.globalAlpha = 1 - k;
        const img = flipCache(d.spr, true);
        x.drawImage(img, 0, 0, d.spr.w, Math.ceil(d.spr.h * (1 - k * 0.6)), ENEMY_X - d.spr.w / 2, GROUND - d.spr.h + Math.round(d.spr.h * k * 0.6), d.spr.w, Math.ceil(d.spr.h * (1 - k * 0.6)));
        x.globalAlpha = 1;
      }
    }

    // particles
    this.drawSmoke(dt); this.drawSparks(dt); this.drawCoins(dt);
    this.drawWeather(dt, THEMES[th].fx);
    // fog in front, very faint
    x.globalAlpha = 0.1; x.drawImage(fog, -((this.t * 7) % W) - 40, GROUND - 14); x.globalAlpha = 1;
    this.drawNums(dt);

    x.setTransform(1, 0, 0, 1, 0, 0);
    // HUD inside the scene: boss bar and party bar
    if (e && e.boss) this.bar(20, 4, W - 40, e.hp / e.maxHp, PAL.R, true);
    for (const h of ['wren', 'orrin', 'sable']) {
      if (!heroActive(s, h)) continue;
      const st = s.heroes[h];
      this.bar(HERO_X[h] - 9, H - 6, 18, Math.max(0, st.hp) / maxHp(s, h), st.down > 0 ? '#5a3a3a' : veil ? '#8c96aa' : '#7fae5a', false);
    }
    if (allDown) drawText(x, 'down', 30, H - 16, PAL.R);
    else if (s.resting && !s.enemy) drawText(x, 'resting', 26, H - 16, PAL.l);
  }

  drawActor(key, sp, cx, dt, flip, veil, down) {
    const x = this.x, a = this.anim[key];
    a.lunge = Math.max(0, a.lunge - dt * 6); a.hurt = Math.max(0, a.hurt - dt);
    if (a.enter !== undefined) a.enter = Math.max(0, a.enter - dt * 4);
    const dir = flip ? -1 : 1;
    const lunge = Math.round(Math.sin(a.lunge * Math.PI) * 6) * dir;
    const enter = a.enter ? Math.round(a.enter * a.enter * 24) : 0;
    const bob = Math.round((Math.sin(this.t * 3 + cx) + 1) * 0.5);
    const px = Math.round(cx - sp.w / 2 + lunge + enter), py = GROUND - sp.h + bob - (down ? -4 : 0);
    // contact shadow
    x.globalAlpha = 0.45; x.fillStyle = '#000'; x.fillRect(Math.round(cx - sp.w / 3), GROUND - 1, Math.round(sp.w * 2 / 3), 2); x.globalAlpha = 1;
    if (veil || down) x.globalAlpha = down ? 0.35 : 0.55;
    x.drawImage(flip ? flipCache(sp) : sp.img, px, py);
    if (a.hurt > 0.04) { x.globalAlpha = Math.min(0.7, (a.hurt - 0.04) * 12); x.drawImage(flip ? flipCache(sp, false, true) : sp.flash, px, py); }
    x.globalAlpha = 1;
  }

  bar(x0, y0, w, f, color, big) {
    const x = this.x, h = big ? 3 : 2;
    x.fillStyle = PAL.k; x.fillRect(x0 - 1, y0 - 1, w + 2, h + 2);
    x.fillStyle = '#2a1416'; x.fillRect(x0, y0, w, h);
    x.fillStyle = color; x.fillRect(x0, y0, Math.max(0, Math.round(w * Math.min(1, f))), h);
    if (big) { x.fillStyle = 'rgba(255,255,255,0.2)'; x.fillRect(x0, y0, Math.round(w * f), 1); }
  }

  drawSparks(dt) {
    const x = this.x;
    for (const p of this.sparks.items) if (p.on) {
      p.life += dt; if (p.life > p.max) { p.on = false; continue; }
      p.vy += 120 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      x.fillStyle = p.color; x.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
    }
  }
  drawSmoke(dt) {
    const x = this.x;
    for (const p of this.smoke.items) if (p.on) {
      p.life += dt; if (p.life > p.max) { p.on = false; continue; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      const k = p.life / p.max;
      x.globalAlpha = 0.5 * (1 - k); x.fillStyle = '#9a96a6';
      const r = Math.round(p.r * (1 + k));
      x.fillRect(Math.round(p.x - r), Math.round(p.y - r), r * 2, r * 2);
    }
    x.globalAlpha = 1;
  }
  drawCoins(dt) {
    const x = this.x, tgt = this.coinTarget || { x: 6, y: -8 };
    for (const c of this.coins.items) if (c.on) {
      c.life += dt;
      if (c.life < 0.45) { c.vy += 160 * dt; c.x += c.vx * dt; c.y += c.vy * dt; if (c.y > GROUND - 2) { c.y = GROUND - 2; c.vy *= -0.4; } }
      else { const k = Math.min(1, (c.life - 0.45) * 2.5); c.x += (tgt.x - c.x) * k * 0.35; c.y += (tgt.y - c.y) * k * 0.35; if (Math.abs(c.x - tgt.x) + Math.abs(c.y - tgt.y) < 4 || c.life > 1.6) { c.on = false; continue; } }
      const spin = Math.floor(c.life * 12) % 3;
      x.fillStyle = PAL.k; x.fillRect(Math.round(c.x) - 2, Math.round(c.y) - 2, spin === 1 ? 3 : 5, 5);
      x.fillStyle = PAL.O; x.fillRect(Math.round(c.x) - 1, Math.round(c.y) - 1, spin === 1 ? 1 : 3, 3);
    }
  }
  drawNums(dt) {
    const x = this.x;
    for (const n of this.nums.items) if (n.on) {
      n.life += dt; if (n.life > n.max) { n.on = false; continue; }
      const k = n.life / n.max;
      const y = n.y - (n.big ? 14 : 10) * Math.sqrt(k);
      if (k > 0.7) x.globalAlpha = (1 - k) / 0.3;
      drawText(x, n.text, n.x - (n.big ? textWidth(n.text) / 2 : 0), y, n.color);
      x.globalAlpha = 1;
    }
  }
  drawWeather(dt, kind) {
    const x = this.x;
    for (const p of this.weather) {
      if (kind === 'rain') {
        p.y += 140 * p.v * dt; p.x -= 30 * p.v * dt;
        if (p.y > GROUND + 4) { p.y = -4; p.x = Math.random() * (W + 30); }
        if (p.x < -4) p.x += W + 8;
        x.fillStyle = p.v > 1.2 ? '#6c7690' : '#454d63'; x.fillRect(Math.round(p.x), Math.round(p.y), 1, 3);
      } else if (kind === 'embers') {
        p.y -= 14 * p.v * dt; p.x += Math.sin(this.t * 2 + p.v * 10) * 6 * dt;
        if (p.y < -2) { p.y = GROUND + 2; p.x = Math.random() * W; }
        x.fillStyle = p.v > 1.1 ? '#ffb060' : '#c0502a'; x.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
      } else {
        p.y += 10 * p.v * dt; p.x += Math.sin(this.t + p.v * 9) * 5 * dt;
        if (p.y > GROUND + 4) { p.y = -2; p.x = Math.random() * W; }
        x.fillStyle = p.v > 1.2 ? '#8a8494' : '#5a5664'; x.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
      }
    }
  }
}

const flips = new WeakMap();
function flipCache(sp, plain, flash) {
  let f = flips.get(sp);
  if (!f) {
    f = {};
    for (const k of ['img', 'flash']) {
      const c = makeCanvas(sp.w, sp.h), x = c.getContext('2d');
      x.translate(sp.w, 0); x.scale(-1, 1); x.drawImage(sp[k], 0, 0); f[k] = c;
    }
    flips.set(sp, f);
  }
  return flash ? f.flash : f.img;
}
