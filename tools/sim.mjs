// Headless balance sim: plays the real logic with a simple greedy player.
// usage: node tools/sim.mjs [tapsPerSec] [minutes]
import * as L from '../js/logic.js';
import { TUNE as T, UPGRADES } from '../js/data.js';
const taps = +(process.argv[2] ?? 3), minutes = +(process.argv[3] ?? 120), quiet = process.argv[4]==='q';
for (const [k,v] of Object.entries(process.env)) if (k.startsWith('T_')) T[k.slice(2)] = +v;
for (const [k,v] of Object.entries(process.env)) if (k.startsWith('G_')) UPGRADES.find(u=>u.id===k.slice(2)).growth = +v;
const s = L.newState(12345); s.storyQueue = [];
const dt = 1 / T.logicHz; const ev = [];
let t = 0, tapAcc = 0, lastProgressT = 0, lastMax = 1;
const log = (...a) => { if (!quiet) console.log(`${(t/60).toFixed(1).padStart(6)}m`, ...a); };
const skillOrder = ['fangs','shadowstep','tonic','mend','veil'];
const sigilOrder = ['orrin','whet','coin','lung','dust'];
function shop() {
  for (const id of sigilOrder) if (L.canSpendSigil(s, id)) { L.spendSigil(s, id); log('sigil ->', id); }
  while (s.skillPoints > 0) { const id = skillOrder.map(id=>[id,s.skills[id]]).filter(([id])=>L.canLearn(s,id)).sort((a,b)=>a[1]-b[1])[0]; if(!id) break; L.learn(s,id[0]); }
  for (let i = 0; i < 200; i++) {
    const nb = Math.ceil((s.stage+1)/5)*5; const r = L.readiness(s, nb);
    const wantHp = r.ttd < r.ttk * 1.6;
    let opts = UPGRADES.filter(u => L.canUseUpgrade(s,u.id) && (!u.max || s.up[u.id] < u.max)).map(u => {
      const c = L.costOf(u.id, s.up[u.id]); let gain;
      const before = {dps:L.avgDps(s), hp:L.maxHp(s), reg:L.regenPerSec(s), tap:L.tapDmg(s)};
      s.up[u.id]++; const after = {dps:L.avgDps(s), hp:L.maxHp(s), reg:L.regenPerSec(s), tap:L.tapDmg(s)}; s.up[u.id]--;
      const dg = (after.dps-before.dps)/before.dps + taps*(after.tap-before.tap)/Math.max(1,before.dps)*0.6;
      const hg = (after.hp-before.hp)/before.hp + (after.reg-before.reg)/Math.max(1e-9,before.reg)*0.5;
      gain = wantHp ? hg*1.5 + dg*0.5 : dg + hg*0.2;
      return {id:u.id, c, v: gain / c};
    }).sort((a,b)=>b.v-a.v);
    const best = opts[0]; if (!best || best.c > s.gold) break; L.buy(s, best.id, 1);
  }
}
let bossFirst = {};
const until = minutes*60; let vowAt = null;
while (t < until) {
  tick(); t += dt;
}
function tick() {
  if (taps > 0) { tapAcc += taps*dt; while (tapAcc >= 1) { tapAcc--; L.tap(s, ev); } }
  L.tick(s, dt, ev);
  for (const e of ev) {
    if (e.t==='fall') { const r=L.readiness(s,s.stage+1); log(`FALL at stage ${s.stage+1} boss=${s.lastFallBoss} ratio=${r.ratio.toFixed(2)} ttk=${r.ttk.toFixed(1)} ttd=${r.ttd.toFixed(1)} hit=${L.bossHit(s.stage+1).toFixed(0)} hp=${L.maxHp(s).toFixed(0)} veil=${s.skills.veil} mend=${s.skills.mend}`);}
    if (e.t==='sigil') { bossFirst[e.stage]=(t/60).toFixed(1); log(`BOSS ${e.stage} beaten first time  lvl ${s.level} dps ${L.avgDps(s).toExponential(2)} hp ${L.maxHp(s).toExponential(2)} up ${JSON.stringify(s.up)}`); }
  }
  ev.length = 0;
  if (Math.round(t/dt) % 40 === 0) { shop(); L.checkDeeds(s, ev); ev.length=0; }
  if (s.maxStage > lastMax) { lastMax = s.maxStage; lastProgressT = t; }
  if (L.vowUnlocked(s) && t - lastProgressT > 240 && L.embersFor(s) > s.embers*0.5+3) {
    const g = L.takeVow(s); log(`VOW #${s.vows} +${g} embers (total ${s.embers}) after max ${lastMax}`); lastMax=1; lastProgressT=t;
  }
}
console.log(`end ${minutes}m taps=${taps}: stage ${s.stage} max ${s.maxStage} lvl ${s.level} vows ${s.vows} embers ${s.embers} falls ${s.stats.falls} bosses ${Object.keys(s.bossesBeaten)} chapter ${s.stats.chapters} firstBeat ${JSON.stringify(bossFirst)}`);
