// Canvas view of the game state. Reads state and logic events; never changes gameplay.
import { PAL, sprite, makeCanvas, drawText, textWidth } from './art.js';
import { TUNE as T, SKINS } from './data.js';
import { maxHp, isBoss, heroActive, themeOf } from './logic.js';
import { fmt } from './format.js';

const HERO_X = { wren: 15, orrin: 36, sable: 58 }, ENEMY_X = 134;
// Canvas pixels per scene unit. 6 is the smallest size every art layer maps onto in whole pixels:
// backgrounds and enemies are drawn at 2 px per unit, heroes at 6, text and particles at 1.
export const PXU = 6;

import { THEMES, buildBackground, buildFog, W, H, GROUND } from './scenery.js';
export { W, H, GROUND };

// A soft light sprite for flickering lamps, one per lamp colour.
const glowCache = new Map();
function lampGlow(color, n = 28) {
  const key = color + n;
  if (glowCache.has(key)) return glowCache.get(key);
  const c = makeCanvas(n, n), x = c.getContext('2d');
  const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  x.fillStyle = color;
  for (let y = 0; y < n; y++) for (let i = 0; i < n; i++) { const d = Math.hypot(i - n / 2 + 0.5, y - n / 2 + 0.5) / (n / 2); if (d < 1 && B[(y % 4) * 4 + (i % 4)] < (1 - d) * 14) x.fillRect(i, y, 1, 1); }
  glowCache.set(key, c); return c;
}

export function heroSprite(s, h, pose) {
  const k = SKINS.find(x => x.id === (s.skin && s.skin[h])) || SKINS.find(x => x.id === h);
  const sp = sprite(h, null, null, k.map, pose);
  if (k.aura) sp.aura = k.aura;
  return sp;
}

class Pool {
  constructor(n, make) { this.items = Array.from({ length: n }, make); this.i = 0; }
  get() { const it = this.items[this.i]; this.i = (this.i + 1) % this.items.length; it.on = true; return it; }
}

export class Renderer {
  constructor(canvas) {
    this.c = canvas; this.x = canvas.getContext('2d');
    this.c.width = W * PXU; this.c.height = H * PXU; this.x.imageSmoothingEnabled = false;
    this.bg = new Map(); this.fog = new Map();
    this.t = 0; this.freeze = 0; this.trauma = 0; this.shakeOn = true;
    this.anim = { sable: { lunge: 0, hurt: 0, atk: 9 }, orrin: { lunge: 0, hurt: 0, atk: 9 }, wren: { lunge: 0, hurt: 0, atk: 9 }, enemy: { lunge: 0, hurt: 0, enter: 0 } };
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
      Object.assign(s, { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, life: 0, max: 0.25 + Math.random() * 0.3, color, float: false });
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
          const a = this.anim[e.who]; a.lunge = 1; a.atk = 0;
          this.anim.enemy.hurt = 0.1;
          this.num(fmt(e.dmg) + (e.kb ? '!!' : e.crit ? '!' : ''), ENEMY_X - 6 + Math.random() * 12, ey - 6, e.kb ? '#ff5a3a' : e.crit ? PAL.O : e.who === 'orrin' ? '#c9a88a' : e.who === 'wren' ? '#a8b888' : PAL.b, e.crit);
          this.spark(ENEMY_X - 6, ey + 6, e.kb ? PAL.R : e.crit ? PAL.O : PAL.w, e.kb ? 16 : e.crit ? 10 : 4, e.kb ? 60 : 40);
          if (e.kb) { this.freeze = 0.09; this.addShake(0.3); } else if (e.crit) { this.freeze = 0.05; this.addShake(0.18); }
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
          for (let i = 0; i < 8; i++) { const sp = this.sparks.get(); Object.assign(sp, { x: 20 + Math.random() * 46, y: GROUND - Math.random() * 20, vx: 0, vy: -18, life: 0, max: 0.8, color: '#9fd08a', float: false }); }
          break;
        case 'enemyHit':
          this.anim.enemy.lunge = 1;
          if (e.blocked) { const hx = HERO_X[e.who] || HERO_X.sable; if (e.shield) { this.num('block', hx - 9, GROUND - 30, PAL.O); this.spark(hx + 6, GROUND - 12, PAL.M, 5, 30); } else { this.num('miss', hx - 6, GROUND - 30, PAL.l); this.puff(hx, GROUND, 3); } }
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
        case 'spawn': this.anim.enemy.enter = 1; if (e.boss) this.push = 1; break;
        case 'fall': this.addShake(e.timeout ? 0.3 : 0.7); this.puff(e.timeout ? ENEMY_X : HERO_X.sable, GROUND, 12); break;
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
    const th = themeOf(s.stage);
    if (!this.bg.has(th)) { this.bg.set(th, buildBackground(THEMES[th], th)); this.fog.set(th, buildFog(THEMES[th].fog)); }
    // shake (offset only, integer pixels) and a slow push-in when a boss steps out
    this.trauma = Math.max(0, this.trauma - dt * 1.8);
    const sh = this.trauma * this.trauma * 4;
    const ox = Math.round((Math.sin(this.t * 61) + Math.sin(this.t * 37)) * 0.5 * sh), oy = Math.round(Math.sin(this.t * 53) * sh * 0.6);
    this.push = Math.max(0, (this.push || 0) - dt * 0.45);
    const p = this.push > 0 ? Math.sin(Math.min(1, this.push) * Math.PI) : 0;
    const S = PXU * (1 + 0.07 * p), fx = 110, fy = 70;
    x.setTransform(S, 0, 0, S, Math.round(PXU * fx - S * fx) + ox * PXU, Math.round(PXU * fy - S * fy) + oy * PXU);
    x.imageSmoothingEnabled = false;
    const bgp = this.bg.get(th);
    x.drawImage(bgp.img, 0, 0, W, H);
    // lamps breathe and flicker
    const lg = lampGlow(THEMES[th].win, 42); // 3 px per unit: a finer dither than the old 1 px per unit
    x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < bgp.lamps.length; i++) {
      const [lx, ly] = bgp.lamps[i];
      const f = 0.16 + 0.07 * Math.sin(this.t * 7.3 + i * 1.7) + 0.05 * Math.sin(this.t * 17.1 + i * 3.1);
      x.globalAlpha = Math.max(0, f); x.drawImage(lg, lx - 7, ly - 7, 14, 14);
    }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    // drifting fog behind actors
    const fog = this.fog.get(th), fogx = -((this.t * 4) % W);
    x.globalAlpha = 0.22; x.drawImage(fog, fogx, GROUND - 30, W * 2, 24); x.drawImage(fog, fogx + W * 2, GROUND - 30, W * 2, 24); x.globalAlpha = 1;

