// Boot, fixed-step loop, input, saving and offline catch-up.
import * as L from './logic.js';
import { TUNE as T, DEEDS, SKILLS } from './data.js';
import { Renderer, W, H, PXU } from './render.js';
import { UI } from './ui.js';
import { save, load, askPersist } from './save.js';
import * as A from './audio.js';
import { createMusic } from './music.js';
import { fmt } from './format.js';

const canvas = document.getElementById('scene');
const STEP = 1 / T.logicHz;

const game = {
  s: null, renderer: new Renderer(canvas), ui: null, away: null,
  feed(ev) { pending.push(...ev); },
  toast(t, red) { game.ui && game.ui.toast(t, red); },
  setState(st) { game.s = st; game.renderer.dying = null; save(st); game.applySettings(); game.ui.show(game.ui.tab); },
  applySettings() { const st = game.s.settings; A.setSound(st.sound, st.music, st.sfx); game.renderer.shakeOn = game.s.settings.shake; },
};
const pending = [];
const music = createMusic();

// ---------- load ----------
const loaded = load();
if (loaded) {
  game.s = loaded.state;
  const away = (Date.now() - (game.s.savedAt || Date.now())) / 1000;
  if (away > 10) game.away = L.catchUp(game.s, away);
} else game.s = L.newState();
game.ui = new UI(game);
game.applySettings();
if (loaded && loaded.from !== 'ashveil.save') game.toast('Your main save was damaged. Restored from a backup.', true);

// ---------- layout: integer pixel scale ----------
function fit() {
  const wrap = document.getElementById('scenewrap');
  const avail = Math.min(window.innerWidth, 480);
  const dpr = window.devicePixelRatio || 1;
  // fill the width, snapped to whole device pixels; cap the height so the menus keep room
  let raw = Math.min(avail / W, window.innerHeight * 0.38 / H);
  // Best: every canvas pixel covers a whole number of device pixels, so no pixel is drawn wider than
  // its neighbour (iPhone 14: 2 pt per unit = 6 device px = exactly 1 canvas px each).
  let scale = Math.floor(raw * dpr / PXU) * PXU / dpr;
  // If that would shrink the scene a lot (some 2x screens), fall back to whole device pixels per unit.
  if (scale < raw * 0.8) scale = Math.max(1, Math.floor(raw * dpr) / dpr);
  canvas.style.width = W * scale + 'px'; canvas.style.height = H * scale + 'px';
  wrap.style.height = H * scale + 'px';
  game.scale = scale;
}
window.addEventListener('resize', fit); fit();

// ---------- input: tap and hold on the fight ----------
let holding = false, holdAcc = 0;
canvas.addEventListener('pointerdown', e => {
  e.preventDefault(); A.unlock(); askPersistOnce();
  if (game.ui.modalOpen) return;
  holding = true; holdAcc = 0;
  const ev = []; L.tap(game.s, ev); pending.push(...ev);
});
['pointerup', 'pointercancel', 'pointerleave'].forEach(t => canvas.addEventListener(t, () => { holding = false; }));
document.addEventListener('pointerdown', () => A.unlock(), { once: false, passive: true });
let persistAsked = false;
function askPersistOnce() { if (!persistAsked) { persistAsked = true; askPersist(); } }

// ---------- sheets (story / away) ----------
function nextSheet() {
  if (game.ui.modalOpen) return;
  if (game.away) { const r = game.away; game.away = null; if (r.seconds >= 60) { game.ui.showAway(r); return; } }
  const s = game.s;
  while (s.storyQueue.length) {
    const k = s.storyQueue.shift();
    if (k.startsWith('boss')) { game.ui.showBossScene(k); continue; } // boss scenes never pause the fight
    if (game.ui.showStory(k)) return;
  }
}
document.getElementById('modalNext').addEventListener('click', () => { A.unlock(); A.play('ui'); game.ui.hideModal(); nextSheet(); });

