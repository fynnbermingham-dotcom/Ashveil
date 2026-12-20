// Headless balance sim: plays the real logic with a simple greedy player.
// usage: node tools/sim.mjs [tapsPerSec] [minutes] [q]
import * as L from '../js/logic.js';
import { TUNE as T, UPGRADES, SKILLS, SIGIL_USES } from '../js/data.js';
const taps = +(process.argv[2] ?? 3), minutes = +(process.argv[3] ?? 120), quiet = process.argv[4] === 'q';
for (const [k, v] of Object.entries(process.env)) if (k.startsWith('T_')) T[k.slice(2)] = +v;
const s = L.newState(12345); s.storyQueue = [];
const dt = 1 / T.logicHz, ev = [];
let t = 0, tapAcc = 0, lastProgressT = 0, lastMax = 1;
const log = (...a) => { if (!quiet) console.log(`${(t / 60).toFixed(1).padStart(6)}m`, ...a); };
const bossFirst = {}, study = {};
const FOCUS = ['shadowstep', 'dice', 'keen', 'robber', 'lore', 'fence', 'count', 'tithe', 'windfall'];
// FARM=1: after a boss throws the party back, farm the last beaten boss until the next boss looks likely, then push
let farming = false;
function farmPlan() {
  if (!process.env.FARM || s.maxStage < +(process.env.FARM_FROM || 25)) return;
  const nb = Math.ceil(s.maxStage / 5) * 5; // the boss in the way
  if (!farming && !s.autoAdvance && s.lastFallBoss && !s.bossesBeaten[nb]) {
    const fb = nb - 5;
    if (fb >= 5 && s.bossesBeaten[fb] && L.goToStage(s, fb)) { s.autoAdvance = false; farming = true; }
  }
  if (farming && L.readiness(s, nb).verdict === 'likely') { farming = false; s.lastFallBoss = false; L.goToStage(s, Math.min(s.maxStage, nb)); s.autoAdvance = true; }
}
function shop() {
  for (let i = 0; i < 20; i++) { const u = SIGIL_USES.filter(u => L.canSpendSigil(s, u.id)).sort((a, b) => L.sigilCost(s, a.id) - L.sigilCost(s, b.id))[0]; if (!u) break; L.spendSigil(s, u.id); }
  for (const d of SKILLS) if (d.active && L.canBuyAuto(s, d.id) && L.autoCost(d.id) < s.gold * 0.5) L.buyAuto(s, d.id);
  // SKILLS=focus: play like henk (1.17 play test): Sable's Shadowstep and Wren's gold/xp skills first, the rest evenly
  while (s.skillPoints > 0) {
    let d = process.env.SKILLS === 'focus' ? FOCUS.map(id => SKILLS.find(x => x.id === id)).find(x => L.canLearn(s, x.id)) : null;
    if (!d && process.env.SKILLS === 'focus' && FOCUS.some(id => L.skillUnlocked(s, id) && s.skills[id] < L.skillDef(id).max)) break; // save points for the next focus rank
    d = d || SKILLS.filter(d => L.canLearn(s, d.id)).sort((a, b) => s.skills[a.id] - s.skills[b.id])[0]; if (!d) break; L.learn(s, d.id);
  }
  for (let i = 0; i < 300; i++) {
    const nb = Math.ceil((s.stage + 1) / 5) * 5, r = L.readiness(s, nb);
    const wantHp = r.ttd < r.ttk * 1.6;
    const opts = [];
    for (const h of L.HERO_IDS) if (L.heroActive(s, h)) for (const u of UPGRADES) {
      if ((u.max && s.up[h][u.id] >= u.max) || L.upgradeLocked(s, h, u.id)) continue;
      const c = L.costOf(h, u.id, s.up[h][u.id]);
      const b = { dps: L.partyAvgDps(s), ehp: ehp() };
      s.up[h][u.id]++; const a = { dps: L.partyAvgDps(s), ehp: ehp() }; s.up[h][u.id]--;
      const dg = (a.dps - b.dps) / b.dps, hg = (a.ehp - b.ehp) / b.ehp;
      opts.push({ h, id: u.id, c, v: (wantHp ? hg * 1.5 + dg * 0.5 : dg + hg * 0.3) / c });
    }
    opts.sort((a, b) => b.v - a.v);
    const best = opts[0]; if (!best || best.c > s.gold) break; L.buy(s, best.h, best.id, 1);
  }
}
function ehp() { let e = 0; for (const h of L.HERO_IDS) if (L.heroActive(s, h)) e += (L.maxHp(s, h) + L.regenPerSec(s, h) * 20) / (1 - L.resist(s, h)); return e; }
function step() {
  if (taps > 0) { tapAcc += taps * dt; while (tapAcc >= 1) { tapAcc--; L.tap(s, ev); } }
  L.tick(s, dt, ev);
  for (const e of ev) {
    if (e.t === 'fall') { const r = L.readiness(s, s.stage + 1); log(`FALL at ${s.stage + 1} boss=${s.lastFallBoss} ratio=${r.ratio.toFixed(2)} lvl ${s.level}`); }
    if (e.t === 'bossFirst') { bossFirst[e.stage] = (t / 60).toFixed(0); log(`BOSS ${e.stage} first kill  lvl ${s.level} dps ${L.partyAvgDps(s).toExponential(2)} hp ${L.partyMaxHp(s).toExponential(2)} sable ${JSON.stringify(s.up.sable)} orrin ${JSON.stringify(s.up.orrin)}`); }
  }
  ev.length = 0;
  if (Math.round(t / dt) % 40 === 0) { shop(); farmPlan(); L.checkDeeds(s, ev); ev.length = 0; }
  if (s.maxStage > lastMax) {
    lastMax = s.maxStage; lastProgressT = t;
    if (process.env.STUDY && s.maxStage % 10 === 0 && !study[s.maxStage]) {
      const st = s.maxStage, act = L.HERO_IDS.filter(h => L.heroActive(s, h));
      const hp = act.reduce((a, h) => a + L.maxHp(s, h), 0), rg = act.reduce((a, h) => a + L.regenPerSec(s, h), 0);
      const res = act.reduce((a, h) => a + L.resist(s, h), 0) / act.length;
      study[st] = { st, h: (t / 3600).toFixed(1), heroes: act.length, hp, regen: rg, res,
        foeDps: L.enemyHit(st) / T.enemySwing * (1 - res), bossDps: L.bossHit(st) / T.bossSwing * (1 - res), foeHp: L.enemyHp(st), partyDps: L.partyAvgDps(s) };
    }
  }
  if (L.vowUnlocked(s) && t - lastProgressT > (process.env.STALL ? +process.env.STALL : 1200) && L.embersFor(s) >= Math.max(3, s.embers * (process.env.VOWFRAC ? +process.env.VOWFRAC : 0.2))) {
    const g = L.takeVow(s); log(`VOW #${s.vows} +${g.embers} embers +${g.sigils} sigils (total ${s.embers}) after max ${lastMax}`); lastMax = 1; lastProgressT = t;
  }
}
const END = process.env.END ? +process.env.END : Infinity; // stop once this stage is passed
while (t < minutes * 60 && s.maxStage <= END) { step(); t += dt; if (process.env.PROG && Math.round(t / dt) % (T.logicHz * 3600) === 0) console.error(`${(t / 3600).toFixed(0)}h max ${s.maxStage}`); }
if (process.env.STUDY) { const f = x => x.toExponential(2); console.log('stage hours heroes partyHP regenNow regen%ofFoeDps foeDps(after res) bossDps fightSecs survBossSecs');
  for (const r of Object.values(study)) console.log([r.st, r.h, r.heroes, f(r.hp), f(r.regen), (r.regen / r.foeDps * 100).toFixed(0) + '%', f(r.foeDps), f(r.bossDps), (r.foeHp / r.partyDps).toFixed(1), (r.hp / r.bossDps).toFixed(0)].join(' ')); }
const hrs = Object.fromEntries(Object.entries(bossFirst).filter(([k]) => k % 25 === 0 || k % 35 === 25).map(([k, v]) => [k, (v / 60).toFixed(1) + "h"]));
console.log(`chapters/quarters: ${JSON.stringify(hrs)}`);
console.log(`end ${minutes}m taps=${taps}: stage ${s.stage} max ${s.maxStage} lvl ${s.level} vows ${s.vows} embers ${s.embers} falls ${s.stats.falls} chapter ${s.stats.chapters} firstBeat(min) ${JSON.stringify(bossFirst)}`);