    // weather falls behind the fighters, so rain never crosses a face (1.16)
    this.drawWeather(dt, THEMES[th].fx);
    // party
    const veil = s.buff.veil > 0 || s.buff.sanctuary > 0;
    const allDown = s.recover > 0;
    // Attack poses: wind-up just before the swing lands, then a fast smear, then the hit pose held a moment.
    const pose = h => {
      const a = this.anim[h]; a.atk += dt;
      if (allDown || s.heroes[h].down > 0) return 'idle';
      if (a.atk < 0.07) return 'smear';
      if (a.atk < 0.24) return 'hit';
      if (s.enemy && s.swing && s.swing[h] < 0.14) return 'windup';
      return 'idle';
    };
    const pw = pose('wren'), po = pose('orrin'), ps = pose('sable');
    if (heroActive(s, 'wren')) this.drawActor('wren', heroSprite(s, 'wren', pw), HERO_X.wren, dt, false, veil, allDown || s.heroes.wren.down > 0);
    if (heroActive(s, 'orrin')) this.drawActor('orrin', heroSprite(s, 'orrin', po), HERO_X.orrin, dt, false, veil, allDown || s.heroes.orrin.down > 0);
    if (this.shadowstep > 0) {
      this.shadowstep -= dt;
      const sp = heroSprite(s, 'sable', 'hit');
      x.drawImage(flipCache(sp), ENEMY_X + 12 - (sp.w - sp.ax), GROUND - sp.h, sp.w, sp.h);
    } else this.drawActor('sable', heroSprite(s, 'sable', ps), HERO_X.sable, dt, false, veil, allDown || s.heroes.sable.down > 0);
    if (s.buff.flurry > 0 && Math.floor(this.t * 12) % 2 === 0) { const sp = heroSprite(s, 'sable', 'smear'); x.globalAlpha = 0.3; x.drawImage(sp.img, HERO_X.sable - 4 - sp.ax, GROUND - sp.h, sp.w, sp.h); x.globalAlpha = 1; }