// ---------- events -> sound and toasts ----------
function handle(ev) {
  const s = game.s;
  for (const e of ev) {
    switch (e.t) {
      case 'swing': A.play(e.crit ? 'crit' : 'hit'); break;
      case 'tap': A.play(e.crit ? 'crit' : 'hit'); break;
      case 'kill': A.play(e.boss ? 'boss' : 'kill'); A.play('coin'); break;
      case 'enemyHit': if (!e.blocked) A.play('hurt', !!(s.enemy && s.enemy.boss)); break;
      case 'level': A.play('level'); game.ui.toast(`Level ${e.level}. A skill point to spend.`); break;
      case 'skill': A.play(e.id === 'mend' ? 'heal' : 'skill'); break;
      case 'joined': A.play('deed'); game.ui.toast((e.who === 'wren' ? 'Wren' : 'Brother Orrin') + ' joins the party!'); break;
      case 'chapter': A.play('deed'); game.ui.toast('Chapter ' + e.n + ' complete'); break;
      case 'skillUnlock': game.ui.toast('New skill unlocked: ' + (SKILL_NAMES[e.id] || e.id)); break;
      case 'down': A.play('hurt', true); break;
      case 'deed': A.play('deed'); game.ui.toast('Deed done: ' + (DEED_NAMES[e.id] || e.id)); if (e.id === 'hollowsaint') { game.ui.toast('The Hollow Saint skins are yours (Party tab).'); game.renderer.addShake(0.8); } break;
      case 'fall': A.play('fall'); game.ui.toast(e.timeout ? `Out of time! The boss holds. Back to stage ${s.stage}, nothing is lost.` : `The party fell back to stage ${s.stage}. Nothing is lost.`, true); break;
    }
  }
}
const DEED_NAMES = Object.fromEntries(DEEDS.map(d => [d.id, d.name]));
const SKILL_NAMES = Object.fromEntries(SKILLS.map(d => [d.id, d.name]));

// ---------- main loop ----------
let last = performance.now(), acc = 0, uiAcc = 0, saveAcc = 0, deedAcc = 0, tipAcc = 0;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.25, (now - last) / 1000); last = now;
  const s = game.s;
  const paused = game.ui.modalOpen;
  if (!paused) {
    if (holding && s.settings.holdTap) {
      holdAcc += dt * T.holdTapRate;
      while (holdAcc >= 1) { holdAcc--; L.tap(s, pending); }
    }
    acc += dt; L.countPlayTime(s, dt);
    while (acc >= STEP) { L.tick(s, STEP, pending); acc -= STEP; }
    deedAcc += dt; if (deedAcc > 1) { deedAcc = 0; L.checkDeeds(s, pending); }
  }
  if (pending.length) { game.renderer.events(pending, s); handle(pending); pending.length = 0; }
  // coins fly to the gold counter
  const gr = document.getElementById('gold').getBoundingClientRect(), cr = canvas.getBoundingClientRect();
  game.renderer.coinTarget = { x: (gr.left - cr.left) / game.scale, y: (gr.top - cr.top) / game.scale };
  game.renderer.frame(paused ? 0 : dt, s);
  uiAcc += dt; if (uiAcc > 0.2) { uiAcc = 0; game.ui.update(); music.update(s, paused); }
  tipAcc += dt; if (tipAcc > 12) { tipAcc = 0; game.ui.nextTip(); }
  saveAcc += dt; if (saveAcc > 5) { saveAcc = 0; save(s); }
  if (!paused && (s.storyQueue.length || game.away)) nextSheet();
}
requestAnimationFrame(frame);

// ---------- background / return ----------
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  A.setHidden(document.hidden); music.setHidden(document.hidden);
  if (document.hidden) { hiddenAt = Date.now(); holding = false; save(game.s); }
  else if (hiddenAt) {
    const secs = (Date.now() - hiddenAt) / 1000; hiddenAt = 0;
    if (secs > 3) { const r = L.catchUp(game.s, secs); if (secs >= 60) game.away = r; save(game.s); }
    last = performance.now(); acc = 0;
  }
});
window.addEventListener('pagehide', () => save(game.s));

// ---------- offline support ----------
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  // When a new version takes over, reload once so the new files are used straight away (the game saves first).
  const hadController = !!navigator.serviceWorker.controller;
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloaded) return;
    reloaded = true;
    try { save(game.s); } catch (e) { /* saving is best effort here */ }
    location.reload();
  });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
    reg.update();
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update(); });
  }).catch(() => {});
}

// handy for testing in the console
window.__ashveil = { game, L, fmt, music };
