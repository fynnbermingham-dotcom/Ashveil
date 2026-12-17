// Small synthesised sound effects plus the mixer. No files, starts after the first touch (iOS rule).
// Mixer: sfx bus ("master" below, kept for the effects) and music bus, both into one main gain.
let ctx = null, main = null, master = null, music = null, enabled = true, lastAt = {};
let vol = { music: 0.6, sfx: 0.8 }, onReady = null, hidden = false;

function applyGains() {
  if (!ctx) return; const t = ctx.currentTime;
  main.gain.setTargetAtTime(enabled ? 1 : 0, t, 0.05);
  master.gain.setTargetAtTime(0.35 * vol.sfx * 1.25, t, 0.05);
  music.gain.setTargetAtTime(0.9 * vol.music * vol.music, t, 0.3);
}
export function setSound(on, musicVol, sfxVol) {
  enabled = on;
  if (musicVol !== undefined) vol.music = Math.max(0, Math.min(1, musicVol / 100));
  if (sfxVol !== undefined) vol.sfx = Math.max(0, Math.min(1, sfxVol / 100));
  applyGains();
}
export const musicOn = () => enabled && vol.music > 0;
// The music module asks for the context and its bus once audio is unlocked.
export function whenReady(fn) { if (ctx) fn(ctx, music); else onReady = fn; }
export function unlock() {
  if (ctx) { if (ctx.state !== 'running' && ctx.state !== 'closed' && !hidden) ctx.resume().catch(() => {}); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  try { ctx = new AC({ latencyHint: 'playback' }); } catch (e) { ctx = new AC(); } // bigger buffers: no crackle when the phone is busy
  main = ctx.createGain(); main.connect(ctx.destination);
  master = ctx.createGain(); master.connect(main); music = ctx.createGain(); music.gain.value = 0; music.connect(main);
  applyGains();
  if (onReady) { const f = onReady; onReady = null; f(ctx, music); }
}
// Stop all sound while the app is in the background (saves battery, no music from a locked phone).
export function setHidden(h) {
  hidden = h; if (!ctx) return;
  if (h) ctx.suspend().catch(() => {}); else ctx.resume().catch(() => {});
}
let noiseBuf = null;
function noise() {
  if (!noiseBuf) { noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = ctx.createBufferSource(); s.buffer = noiseBuf; return s;
}
function env(g, t, a, peak, dur) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); }
function tone(freq, dur, type = 'square', peak = 0.2, slide = 0, delay = 0) {
  const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  env(g, t, 0.005, peak, dur); o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.02);
}
function hiss(dur, freq, peak = 0.25, delay = 0) {
  const t = ctx.currentTime + delay, n = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.2;
  env(g, t, 0.003, peak, dur); n.connect(f).connect(g).connect(master); n.start(t); n.stop(t + dur + 0.02);
}
// rate-limit so held taps don't turn into a buzz
function ok(name, gap) { const now = performance.now(); if (now - (lastAt[name] || 0) < gap) return false; lastAt[name] = now; return true; }

export function play(name, strong = false) {
  if (!ctx || !enabled) return;
  const p = 1 + (Math.random() - 0.5) * 0.12;
  switch (name) {
    case 'hit': if (ok('hit', 60)) { hiss(0.06, 2200 * p, 0.18); tone(140 * p, 0.05, 'square', 0.05, -60); } break;
    case 'crit': if (ok('crit', 80)) { hiss(0.1, 3200 * p, 0.25); tone(90, 0.12, 'sawtooth', 0.1, -50); } break;
    case 'hurt': if (ok('hurt', 120)) { tone(110 * p, 0.12, 'sawtooth', strong ? 0.14 : 0.07, -60); } break;
    case 'coin': if (ok('coin', 90)) { tone(1320 * p, 0.05, 'square', 0.05); tone(1760 * p, 0.07, 'square', 0.05, 0, 0.05); } break;
    case 'kill': hiss(0.18, 700, 0.2); tone(80, 0.2, 'triangle', 0.18, -40); break;
    case 'boss': hiss(0.6, 400, 0.3); tone(60, 0.7, 'sawtooth', 0.2, -30); tone(220, 0.4, 'triangle', 0.08, -100, 0.15); break;
    case 'level': [392, 494, 587, 784].forEach((f, i) => tone(f, 0.12, 'triangle', 0.09, 0, i * 0.07)); break;
    case 'skill': hiss(0.25, 900, 0.2); tone(300, 0.2, 'triangle', 0.08, -200); break;
    case 'heal': [523, 659].forEach((f, i) => tone(f, 0.2, 'sine', 0.08, 0, i * 0.08)); break;
    case 'buy': if (ok('buy', 50)) tone(660 * p, 0.04, 'square', 0.04, 200); break;
    case 'fall': tone(200, 0.8, 'sawtooth', 0.12, -170); break;
    case 'deed': [523, 784, 1046].forEach((f, i) => tone(f, 0.18, 'triangle', 0.08, 0, i * 0.09)); break;
    case 'ui': if (ok('ui', 40)) tone(500, 0.03, 'square', 0.03); break;
  }
}