    // enemy
    const e = s.enemy;
    if (e) {
      const sp = sprite(...this.enemyKey(e));
      this.drawActor('enemy', sp, ENEMY_X, dt, true, false, false);
      if (s.buff.mark > 0) { x.fillStyle = PAL.R; const my = GROUND - sp.h - 12 + Math.round(Math.sin(this.t * 5)); x.fillRect(ENEMY_X - 1, my, 3, 1); x.fillRect(ENEMY_X, my - 1, 1, 3); }
      if (!e.boss) this.bar(ENEMY_X - 14, GROUND - sp.h - 6, 28, e.hp / e.maxHp, PAL.R);
      if (e.sunder) { // Sunder stacks: little cracks over the enemy
        const sy = e.boss ? 10 : GROUND - sp.h - 10, sx = ENEMY_X - e.sunder * 2 + 1;
        for (let i = 0; i < e.sunder; i++) { x.fillStyle = PAL.k; x.fillRect(sx + i * 4 - 1, sy - 1, 3, 4); x.fillStyle = '#ff8a5a'; x.fillRect(sx + i * 4, sy, 1, 2); }
      }
    }
    if (this.dying) {
      const d = this.dying; d.t += dt;
      const k = d.t / (d.boss ? 0.9 : 0.45);
      if (k >= 1) this.dying = null;
      else {
        x.globalAlpha = 1 - k;
        const img = flipCache(d.spr, true);
        const sc = img.width / d.spr.w;
        x.drawImage(img, 0, 0, img.width, Math.ceil(d.spr.h * (1 - k * 0.6)) * sc, ENEMY_X - d.spr.w / 2, GROUND - d.spr.h + Math.round(d.spr.h * k * 0.6), d.spr.w, Math.ceil(d.spr.h * (1 - k * 0.6)));
        x.globalAlpha = 1;
      }
    }

    // particles
    this.drawSmoke(dt); this.drawSparks(dt); this.drawCoins(dt);
    // fog in front, very faint
    x.globalAlpha = 0.1; x.drawImage(fog, -((this.t * 7) % W) - 40, GROUND - 14, W * 2, 24); x.globalAlpha = 1;
    this.drawNums(dt);

