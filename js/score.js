// Ashveil's generated score, dark phonk: a grim bed (drone, wind, bells, choir) under trap drums,
// a distorted 808 and a written cowbell (or lute, choir) hook per track. Songs run in sections (intro, groove, theme A A B A, breakdown) and loop,
// so the hook comes back often enough to stick but never plays for hours without a break.
// startScore(ctx, out) -> { set(name), stop(), prerender(sec) }. Tracks crossfade over ~3 s.
const N = m => 440 * Math.pow(2, (m - 69) / 12);
const SC = {
  aeolian: [0, 2, 3, 5, 7, 8, 10], phrygian: [0, 1, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10],
  harmonic: [0, 2, 3, 5, 7, 8, 11], hijaz: [0, 1, 4, 5, 7, 8, 10],
};
const _ = null, o = '.'; // rest, hold
// Melodies: one bar = 8 eighth notes. Numbers are scale steps from the root (7 = octave up).
// Progressions: scale step of each bar's chord root (4 bars). Drums: 16 steps per bar.
export const TRACKS = {
  lowgate: { // grim walled city: half-time groove, tolling bell
    root: 50, scale: 'aeolian', bpm: 138, prog: [0, 5, 2, 6], lead: 'cowbell', drone: [0, 7], cut: 420, wind: 0.03, bell: true,
    kick: 'x.....x...x.....', snare: '........x.......', hat: 'x.x.x.x.x.x.xxxx', bass: 'x.....x...x...x.',
    A: [[0, o, 2, 4, 7, o, 4, o], [5, o, 4, o, 2, o, 0, o], [4, o, 2, 4, 6, o, 4, o], [3, o, 1, o, -1, o, _, _]],
    B: [[7, o, 7, 6, 7, o, 9, o], [7, o, 6, o, 5, o, 4, o], [4, o, 6, o, 9, o, 8, o], [8, o, o, o, 6, o, _, _]],
  },
  harbour: { // Saltreach docks: a sea-shanty lilt over rolling waves
    root: 53, scale: 'dorian', bpm: 132, prog: [0, 6, 0, 4], lead: 'cowbell', drone: [0, 7], cut: 380, sea: 0.08, gull: true, swing: 0.18,
    kick: 'x.....x.x.......', snare: '........x.......', hat: 'x.x.x.x.x.xxx.x.', bass: 'x.....x.x...x...',
    A: [[4, o, 4, 4, 4, 3, 2, o], [1, o, 1, 1, 1, 2, 3, o], [4, o, 4, 4, 4, 3, 2, 3], [4, o, 1, o, 0, o, _, _]],
    B: [[7, o, 6, 4, 7, o, 6, 4], [6, o, 5, 3, 6, o, 4, o], [7, o, 6, 4, 2, o, 4, 5], [4, o, 1, o, 0, o, _, _]],
  },
  hollow: { // the Hollow Road: tribal toms, a lonely flute
    root: 52, scale: 'phrygian', bpm: 140, prog: [0, 1, 0, 6], lead: 'cowbell', drone: [0, 7], cut: 340, wind: 0.08,
    kick: 'x..x..x...x.....', snare: '........x.......', tom: '....x.......x.x.', hat: 'x.x.x.x.x.x.xxxx', bass: 'x..x..x...x...x.',
    A: [[0, o, 1, o, 0, -1, 0, o], [1, o, 3, o, 2, o, 1, o], [0, o, 1, 2, 3, o, 4, 3], [2, o, 1, o, 0, o, _, _]],
    B: [[4, o, o, 5, 4, o, 3, o], [5, o, o, 6, 5, o, 4, 3], [4, o, 3, o, 2, o, 1, o], [1, o, o, 0, 0, o, _, _]],
  },
  highspire: { // cathedral city: processional drums, choir and bells
    root: 55, scale: 'aeolian', bpm: 128, prog: [0, 5, 3, 4], lead: 'cowbell', drone: [0, 7, 12], cut: 600, bell: true, choirPad: true,
    kick: 'x.......x.x.....', snare: '........x.......', hat: 'x.x.x.x.x.x.xxxx', bass: 'x.......x.x...x.',
    A: [[4, o, o, o, 3, o, 2, o], [2, o, o, o, 0, o, 2, o], [3, o, 4, o, 5, o, 3, o], [4, o, o, o, o, o, _, _]],
    B: [[7, o, o, o, 6, o, 5, o], [7, o, o, o, 4, o, 5, o], [5, o, 4, o, 3, o, 5, o], [4, o, o, o, 1, o, _, _]],
  },
  catacombs: { // Ossuary Deeps: a heartbeat, dripping water, bone-xylophone hook
    root: 45, scale: 'harmonic', bpm: 126, prog: [0, 5, 3, 4], lead: 'cowbell', drone: [0, 7], cut: 260, drip: true, wind: 0.02,
    kick: 'x..x......x.....', snare: '........x.......', hat: 'x.x.x.x.x.x.x.xx', bass: 'x..x......x...x.',
    A: [[0, 2, 4, 2, 0, o, 6, o], [0, 2, 5, 2, 0, o, _, _], [0, 2, 3, 2, 0, o, -1, o], [-3, o, -1, o, 0, o, _, _]],
    B: [[7, o, 6, o, 4, o, 2, o], [5, o, 4, o, 2, o, 0, o], [3, o, 2, o, 0, o, -1, o], [-1, o, o, o, _, _, _, _]],
  },
  pale: { // the Pale Throne: heavy march, eastern scale, choir
    root: 48, scale: 'hijaz', bpm: 142, prog: [0, 1, 0, 6], lead: 'cowbell', drone: [0, 1, 7], cut: 380, wind: 0.03, choirPad: true,
    kick: 'x.....x...x..x..', snare: '........x.......', hat: 'x.x.x.x.x.x.xxxx', bass: 'x.x...x...x..x..',
    A: [[0, o, 1, 2, 1, o, 0, o], [1, o, 2, 3, 4, o, 3, 2], [1, 2, 1, 0, -1, o, 0, o], [1, o, o, o, 0, o, _, _]],
    B: [[4, o, 5, o, 4, o, 2, o], [4, o, 5, 4, 3, o, 2, o], [1, o, 2, o, 3, o, 2, 1], [0, o, o, o, _, _, _, _]],
  },
  camp: { // between fights and on the story pages: fire, soft lute, the Ashveil theme
    root: 50, scale: 'dorian', bpm: 120, prog: [0, 3, 6, 4], lead: 'pluck', drone: [0, 7], cut: 520, fire: true, wind: 0.015, soft: true,
    kick: 'x.......x.x.....', snare: '........x.......', hat: 'x...x...x...x...', bass: 'x.......x.x.....',
    A: [[0, o, 2, 4, 7, o, 4, o], [5, o, 4, o, 3, o, o, o], [6, o, 4, o, 3, o, 1, o], [2, o, o, o, _, _, _, _]],
    B: [[4, o, 5, o, 6, o, 7, o], [8, o, 7, o, 5, o, o, o], [6, o, 5, o, 4, o, 3, o], [4, o, o, o, _, _, _, _]],
  },
  boss: { // every boss: driving drums, string ostinato, brass-like lead
    root: 50, scale: 'harmonic', bpm: 150, prog: [0, 5, 3, 4], lead: 'cowbell', drone: [0, 7], cut: 700, choirPad: true, fight: true,
    kick: 'x.....x.x.x.....', snare: '....x.......x...', tom: '..............xx', hat: 'xxx.x.xxx.x.xxxx', bass: 'x.....x.x.x...x.',
    A: [[0, o, o, 0, 2, o, 4, o], [5, o, o, 4, 2, o, 0, o], [3, o, o, 2, 3, o, 4, o], [6, o, o, o, 4, o, o, o]],
    B: [[7, o, 6, o, 4, o, 2, o], [5, o, 4, o, 2, o, 0, o], [3, o, 4, o, 5, o, 6, o], [7, o, o, o, 6, o, o, o]],
  },
  bossFinal: {
    root: 48, scale: 'hijaz', bpm: 156, prog: [0, 1, 6, 1], lead: 'cowbell', drone: [0, 1, 7], cut: 800, choirPad: true, fight: true,
    kick: 'x..x..x.x..x....', snare: '....x.......x...', tom: '............xxxx', hat: 'xxx.x.xxx.x.xxxx', bass: 'x..x..x.x..x..x.',
    A: [[0, o, 1, o, 2, o, 1, 0], [1, o, o, 2, 1, o, 0, o], [-1, o, 0, o, 1, o, 2, o], [1, o, o, o, o, o, _, _]],
    B: [[4, o, 5, 4, 2, o, 1, o], [4, o, 5, 4, 2, o, 1, o], [0, o, 1, 2, 3, o, 4, o], [5, o, o, o, 4, o, o, o]],
  },
};
// Song form in bars. Fights skip the long intro and breakdown.
const FORM = [['intro', 4], ['groove', 4], ['A', 4], ['A2', 4], ['B', 4], ['A', 4], ['break', 8], ['groove', 4], ['B', 4], ['A2', 4], ['break', 4]];
const FIGHT_FORM = [['groove', 2], ['A', 4], ['A2', 4], ['B', 4], ['A', 4], ['groove', 2], ['B', 4], ['A2', 4]];

