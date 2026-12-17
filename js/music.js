// Music for Ashveil: picks what plays. Recorded tracks where we have them (henk's phonk tracks for
// the Saltreach, Highspire and boss fights; Scott Buckley's orchestral themes for the great bosses),
// and the generated score (score.js) everywhere else and whenever a file can't be loaded.
import * as A from './audio.js';
import { chapterOf } from './logic.js';
import { TUNE as T } from './data.js';
import { startScore } from './score.js';

// Chapter songs: 'rec:' means a recorded file, with the generated song as its fallback.
const CHAPTER_TRACK = ['lowgate', 'rec:harbour', 'hollow', 'rec:cathedral', 'catacombs', 'pale'];
// Recorded tracks live in music/ (levelled AAC). Each loops with a crossfade.
export const RECORDED = {
  harbour: { file: 'music/foggy-harbour.m4a', title: 'Foggy Harbour', by: 'henk', fallback: 'harbour', level: 0.8 },
  cathedral: { file: 'music/cold-cathedral.m4a', title: 'Cold Cathedral', by: 'henk', fallback: 'highspire', level: 0.8 },
  bossBattle: { file: 'music/boss-battle.m4a', title: 'Boss Battle', by: 'henk', fallback: 'boss', level: 0.8, boss: true },
  balefire: { file: 'music/balefire.m4a', title: 'Balefire', by: 'Scott Buckley', cc: true, fallback: 'boss', boss: true },
  ambush: { file: 'music/ambush.m4a', title: 'Ambush', by: 'Scott Buckley', cc: true, fallback: 'boss', boss: true },
  void: { file: 'music/eyes-in-the-void.m4a', title: 'Eyes In The Void', by: 'Scott Buckley', cc: true, fallback: 'bossFinal', boss: true },
};
export const CREDITS = [
  '‘Foggy Harbour’, ‘Cold Cathedral’ and ‘Boss Battle’ made for Ashveil by henk with Suno.',
  ...Object.values(RECORDED).filter(r => r.cc).map(r => `‘${r.title}’ by ${r.by}, released under CC-BY 4.0. www.scottbuckley.com.au`),
];

// ---------- recorded tracks: fetched once (the service worker keeps them), played from a blob ----------
const blobs = {}, failed = {};
function getBlob(key) {
  if (blobs[key]) return blobs[key];
  blobs[key] = fetch(RECORDED[key].file).then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); })
    .then(b => URL.createObjectURL(b)).catch(e => { failed[key] = true; delete blobs[key]; throw e; });
  return blobs[key];
}
function recordedPlayer(ctx, out, url, LEVEL = 1) {
  // Two <audio> elements take turns so the loop point is a 4 s crossfade, not a gap.
  const XF = 4, bus = ctx.createGain(); bus.gain.value = 0.0001; bus.connect(out);
  const els = [0, 1].map(() => { const a = new Audio(url); a.preload = 'auto'; a.playsInline = true; const g = ctx.createGain(); g.gain.value = 0; ctx.createMediaElementSource(a).connect(g).connect(bus); return { a, g }; });
  let cur = 0, timer = null, stopped = false;
  const fade = (p, to, s) => { const t = ctx.currentTime; p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(to, t + s); };
  function start(i) { const e = els[i]; e.a.currentTime = 0; e.a.play().catch(() => {}); fade(e.g.gain, 1, i === cur && !timer ? 0.05 : XF); }
  start(0); fade(bus.gain, LEVEL, 3);
  timer = setInterval(() => {
    const e = els[cur]; if (stopped || !e.a.duration) return;
    if (e.a.currentTime > e.a.duration - XF - 0.3) { const old = e; cur = 1 - cur; start(cur); fade(old.g.gain, 0, XF); setTimeout(() => old.a.pause(), XF * 1000 + 200); }
  }, 200);
  return {
    stop(s = 3) { stopped = true; clearInterval(timer); fade(bus.gain, 0, s); setTimeout(() => { els.forEach(e => { e.a.pause(); e.a.removeAttribute('src'); e.a.load(); }); bus.disconnect(); }, s * 1000 + 300); },
    get time() { return els[cur].a.currentTime; },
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
    return 'rec:bossBattle';
  }
  return CHAPTER_TRACK[(ch ? ch.n : 6) - 1];
}
// Which recorded track is coming up soon, so it can be fetched before the fight.
// Which recorded tracks are needed now or soon, so they are fetched before they play.
function upcoming(s) {
  const story = ((s.stage - 1) % T.chapterEnd) + 1, ch = chapterOf(story), list = ['bossBattle'];
  const own = CHAPTER_TRACK[(ch ? ch.n : 6) - 1]; if (own.startsWith('rec:')) list.push(own.slice(4));
  if (ch && ch.to - story <= T.bossEvery) list.push(ch.to === T.chapterEnd ? 'void' : ch.n <= 3 ? 'balefire' : 'ambush');
  return list;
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
        stopRec(); gen.set(null); rec = recordedPlayer(ctx, out, url, RECORDED[key].level || 1); recKey = key;
      }).catch(e => console.warn("music:", key, e && e.message));
    } else { stopRec(); gen.set(name); }
  }
  return {
    // call a few times a second
    update(s, modalOpen) {
      if (!gen || hidden) return;
      want = A.musicOn() ? trackFor(s, modalOpen) : null;
      if (want) for (const k of upcoming(s)) if (!failed[k]) getBlob(k).catch(() => {});
      if (want === playing) return;
      // leaving a boss fight: let the boss music breathe a little before the chapter returns
      const held = performance.now() - since;
      const fight = n => n === 'boss' || (n && n.startsWith('rec:') && RECORDED[n.slice(4)].boss);
      if (fight(playing) && want && !fight(want) && want !== 'camp' && held < 12000) return;
      go(want);
    },
    setHidden(h) { hidden = h; if (rec) rec.pause(h); },
    get playing() { return playing; },
    get recordedTime() { return rec ? rec.time : null; },
  };
}