    x.setTransform(PXU, 0, 0, PXU, 0, 0);
    // HUD inside the scene: boss bar and party bar
    if (e && e.boss) {
      this.bar(20, 4, W - 40, e.hp / e.maxHp, PAL.R, true);
      // boss clock, red and pulsing in the last ten seconds
      const left = Math.max(0, Math.ceil(s.bossClock ?? T.bossTimeLimit)), hurry = left <= 10;
      if (!hurry || Math.floor(this.t * 4) % 2 === 0) drawText(x, left + 's', W - 17, 3, hurry ? '#ff5a3a' : PAL.b);
      x.fillStyle = hurry ? '#ff5a3a' : PAL.l; x.fillRect(20, 9, Math.round((W - 40) * Math.max(0, (s.bossClock ?? T.bossTimeLimit) / T.bossTimeLimit)), 1);
    }
    for (const h of ['wren', 'orrin', 'sable']) {
      if (!heroActive(s, h)) continue;
      const st = s.heroes[h];
      this.bar(HERO_X[h] - 9, H - 6, 18, Math.max(0, st.hp) / maxHp(s, h), st.down > 0 ? '#5a3a3a' : veil ? '#8c96aa' : '#7fae5a', false);
    }
    if (allDown) drawText(x, 'down', 30, H - 16, PAL.R);
    else if (s.resting && !s.enemy) drawText(x, 'resting', 26, H - 16, PAL.l);
  }

  // Hollow Saint skins: a soft inner fire and embers drifting up from the hero
  drawAura(color, cx, dt) {
    const x = this.x, g = lampGlow(color, 84), pulse = 0.35 + 0.15 * Math.sin(this.t * 2.4 + cx);
    x.globalCompositeOperation = 'lighter'; x.globalAlpha = pulse;
    x.drawImage(g, Math.round(cx - 14), GROUND - 26, 28, 28);
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    this.auraAcc = (this.auraAcc || 0) + dt;
    if (this.auraAcc > 0.09) {
      this.auraAcc = 0;
      const p = this.sparks.get();
      Object.assign(p, { x: cx - 6 + Math.random() * 12, y: GROUND - 4 - Math.random() * 16, vx: (Math.random() - 0.5) * 6, vy: -14 - Math.random() * 10, life: 0, max: 0.7 + Math.random() * 0.5, color: Math.random() < 0.3 ? '#ffd27a' : color, float: true });
    }
  }

  drawActor(key, sp, cx, dt, flip, veil, down) {
    const x = this.x, a = this.anim[key];
    if (sp.aura && !down) this.drawAura(sp.aura, cx, dt);
    a.lunge = Math.max(0, a.lunge - dt * 6); a.hurt = Math.max(0, a.hurt - dt);
    if (a.enter !== undefined) a.enter = Math.max(0, a.enter - dt * 4);
    const dir = flip ? -1 : 1;
    // positions snap to thirds of a unit (2 canvas pixels), so motion is smoother than whole units
    const q = v => Math.round(v * 3) / 3;
    const lunge = q(Math.sin(a.lunge * Math.PI) * (sp.ax ? 3 : 6)) * dir; // heroes move less: their poses carry the swing
    const enter = a.enter ? Math.round(a.enter * a.enter * 24) : 0;
    const bob = q((Math.sin(this.t * 3 + cx) + 1) * 0.5);
    // during hitstop the struck enemy shudders by a third of a unit
    const jit = this.freeze > 0 && key === 'enemy' ? (Math.floor(performance.now() / 34) % 2 ? 1 / 3 : -1 / 3) : 0;
    const ax = sp.ax ?? sp.w / 2, body = sp.ax ? 15 : sp.w;
    const px = q(cx - ax + lunge + enter + jit), py = GROUND - sp.h + bob - (down ? -4 : 0);
    // contact shadow
    x.globalAlpha = 0.45; x.fillStyle = '#000'; x.fillRect(Math.round(cx - body / 3), GROUND - 1, Math.round(body * 2 / 3), 2); x.globalAlpha = 1;
    if (veil || down) x.globalAlpha = down ? 0.35 : 0.55;
    x.drawImage(flip ? flipCache(sp) : sp.img, px, py, sp.w, sp.h);
    if (a.hurt > 0.04) { x.globalAlpha = Math.min(0.7, (a.hurt - 0.04) * 12); x.drawImage(flip ? flipCache(sp, false, true) : sp.flash, px, py, sp.w, sp.h); }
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
      p.vy += (p.float ? -8 : 120) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.float) x.globalAlpha = 1 - p.life / p.max;
      x.fillStyle = p.color; x.fillRect(Math.round(p.x * 2) / 2, Math.round(p.y * 2) / 2, 0.5, 0.5); x.globalAlpha = 1;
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
      const cx = Math.round(p.x), cy = Math.round(p.y);
      x.fillRect(cx - r, cy - r + 1, r * 2, r * 2 - 2);
      x.fillRect(cx - r + 1, cy - r, r * 2 - 2, 1);
      x.fillRect(cx - r + 1, cy + r - 1, r * 2 - 2, 1);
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
        x.fillStyle = p.v > 1.2 ? '#6c7690' : '#454d63'; x.fillRect(Math.round(p.x * 3) / 3, Math.round(p.y * 3) / 3, 1 / 3, 2.5); // thin streaks
      } else if (kind === 'embers') {
        p.y -= 14 * p.v * dt; p.x += Math.sin(this.t * 2 + p.v * 10) * 6 * dt;
        if (p.y < -2) { p.y = GROUND + 2; p.x = Math.random() * W; }
        x.fillStyle = p.v > 1.1 ? '#ffb060' : '#c0502a'; x.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
      } else if (kind === 'snow') {
        p.y += 9 * p.v * dt; p.x += (Math.sin(this.t * 0.8 + p.v * 9) * 6 - 3) * dt;
        if (p.y > GROUND + 4) { p.y = -2; p.x = Math.random() * W; }
        x.fillStyle = p.v > 1.2 ? '#f4f6ff' : '#a8b0c8'; x.fillRect(Math.round(p.x), Math.round(p.y), p.v > 1.3 ? 2 : 1, 1);
      } else if (kind === 'spores') {
        p.y -= 5 * p.v * dt; p.x += Math.sin(this.t * 1.3 + p.v * 7) * 4 * dt;
        if (p.y < -2) { p.y = GROUND + 2; p.x = Math.random() * W; }
        x.globalAlpha = 0.5 + 0.5 * Math.sin(this.t * 3 + p.v * 20); x.fillStyle = '#c8e070'; x.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); x.globalAlpha = 1;
      } else if (kind === 'petals' || kind === 'leaves') {
        p.y += 12 * p.v * dt; p.x += (Math.sin(this.t * 2 + p.v * 9) * 14 - 6) * dt;
        if (p.y > GROUND + 4) { p.y = -2; p.x = Math.random() * (W + 20); }
        if (p.x < -3) p.x += W + 6;
        x.fillStyle = kind === 'petals' ? (p.v > 1.1 ? '#ffb0c8' : '#c06a8a') : (p.v > 1.1 ? '#a0703a' : '#6a4a2a');
        x.fillRect(Math.round(p.x), Math.round(p.y), Math.sin(this.t * 6 + p.v * 30) > 0 ? 2 : 1, 1);
      } else if (kind === 'dust') {
        p.y += 2 * p.v * dt; p.x += Math.sin(this.t * 0.5 + p.v * 9) * 2 * dt;
        if (p.y > GROUND + 4) { p.y = -2; p.x = Math.random() * W; }
        x.globalAlpha = 0.35 + 0.3 * Math.sin(this.t + p.v * 13); x.fillStyle = '#d8ccb0'; x.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); x.globalAlpha = 1;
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
      const c = makeCanvas(sp.img.width, sp.img.height), x = c.getContext('2d');
      x.translate(sp.img.width, 0); x.scale(-1, 1); x.drawImage(sp[k], 0, 0); f[k] = c;
    }
    flips.set(sp, f);
  }
  return flash ? f.flash : f.img;
}