export function startScore(ctx, dest) {
  const out = ctx.createDynamicsCompressor(); out.threshold.value = -10; out.knee.value = 6; out.ratio.value = 8; out.attack.value = 0.003; out.release.value = 0.2;
  const trim = ctx.createGain(); trim.gain.value = 0.55; out.connect(trim).connect(dest);
  const rnd = (a, b) => a + Math.random() * (b - a);
  // shared reverb from a generated impulse
  // Big dark hall: 5 s tail, 30 ms pre-delay, highs rolled off, the washed-out phonk space.
  const verbIn = ctx.createDelay(0.1), verb = ctx.createConvolver(), len = ctx.sampleRate * 3.5, ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.4); }
  verb.buffer = ir; verbIn.delayTime.value = 0.03;
  const verbTone = ctx.createBiquadFilter(); verbTone.type = 'lowpass'; verbTone.frequency.value = 3800;
  const verbOut = ctx.createGain(); verbOut.gain.value = 0.7; verbIn.connect(verbIn).connect(verbTone).connect(verbOut).connect(out);
  const echo = ctx.createDelay(1), echoFb = ctx.createGain(), echoTone = ctx.createBiquadFilter(), echoOut = ctx.createGain();
  echoFb.gain.value = 0.38; echoTone.type = 'lowpass'; echoTone.frequency.value = 2500; echoOut.gain.value = 0.5;
  echo.connect(echoTone).connect(echoFb).connect(echo); echoTone.connect(echoOut); echoOut.connect(out); echoOut.connect(verbIn);
  // brown noise for wind and sea, white noise for drums
  const sr = ctx.sampleRate, brown = ctx.createBuffer(1, sr * 3, sr), white = ctx.createBuffer(1, sr, sr);
  let last = 0; const bd = brown.getChannelData(0), wd = white.getChannelData(0);
  for (let i = 0; i < bd.length; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; bd[i] = last * 3.5; }
  for (let i = 0; i < wd.length; i++) wd[i] = Math.random() * 2 - 1;
  const src = (buf, t, loop) => { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = !!loop; s.start(t, loop ? Math.random() * 2 : 0); return s; };
  function lfo(param, rate, depth, t) { const l = ctx.createOscillator(), g = ctx.createGain(); l.frequency.value = rate; g.gain.value = depth; l.connect(g).connect(param); l.start(t); return l; }
  const drive = ctx.createGain(); // 808 bus (the distortion is baked into the 808 sample)
  const lowOut = ctx.createGain(); lowOut.gain.value = 0.26; drive.connect(lowOut).connect(out);
  const lowVerb = ctx.createGain(); lowVerb.gain.value = 0.16; lowOut.connect(lowVerb).connect(verbIn);
  let cur = null, timer = null;

  // ---------- the bed: drone, wind or sea, choir pad ----------
  function build(def, name) {
    const t = ctx.currentTime, bus = ctx.createGain(), nodes = [];
    bus.gain.setValueAtTime(0.0001, t); bus.gain.exponentialRampToValueAtTime(1, t + 3);
    bus.connect(out); const send = ctx.createGain(); send.gain.value = 0.3; bus.connect(send).connect(verbIn);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = def.cut; lp.Q.value = 0.7;
    nodes.push(lfo(lp.frequency, rnd(0.03, 0.07), def.cut * 0.35, t));
    const dg = ctx.createGain(); dg.gain.value = 0.018; lp.connect(dg).connect(bus);
    def.drone.forEach(iv => [-7, 6].forEach(cents => {
      const v = ctx.createOscillator(); v.type = 'sawtooth'; v.frequency.value = N(def.root - 12 + iv); v.detune.value = cents;
      v.connect(lp); v.start(t); nodes.push(v);
    }));
    if (def.wind || def.sea) {
      const n = src(brown, t, true), bp = ctx.createBiquadFilter(), g = ctx.createGain();
      bp.type = 'bandpass'; bp.frequency.value = def.sea ? 500 : 700; bp.Q.value = def.sea ? 0.6 : 1.4;
      nodes.push(lfo(bp.frequency, def.sea ? 0.11 : 0.07, def.sea ? 300 : 450, t));
      g.gain.value = def.sea || def.wind; if (def.sea) nodes.push(lfo(g.gain, 0.12, def.sea * 0.8, t));
      n.connect(bp).connect(g).connect(bus); nodes.push(n);
    }
    let pad = null;
    if (def.choirPad) { // three sawtooth voices through "ah" formants, follow the chords
      const cg = ctx.createGain(); cg.gain.value = 0; cg.connect(bus); cg.connect(verbIn);
      const mix = ctx.createGain(); mix.gain.value = 0.5;
      [[700, 6, 1], [1150, 8, 0.5], [2800, 10, 0.18]].forEach(([f, q, a]) => { const b = ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; const g = ctx.createGain(); g.gain.value = a; mix.connect(b).connect(g).connect(cg); });
      const voices = [0, 1, 2].map(() => { const v = ctx.createOscillator(); v.type = 'sawtooth'; v.connect(mix); v.start(t); nodes.push(v, lfo(v.detune, rnd(4, 5.5), 9, t)); return v; });
      pad = { cg, voices };
    }
    const low = ctx.createGain(); low.gain.setValueAtTime(0.0001, t); low.gain.exponentialRampToValueAtTime(1, t + 3); low.connect(drive);
    echo.delayTime.setTargetAtTime(Math.min(0.95, 60 / def.bpm * 0.75), t, 0.1);
    const form = def.fight ? FIGHT_FORM : FORM;
    return { def, name, bus, low, nodes, pad, form, sec: 0, secBar: 0, bar: 0, step: 0, next: t + 0.1, nextBell: t + rnd(4, 9), nextDrip: t + 1, nextFire: t, nextGull: t + rnd(8, 15) };
  }

  // ---------- instruments ----------
  const SPB = def => 60 / def.bpm / 4; // seconds per 16th
  function env(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + d); }
  // Drums, 808 and cowbell are rendered once into small buffers and then just played back, pitched
  // where needed. Building them from oscillators on every hit was too heavy for an iPhone's audio thread.
  const S = {}, COW_REF = 660, SUB_REF = N(33);
  function bake(len, draw) {
    const o = new OfflineAudioContext(1, Math.ceil(sr * len), sr), d = o.createGain(); d.connect(o.destination);
    const nz = o.createBuffer(1, sr, sr); nz.getChannelData(0).set(wd);
    draw(o, d, t0 => { const x = o.createBufferSource(); x.buffer = nz; x.start(t0); return x; });
    return o.startRendering();
  }
  const benv = (g, t, a, peak, d) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + d); };
  const ready = Promise.all([
    bake(0.5, (o, d) => { const x = o.createOscillator(), g = o.createGain(); x.frequency.setValueAtTime(130, 0); x.frequency.exponentialRampToValueAtTime(42, 0.12); benv(g, 0, 0.003, 0.5, 0.45); x.connect(g).connect(d); x.start(0); }).then(b => S.kick = b),
    bake(0.4, (o, d, nz) => {
      const n = nz(0), bp = o.createBiquadFilter(), g = o.createGain(); bp.type = 'bandpass'; bp.frequency.value = 1800; bp.Q.value = 0.8; benv(g, 0, 0.002, 0.22, 0.22); n.connect(bp).connect(g).connect(d);
      const b = o.createOscillator(), bg = o.createGain(); b.frequency.setValueAtTime(220, 0); b.frequency.exponentialRampToValueAtTime(140, 0.08); benv(bg, 0, 0.002, 0.12, 0.12); b.connect(bg).connect(d); b.start(0);
      [0, 0.012, 0.024].forEach(o2 => { const cn = nz(o2), cb = o.createBiquadFilter(), cg = o.createGain(); cb.type = 'bandpass'; cb.frequency.value = 1200; cb.Q.value = 1.5; benv(cg, o2, 0.001, 0.16, 0.09); cn.connect(cb).connect(cg).connect(d); });
    }).then(b => S.snare = b),
    bake(0.08, (o, d, nz) => { const n = nz(0), hp = o.createBiquadFilter(), g = o.createGain(); hp.type = 'highpass'; hp.frequency.value = 7000; benv(g, 0, 0.001, 0.075, 0.05); n.connect(hp).connect(g).connect(d); }).then(b => S.hat = b),
    bake(0.6, (o, d) => { const x = o.createOscillator(), g = o.createGain(); x.frequency.setValueAtTime(160, 0); x.frequency.exponentialRampToValueAtTime(70, 0.25); benv(g, 0, 0.003, 0.32, 0.5); x.connect(g).connect(d); x.start(0); }).then(b => S.tom = b),
    bake(0.45, (o, d) => { // phonk cowbell: two squares, bandpass, a little drive
      const bp = o.createBiquadFilter(), hp = o.createBiquadFilter(), sh = o.createWaveShaper(), g = o.createGain(), cv = new Float32Array(512);
      for (let i = 0; i < 512; i++) cv[i] = Math.tanh(2 * (i / 255.5 - 1)); sh.curve = cv;
      bp.type = 'bandpass'; bp.frequency.value = 2600; bp.Q.value = 0.7; hp.type = 'highpass'; hp.frequency.value = 380; bp.connect(hp).connect(sh).connect(g).connect(d);
      [1, 1.48].forEach(r => { const x = o.createOscillator(); x.type = 'square'; x.frequency.value = COW_REF * r; x.connect(bp); x.start(0); });
      g.gain.setValueAtTime(0.0001, 0); g.gain.exponentialRampToValueAtTime(0.22, 0.001); g.gain.exponentialRampToValueAtTime(0.06, 0.03); g.gain.exponentialRampToValueAtTime(0.0001, 0.38);
    }).then(b => S.cow = b),
    bake(3, (o, d) => { // distorted 808 on A1 with a pitch punch and a long tail
      const x = o.createOscillator(), g = o.createGain(), sh = o.createWaveShaper(), cv = new Float32Array(1024);
      for (let i = 0; i < 1024; i++) cv[i] = Math.tanh(3.2 * (i / 511.5 - 1)); sh.curve = cv;
      x.frequency.setValueAtTime(SUB_REF * 2.2, 0); x.frequency.exponentialRampToValueAtTime(SUB_REF, 0.04);
      g.gain.setValueAtTime(0.0001, 0); g.gain.exponentialRampToValueAtTime(0.5, 0.006); g.gain.setTargetAtTime(0.27, 0.05, 0.5); g.gain.setTargetAtTime(0.0001, 2.6, 0.08);
      x.connect(g).connect(sh).connect(d); x.start(0);
    }).then(b => S.sub = b),
  ]).catch(e => console.warn('music: could not prepare sounds', e && e.message));
  function hit(buf, t, dest, vol = 1, rate = 1, sendVerb = 0) {
    if (!buf) return null;
    const x = ctx.createBufferSource(), g = ctx.createGain(); x.buffer = buf; x.playbackRate.value = rate; g.gain.value = vol;
    x.connect(g).connect(dest); if (sendVerb) { const v = ctx.createGain(); v.gain.value = sendVerb; g.connect(v).connect(verbIn); }
    x.start(t); x.onended = () => g.disconnect();
    return { x, g };
  }
  const kick = (c, t, v = 1) => hit(S.kick, t, c.bus, v);
  const snare = (c, t, v = 1) => hit(S.snare, t, c.bus, v, 1, 1);
  const hat = (c, t, v = 1) => hit(S.hat, t, c.bus, v);
  const tom = (c, t, v = 1) => hit(S.tom, t, c.bus, v, 1, 1);
  function bass(c, t, midi, d, glideTo) { // the 808 sample, pitched, cut to the note length, optional glide
    const h = hit(S.sub, t, c.low, c.def.soft ? 0.64 : 1, N(midi) / SUB_REF); if (!h) return;
    if (glideTo) { h.x.playbackRate.setValueAtTime(N(midi) / SUB_REF, t + d * 0.55); h.x.playbackRate.exponentialRampToValueAtTime(N(glideTo) / SUB_REF, t + d * 0.85); }
    h.g.gain.setTargetAtTime(0.0001, t + d, 0.05); h.x.stop(t + d + 0.4);
  }
  function lead(c, t, midi, d, kind) {
    const f = N(midi), g = ctx.createGain(), out2 = ctx.createGain(); out2.gain.value = c.def.soft ? 0.7 : 1; g.connect(out2).connect(c.bus); out2.connect(verbIn);
    const vib = (osc, depth) => lfo(osc.detune, 5.2, depth, t + 0.15).stop(t + d + 0.3);
    if (kind === 'pluck' || kind === 'bone') { // lute or bone xylophone: quick decay
      const ring = kind === 'bone' ? 0.5 : Math.min(1.6, d + 0.6);
      [[1, 'triangle', 1], [2, 'sine', kind === 'bone' ? 0.5 : 0.3], [kind === 'bone' ? 3.9 : 3, 'sine', 0.15]].forEach(([r, type, a]) => {
        const s = ctx.createOscillator(), pg = ctx.createGain(); s.type = type; s.frequency.value = f * r; pg.gain.value = a; s.connect(pg).connect(g); s.start(t); s.stop(t + ring + 0.1);
      });
      env(g, t, 0.004, 0.11, ring); return;
    }
    if (kind === 'cowbell') { // the baked cowbell, pitched into the 440 to 900 Hz range, into the echo
      let base = f; while (base < 440) base *= 2; while (base > 900) base /= 2;
      const h = hit(S.cow, t, out2, 0.9, base / COW_REF); if (h) { const wet = ctx.createGain(); wet.gain.value = 0.9; h.g.connect(wet).connect(echo); h.x.onended = () => { h.g.disconnect(); out2.disconnect(); }; }
      g.disconnect(); return;
    }
    if (kind === 'flute') {
      const s = ctx.createOscillator(); s.type = 'sine'; s.frequency.value = f; vib(s, 7); s.connect(g); s.start(t); s.stop(t + d + 0.3);
      const n = src(white, t), bp = ctx.createBiquadFilter(), ng = ctx.createGain(); bp.type = 'bandpass'; bp.frequency.value = f * 2; bp.Q.value = 4; ng.gain.value = 0.15; n.connect(bp).connect(ng).connect(g); n.stop(t + d + 0.3);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.1, t + 0.06); g.gain.setValueAtTime(0.1, t + d); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.25); return;
    }
    // lead (dark synth), brass, choir: sawtooth voices through a filter
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.connect(g);
    const det = kind === 'choir' ? [-9, 0, 9] : [-6, 6];
    det.forEach(dt => { const s = ctx.createOscillator(); s.type = kind === 'lead' ? 'square' : 'sawtooth'; s.frequency.value = f; s.detune.value = dt; vib(s, kind === 'brass' ? 4 : 8); s.connect(lp); s.start(t); s.stop(t + d + 0.4); });
    if (kind === 'brass') { lp.frequency.setValueAtTime(500, t); lp.frequency.linearRampToValueAtTime(2600, t + 0.08); lp.frequency.exponentialRampToValueAtTime(1300, t + d); }
    else if (kind === 'choir') { lp.type = 'bandpass'; lp.frequency.value = 900; lp.Q.value = 1.2; }
    else { lp.frequency.value = 1700; lp.Q.value = 2; }
    const pk = kind === 'choir' ? 0.16 : kind === 'brass' ? 0.08 : 0.05, a = kind === 'choir' ? 0.12 : 0.02;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(pk, t + a); g.gain.setValueAtTime(pk, t + d * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.3);
  }
  function toll(c, t) { // distant church bell
    const f = N(c.def.root), g = ctx.createGain(); g.connect(verbIn); g.connect(c.bus); env(g, t, 0.01, 0.04, 7);
    [[0.5, 0.6], [1, 1], [1.19, 0.5], [1.5, 0.4], [2, 0.5], [2.52, 0.25], [3, 0.15]].forEach(([r, a]) => { const s = ctx.createOscillator(), pg = ctx.createGain(); s.frequency.value = f * r; pg.gain.value = a; s.connect(pg).connect(g); s.start(t); s.stop(t + 7.2); });
  }
  function blip(c, t, f, d, peak, type = 'sine', slide = 0) {
    const s = ctx.createOscillator(), g = ctx.createGain(); s.type = type; s.frequency.setValueAtTime(f, t); if (slide) s.frequency.exponentialRampToValueAtTime(f * slide, t + d);
    env(g, t, 0.005, peak, d); s.connect(g).connect(c.bus); g.connect(verbIn); s.start(t); s.stop(t + d + 0.05);
  }

  // ---------- sequencer ----------
  const sub = m => { while (m > 45) m -= 12; while (m < 33) m += 12; return m; }; // keep the 808 between A1 and A2
  const deg = (def, d) => { const sc = SC[def.scale], oc = Math.floor(d / 7); return def.root + 12 * oc + sc[((d % 7) + 7) % 7]; };
  function step(c, t) {
    const d = c.def, [sec] = c.form[c.sec], s16 = c.step, barIn = c.secBar % 4, spb = SPB(d);
    const drums = sec !== 'intro' && sec !== 'break', beatOn = ch => ch && ch[s16] === 'x';
    if (drums) {
      if (beatOn(d.kick)) kick(c, t, s16 === 0 ? 1 : 0.8);
      if (beatOn(d.snare) && sec !== 'groove' || beatOn(d.snare) && c.bar % 2) snare(c, t);
      if (beatOn(d.hat)) { hat(c, t, s16 % 4 === 0 ? 1 : 0.6); if (s16 >= 12 && c.bar % 2) hat(c, t + spb / 2, 0.45); }
      if (beatOn(d.tom)) tom(c, t);
    } else if (sec === 'break' && s16 === 0 && c.bar % 2 === 0 && !d.soft) kick(c, t, 0.5); // a heartbeat keeps the pulse
    const chord = d.prog[barIn];
    if (sec !== 'intro' && beatOn(d.bass)) {
      let gap = 1; while (s16 + gap < 16 && d.bass[s16 + gap] !== 'x') gap++;
      const lastHit = s16 + gap >= 16, nextChord = d.prog[(barIn + 1) % 4];
      const oct = s16 % 8 === 6 && Math.random() < 0.3 ? 12 : 0; // the odd octave jump
      bass(c, t, sub(deg(d, chord)) + oct, spb * gap * 0.98, lastHit && nextChord !== chord && Math.random() < 0.6 ? sub(deg(d, nextChord)) : 0);
    }
    if (sec === 'intro' && s16 === 0 && barIn % 2 === 0) bass(c, t, sub(deg(d, chord)), spb * 24);
    // chord pad follows the progression
    if (c.pad && s16 === 0) { [0, 2, 4].forEach((iv, k) => c.pad.voices[k].frequency.setTargetAtTime(N(deg(d, chord + iv)), t, 0.15)); c.pad.cg.gain.setTargetAtTime(sec === 'intro' ? 0.02 : 0.03, t, 1); }
    // melody: eighth notes, on even 16ths
    if (s16 % 2 === 0 && (sec === 'A' || sec === 'A2' || sec === 'B' || (sec === 'break' && c.bar % 4 < 2))) {
      const line = sec === 'B' ? d.B : d.A, bar = line[barIn], i = s16 / 2, n = bar[i];
      if (typeof n === 'number') {
        let len = 1; while (i + len < 8 && bar[i + len] === o) len++;
        const up = sec === 'A2' && !d.fight ? 7 : 0, swing = d.swing && i % 2 ? d.swing * spb * 2 : 0;
        lead(c, t + swing, deg(d, n + up), spb * 2 * len * 0.95, d.lead);
        if (sec === 'A2' && d.fight) lead(c, t, deg(d, n + 2), spb * 2 * len * 0.95, d.lead); // harmony on the repeat
      }
    }
    // advance
    c.step = (c.step + 1) % 16;
    if (c.step === 0) { c.bar++; if (++c.secBar >= c.form[c.sec][1]) { c.secBar = 0; c.sec = (c.sec + 1) % c.form.length; } }
  }
  function tick(until) {
    const c = cur; if (!c) return; const ahead = until || ctx.currentTime + 0.25, d = c.def, spb = SPB(d);
    while (c.next < ahead) { step(c, c.next); c.next += spb; }
    if (d.bell) while (c.nextBell < ahead) { toll(c, c.nextBell); c.nextBell += rnd(14, 30); }
    if (d.drip) while (c.nextDrip < ahead) { blip(c, c.nextDrip, rnd(1400, 2600), 0.12, 0.025, 'sine', 1.6); c.nextDrip += rnd(1.5, 6); }
    if (d.gull) while (c.nextGull < ahead) { blip(c, c.nextGull, 1500, 0.35, 0.006, 'triangle', 0.7); blip(c, c.nextGull + 0.4, 1450, 0.3, 0.005, 'triangle', 0.7); c.nextGull += rnd(14, 30); }
    if (d.fire) while (c.nextFire < ahead) { const n = src(white, c.nextFire), hp = ctx.createBiquadFilter(), g = ctx.createGain(); hp.type = 'highpass'; hp.frequency.value = 2500; env(g, c.nextFire, 0.001, rnd(0.01, 0.05), 0.03); n.connect(hp).connect(g).connect(c.bus); n.stop(c.nextFire + 0.05); c.nextFire += rnd(0.05, 0.5); }
  }
  function fadeOut(c, s = 3) {
    if (!c) return; const t = ctx.currentTime; c.dead = true;
    c.bus.gain.cancelScheduledValues(t); c.bus.gain.setValueAtTime(Math.max(0.0001, c.bus.gain.value), t); c.bus.gain.exponentialRampToValueAtTime(0.0001, t + s);
    c.low.gain.cancelScheduledValues(t); c.low.gain.setValueAtTime(Math.max(0.0001, c.low.gain.value), t); c.low.gain.exponentialRampToValueAtTime(0.0001, t + s);
    if (c.pad) c.pad.cg.gain.setTargetAtTime(0, t, s / 4);
    setTimeout(() => { c.low.disconnect(); c.nodes.forEach(n => { try { n.stop(); } catch (e) { /* already stopped */ } }); c.bus.disconnect(); if (c.pad) c.pad.cg.disconnect(); }, s * 1000 + 400);
  }
  const offline = typeof OfflineAudioContext !== 'undefined' && ctx instanceof OfflineAudioContext;
  return {
    set(name) {
      if ((cur && cur.name) === name) return;
      fadeOut(cur); cur = name && TRACKS[name] ? build(TRACKS[name], name) : null;
      if (cur && !timer && !offline) timer = setInterval(() => tick(), 50);
      if (cur) tick();
    },
    ready, // resolves when the drum, 808 and cowbell sounds are prepared
    prerender(sec) { tick(sec); }, // fills an OfflineAudioContext, for tests
    stop() { fadeOut(cur, 1.5); cur = null; clearInterval(timer); timer = null; },
  };
}
