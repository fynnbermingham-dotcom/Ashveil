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

// ---------- recorded tracks: fetched once (the service worker keeps them), decoded into Web Audio ----------
// Everything plays inside one AudioContext. (Routing <audio> elements into Web Audio garbles the sound
// on iPhone, so recorded music is decoded to a buffer instead; only the playing track stays decoded.)
const files = {}, failed = {};
function getFile(key) {
  if (files[key]) return files[key];
  files[key] = fetch(RECORDED[key].file).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
    .catch(e => { failed[key] = true; delete files[key]; throw e; });
  return files[key];
}
function decode(ctx, bytes) {
  // decodeAudioData detaches its input, so hand it a copy; the callback form also works on older Safari.
  return new Promise((ok, no) => { const p = ctx.decodeAudioData(bytes.slice(0), ok, no); if (p && p.catch) p.catch(no); });
}
function recordedPlayer(ctx, out, buffer, LEVEL = 1) {
  // Copies of the buffer take turns so the loop point is a 4 s crossfade, not a gap.
  const XF = Math.min(4, buffer.duration / 4), bus = ctx.createGain(); bus.gain.value = 0.0001; bus.connect(out);
  let stopped = false, timer = null, startedAt = 0, live = [];
  function voice(when, fadeIn) {
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buffer; s.connect(g).connect(bus);
    g.gain.setValueAtTime(fadeIn ? 0.0001 : 1, when); if (fadeIn) g.gain.exponentialRampToValueAtTime(1, when + XF);
    const end = when + buffer.duration; g.gain.setValueAtTime(1, end - XF); g.gain.exponentialRampToValueAtTime(0.0001, end);
    s.start(when); s.stop(end + 0.05); live.push(s); s.onended = () => { live = live.filter(x => x !== s); };
    startedAt = when;
    // queue the next copy a little before it is needed
    timer = setTimeout(() => { if (!stopped) voice(end - XF, true); }, Math.max(0, (end - XF - ctx.currentTime - 1.5) * 1000));
  }
  voice(ctx.currentTime + 0.05, false);
  const t = ctx.currentTime; bus.gain.setValueAtTime(0.0001, t); bus.gain.exponentialRampToValueAtTime(LEVEL, t + 3);
  return {
    stop(s = 3) {
      stopped = true; clearTimeout(timer); const t = ctx.currentTime;
      bus.gain.cancelScheduledValues(t); bus.gain.setValueAtTime(Math.max(0.0001, bus.gain.value), t); bus.gain.exponentialRampToValueAtTime(0.0001, t + s);
      setTimeout(() => { live.forEach(x => { try { x.stop(); } catch (e) { /* done */ } }); bus.disconnect(); }, s * 1000 + 300);
    },
    get time() { return ctx.currentTime - startedAt; },
    pause() { /* the whole AudioContext is suspended in the background */ },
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

// The soundtrack is switched off for now (it screeched on henk's iPhone). Set to true to bring it back;
// audio.js would then need its music bus again (see git history, version 1.7).
export const SOUNDTRACK = false;

export function createMusic() {
  if (!SOUNDTRACK) return { update() {}, setHidden() {}, playing: null, recordedTime: null };
  let gen = null, ctx = null, out = null, want = null, playing = null, rec = null, recKey = null, since = 0, hidden = false;
  A.whenReady((c, o) => { ctx = c; out = o; gen = startScore(c, o); });
  function stopRec() { if (rec) { rec.stop(); rec = null; recKey = null; } }
  function go(name) {
    playing = name; since = performance.now();
    if (!name) { stopRec(); gen.set(null); return; }
    if (name.startsWith('rec:')) {
      const key = name.slice(4), fb = RECORDED[key].fallback;
      if (failed[key]) { stopRec(); gen.set(fb); return; }
      gen.set(fb); // generated boss music covers the moment until the file is ready
      getFile(key).then(bytes => decode(ctx, bytes)).then(buf => {
        if (playing !== name || recKey === key) return;
        stopRec(); gen.set(null); rec = recordedPlayer(ctx, out, buf, RECORDED[key].level || 1); recKey = key;
      }).catch(e => { failed[key] = true; console.warn('music:', key, e && e.message); });
    } else { stopRec(); gen.set(name); }
  }
  return {
    // call a few times a second
    update(s, modalOpen) {
      if (!gen || hidden) return;
      want = A.musicOn() ? trackFor(s, modalOpen) : null;
      if (want) for (const k of upcoming(s)) if (!failed[k]) getFile(k).catch(() => {});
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
