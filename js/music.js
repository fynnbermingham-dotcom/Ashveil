// Music for Ashveil: picks what plays. A generated score (score.js: one song per chapter, camp and
// bosses) plus a few recorded orchestral tracks for the great bosses (see RECORDED, credits in Camp).
import * as A from './audio.js';
import { chapterOf } from './logic.js';
import { TUNE as T } from './data.js';
import { startScore } from './score.js';

const CHAPTER_TRACK = ['lowgate', 'harbour', 'hollow', 'highspire', 'catacombs', 'pale'];
// Recorded tracks, CC BY 4.0. Trimmed and levelled copies live in music/. Each loops with a crossfade.
export const RECORDED = {
  balefire: { file: 'music/balefire.m4a', title: 'Balefire', by: 'Scott Buckley', fallback: 'boss' },
  ambush: { file: 'music/ambush.m4a', title: 'Ambush', by: 'Scott Buckley', fallback: 'boss' },
  void: { file: 'music/eyes-in-the-void.m4a', title: 'Eyes In The Void', by: 'Scott Buckley', fallback: 'bossFinal' },
};
export const CREDITS = Object.values(RECORDED).map(r => `‘${r.title}’ by ${r.by}, released under CC-BY 4.0. www.scottbuckley.com.au`);

// ---------- recorded tracks: fetched once (the service worker keeps them), played from a blob ----------
const blobs = {}, failed = {};
function getBlob(key) {
  if (blobs[key]) return blobs[key];
  blobs[key] = fetch(RECORDED[key].file).then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); })
    .then(b => URL.createObjectURL(b)).catch(e => { failed[key] = true; delete blobs[key]; throw e; });
  return blobs[key];
}
function recordedPlayer(ctx, out, url) {
  // Two <audio> elements take turns so the loop point is a 4 s crossfade, not a gap.
  const XF = 4, bus = ctx.createGain(), LEVEL = 1.0; // recordings sit a little under the generated mix bus.gain.value = 0.0001; bus.connect(out);
  const els = [0, 1].map(() => { const a = new Audio(url); a.preload = 'auto'; a.playsInline = true; const g = ctx.createGain(); g.gain.value = 0; ctx.createMediaElementSource(a).connect(g).connect(bus); return { a, g }; });
  let cur = 0, timer = null, stopped = false;
  const fade = (g, to, s) => { const t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(to, t + s); };
  function start(i) { const e = els[i]; e.a.currentTime = 0; e.a.play().catch(() => {}); fade(e.g, 1, i === cur && !timer ? 0.05 : XF); }
  start(0); fade(bus.gain, LEVEL, 3);
  timer = setInterval(() => {
    const e = els[cur]; if (stopped || !e.a.duration) return;
    if (e.a.currentTime > e.a.duration - XF - 0.3) { const old = e; cur = 1 - cur; start(cur); fade(old.g, 0, XF); setTimeout(() => old.a.pause(), XF * 1000 + 200); }
  }, 200);
  return {
    stop(s = 3) { stopped = true; clearInterval(timer); fade(bus.gain, 0, s); setTimeout(() => { els.forEach(e => { e.a.pause(); e.a.removeAttribute('src'); e.a.load(); }); bus.disconnect(); }, s * 1000 + 300); },
    pause(p) { els.forEach((e, i) => { if (p) e.a.pause(); else if (i === cur) e.a.play().catch(() => {}); }); },
  };
}

// ---------- director: picks what should play from the game state ----------
export function trackFor(s, modalOpen) {
  if (modalOpen) return 'camp';
  const st = s.stage, story = ((st - 1) % T.chapterEnd) + 1, ch = chapterOf(story);
  if (s.enemy && s.enemy.boss) {
    if (story === T.chapterEnd) return 'rec:void';
    if (ch && story === ch.to) return ch.n <= 3 ? 'rec:balefire' : 'rec:ambush';
    return 'boss';
  }
  return CHAPTER_TRACK[(ch ? ch.n : 6) - 1];
}
// Which recorded track is coming up soon, so it can be fetched before the fight.
function upcoming(s) {
  const story = ((s.stage - 1) % T.chapterEnd) + 1, ch = chapterOf(story);
  if (!ch || ch.to - story > T.bossEvery) return null;
  return ch.to === T.chapterEnd ? 'void' : ch.n <= 3 ? 'balefire' : 'ambush';
}

export function createMusic() {
  let gen = null, ctx = null, out = null, want = null, playing = null, rec = null, recKey = null, since = 0, hidden = false;
  A.whenReady((c, o) => { ctx = c; out = o; gen = startScore(c, o); });
  function stopRec() { if (rec) { rec.stop(); rec = null; recKey = null; } }
  function go(name) {
    playing = name; since = performance.now();
    if (!name) { stopRec(); gen.set(null); return; }
    if (name.startsWith('rec:')) {
      const key = name.slice(4), fb = RECORDED[key].fallback;
      if (failed[key] || typeof Audio === 'undefined') { stopRec(); gen.set(fb); return; }
      gen.set(fb); // generated boss music covers the moment until the file is ready
      getBlob(key).then(url => {
        if (playing !== name || recKey === key) return;
        stopRec(); gen.set(null); rec = recordedPlayer(ctx, out, url); recKey = key;
      }).catch(() => {});
    } else { stopRec(); gen.set(name); }
  }
  return {
    // call a few times a second
    update(s, modalOpen) {
      if (!gen || hidden) return;
      want = A.musicOn() ? trackFor(s, modalOpen) : null;
      const next = upcoming(s); if (want && next && !failed[next]) getBlob(next).catch(() => {});
      if (want === playing) return;
      // leaving a boss fight: let the boss music breathe a little before the chapter returns
      const held = performance.now() - since;
      const fight = n => n === 'boss' || (n && n.startsWith('rec:'));
      if (fight(playing) && want && !fight(want) && want !== 'camp' && held < 12000) return;
      go(want);
    },
    setHidden(h) { hidden = h; if (rec) rec.pause(h); },
    get playing() { return playing; },
  };
}
