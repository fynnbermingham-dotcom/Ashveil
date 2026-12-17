// Pure game logic. No DOM, no canvas: runs the same in the browser, offline catch-up and tools/sim.mjs.
import { VERSION, TUNE as T, UPGRADES, SKILLS, SIGIL_USES, DEEDS, BANDS, BOSSES, ENDLESS_PLACE, MILESTONE_EVERY } from './data.js';

// ---------- helpers ----------
export function rng(state) { // mulberry32, deterministic per save
  let t = (state.seed = (state.seed + 0x6D2B79F5) >>> 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const upg = id => UPGRADES.find(u => u.id === id);
export const skillDef = id => SKILLS.find(s => s.id === id);

export function newState(now = Date.now()) {
  return {
    v: VERSION, created: now, savedAt: now,
    seed: (now ^ 0x9e3779b9) >>> 0,
    stage: 1, maxStage: 1, maxStageEver: 1, kills: 0, autoAdvance: true, autoChallenge: true,
    gold: 0, xp: 0, level: 1, skillPoints: 0,
    up: { blade: 1, strike: 0, vit: 0, cudgel: 0, salve: 0 },
    skills: { shadowstep: 0, fangs: 0, veil: 0, mend: 0, tonic: 0 },
    auto: { shadowstep: true, veil: true, mend: true },
    cd: { shadowstep: 0, veil: 0, mend: 0 },
    veilLeft: 0,
    perks: {}, sigils: 0, bossesBeaten: {}, embers: 0, vows: 0,
    deeds: {}, seen: {}, storyQueue: ['intro'],
    stats: { kills: 0, taps: 0, bossKills: 0, falls: 0, healed: 0, awayReturns: 0, chapters: 0, goldEarned: 0, playTime: 0 },
    hp: T.baseHp, recover: 0, resting: false,
    swing: { sable: 0, orrin: 0.4, enemy: 0 },
    enemy: null, spawnIn: 0.6, lastFallBoss: false,
    settings: { sound: true, shake: true, holdTap: true },
  };
}

// Fill in fields added in later versions so old saves keep working.
export function migrate(s) {
  const base = newState(s.created || Date.now());
  for (const k of Object.keys(base)) {
    if (s[k] === undefined) s[k] = base[k];
    else if (base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) {
      for (const kk of Object.keys(base[k])) if (s[k][kk] === undefined) s[k][kk] = base[k][kk];
    }
  }
  s.v = VERSION;
  return s;
}

// ---------- stage data ----------
export const isBoss = stage => stage % T.bossEvery === 0;
export function placeOf(stage) {
  if (stage > T.chapterEnd) return ENDLESS_PLACE;
  if (isBoss(stage)) return bandOf(stage - 1).place;
  return bandOf(stage).place;
}
function bandOf(stage) {
  if (stage > T.chapterEnd) return BANDS[Math.floor((stage - 1) / 5) % BANDS.length];
  return BANDS.find(b => stage >= b.from && stage <= b.to) || BANDS[0];
}
export function bossOf(stage) {
  if (BOSSES[stage] && stage <= T.chapterEnd) return BOSSES[stage];
  const keys = Object.keys(BOSSES);
  const b = BOSSES[keys[(stage / 5 - 1) % keys.length]];
  return { ...b, name: 'Echo of ' + b.name.replace(/^The /, 'the ') };
}
export const enemyHp = stage => T.enemyHpBase * Math.pow(T.enemyHpGrowth, stage - 1);
export const enemyHit = stage => T.enemyHitBase * Math.pow(T.enemyHitGrowth, stage - 1);
export const enemyGold = stage => T.goldBase * Math.pow(T.goldGrowth, stage - 1);
export const bossHp = stage => enemyHp(stage) * T.bossHpMult;
export const bossHit = stage => enemyHit(stage) * T.bossHitMult;

// ---------- stats ----------
function deedBonus(s, key) {
  let b = 0;
  for (const d of DEEDS) if (s.deeds[d.id] && d.reward[key]) b += d.reward[key];
  return b;
}
export function dmgMult(s) {
  return (1 + s.embers * T.emberDmg) * (1 + deedBonus(s, 'dmg')) * (s.perks.whet ? 1.35 : 1) * (1 + 0.15 * s.skills.tonic);
}
export function goldMult(s) { return (1 + s.embers * T.emberGold) * (1 + deedBonus(s, 'gold')) * (s.perks.coin ? 1.35 : 1); }
export function xpMult(s) { return s.perks.dust ? 1.5 : 1; }
export function hpMult(s) { return (1 + deedBonus(s, 'hp')) * (s.perks.lung ? 1.4 : 1); }

const milestone = lvl => Math.pow(T.milestoneMult, Math.floor(lvl / MILESTONE_EVERY));
export function upgradeValue(id, lvl) {
  switch (id) {
    case 'blade': return lvl <= 0 ? 0 : 5 * lvl * milestone(lvl);
    case 'strike': return (2 + 3 * lvl) * milestone(lvl);
    case 'vit': return T.baseHp * Math.pow(T.hpGrowth, lvl);
    case 'cudgel': return lvl <= 0 ? 0 : 30 * lvl * milestone(lvl);
    case 'salve': return 0.006 * lvl; // extra % of max hp healed per second
  }
  return 0;
}
export function sableDps(s) { return upgradeValue('blade', s.up.blade) * dmgMult(s); }
export function orrinDps(s) { return s.perks.orrin ? upgradeValue('cudgel', s.up.cudgel) * dmgMult(s) : 0; }
export function critChance(s) { return s.skills.fangs > 0 ? (5 + 4 * s.skills.fangs) / 100 : 0.03; }
export function partyDps(s) { return sableDps(s) + orrinDps(s); }
export function avgDps(s) { return partyDps(s) * (1 + critChance(s) * (T.critMult - 1)); }
export function tapDmg(s) {
  return upgradeValue('strike', s.up.strike) * dmgMult(s) * (1 + deedBonus(s, 'tap')) + 0.05 * partyDps(s);
}
export function maxHp(s) { return upgradeValue('vit', s.up.vit) * hpMult(s); }
export function regenPerSec(s) {
  return maxHp(s) * (T.baseRegenPct + (s.perks.orrin ? upgradeValue('salve', s.up.salve) : 0));
}

// ---------- costs ----------
export function costOf(id, lvl) { const u = upg(id); return u.baseCost * Math.pow(u.growth, lvl); }
export function bulkCost(id, lvl, n) {
  const u = upg(id), g = u.growth;
  return u.baseCost * Math.pow(g, lvl) * (Math.pow(g, n) - 1) / (g - 1);
}
export function maxAffordable(s, id) {
  const u = upg(id), lvl = s.up[id];
  const cap = u.max ? u.max - lvl : Infinity;
  const g = u.growth, c0 = u.baseCost * Math.pow(g, lvl);
  let n = Math.floor(Math.log(s.gold * (g - 1) / c0 + 1) / Math.log(g));
  n = Math.max(0, Math.min(n, cap));
  while (n > 0 && bulkCost(id, lvl, n) > s.gold) n--;
  return n;
}
export function canUseUpgrade(s, id) { const u = upg(id); return !u.needs || s.perks[u.needs]; }
export function buy(s, id, n = 1) {
  const u = upg(id);
  if (!canUseUpgrade(s, id)) return 0;
  if (u.max) n = Math.min(n, u.max - s.up[id]);
  if (n <= 0) return 0;
  const c = bulkCost(id, s.up[id], n);
  if (c > s.gold) return 0;
  const hpBefore = maxHp(s);
  s.gold -= c; s.up[id] += n;
  if (id === 'vit') s.hp += maxHp(s) - hpBefore;
  return n;
}

// ---------- levels and skills ----------
export const xpNeed = lvl => T.xpNeedBase * Math.pow(T.xpNeedGrowth, lvl - 1);
function addXp(s, amount, ev) {
  s.xp += amount;
  while (s.xp >= xpNeed(s.level)) {
    s.xp -= xpNeed(s.level); s.level++; s.skillPoints++;
    ev && ev.push({ t: 'level', level: s.level });
  }
}
export function canLearn(s, id) {
  const d = skillDef(id);
  if (d.needs && !s.perks[d.needs]) return false;
  return s.skillPoints > 0 && s.skills[id] < d.max;
}
export function learn(s, id) {
  if (!canLearn(s, id)) return false;
  s.skills[id]++; s.skillPoints--; return true;
}
export function skillReady(s, id) { return s.skills[id] > 0 && s.cd[id] <= 0 && (!skillDef(id).needs || s.perks[skillDef(id).needs]); }
export function castSkill(s, id, ev) {
  if (!skillReady(s, id)) return false;
  const r = s.skills[id], d = skillDef(id);
  if (id === 'shadowstep') {
    if (!s.enemy || s.enemy.hp <= 0) return false;
    const dmg = (8 + 4 * r) * partyDps(s);
    ev.push({ t: 'skill', id, dmg });
    damageEnemy(s, dmg, false, 'sable', ev);
  } else if (id === 'veil') {
    s.veilLeft = 3 + r; ev.push({ t: 'skill', id });
  } else if (id === 'mend') {
    if (s.hp >= maxHp(s) - 0.5) return false;
    const amt = Math.min(maxHp(s) - s.hp, maxHp(s) * (0.3 + 0.1 * r));
    s.hp += amt; s.stats.healed += amt;
    ev.push({ t: 'skill', id }, { t: 'heal', amt });
  }
  s.cd[id] = d.cd;
  return true;
}

// ---------- sigils ----------
export function canSpendSigil(s, id) {
  const u = SIGIL_USES.find(x => x.id === id);
  if (s.perks[id] || s.sigils < u.cost) return false;
  if (u.needStage && s.maxStageEver < u.needStage && s.maxStage < u.needStage) return false;
  return true;
}
export function spendSigil(s, id) {
  if (!canSpendSigil(s, id)) return false;
  const u = SIGIL_USES.find(x => x.id === id);
  s.sigils -= u.cost; s.perks[id] = true;
  if (id === 'orrin') queueStory(s, 'orrinJoined');
  if (id === 'lung') s.hp = Math.min(maxHp(s), s.hp * 1.4);
  return true;
}

// ---------- story ----------
export function queueStory(s, key) {
  if (s.seen[key]) return;
  s.seen[key] = true;
  s.storyQueue.push(key);
}

// ---------- boss readiness ----------
// Compares how long the boss takes to kill with how long the party survives. Taps are left out on purpose:
// they turn a "close" fight into a win.
export function readiness(s, stage) {
  const boss = isBoss(stage);
  const hp = boss ? bossHp(stage) : enemyHp(stage) * T.killsPerStage;
  const ss = s.skills.shadowstep > 0 ? (8 + 4 * s.skills.shadowstep) * partyDps(s) / skillDef('shadowstep').cd : 0;
  const ttk = hp / Math.max(1e-9, avgDps(s) + ss);
  const veilUp = s.skills.veil > 0 ? (3 + s.skills.veil) / skillDef('veil').cd : 0;
  const incoming = (boss ? bossHit(stage) / T.bossSwing : enemyHit(stage) / T.enemySwing) * (1 - veilUp * 0.7);
  const mend = s.perks.orrin && s.skills.mend > 0 ? maxHp(s) * (0.3 + 0.1 * s.skills.mend) / skillDef('mend').cd * 0.6 : 0;
  const net = incoming - regenPerSec(s) - mend;
  const ttd = net <= 0 ? Infinity : maxHp(s) / net;
  const ratio = ttd / ttk;
  const verdict = ratio >= 1.5 ? 'likely' : ratio >= 0.8 ? 'close' : 'notyet';
  return { ttk, ttd, ratio, verdict };
}

// ---------- combat ----------
function spawnEnemy(s, ev) {
  const st = s.stage;
  if (isBoss(st)) {
    const b = bossOf(st);
    s.enemy = { name: b.name, kind: b.kind, tint: b.tint, boss: true, hp: bossHp(st), maxHp: bossHp(st), extra: b };
    if (st <= T.chapterEnd) queueStory(s, 'boss' + st);
  } else {
    const foes = bandOf(st).foes;
    const f = foes[Math.floor(rng(s) * foes.length)];
    s.enemy = { name: f.name, kind: f.kind, tint: f.tint, boss: false, hp: enemyHp(st), maxHp: enemyHp(st) };
  }
  s.swing.enemy = (s.enemy.boss ? T.bossSwing : T.enemySwing) * 0.9;
  ev.push({ t: 'spawn', boss: s.enemy.boss });
}

function damageEnemy(s, dmg, crit, who, ev) {
  const e = s.enemy;
  if (!e || e.hp <= 0) return;
  e.hp -= dmg;
  if (e.hp <= 0) killEnemy(s, ev);
}

function killEnemy(s, ev) {
  const e = s.enemy, st = s.stage;
  const gold = enemyGold(st) * goldMult(s) * (e.boss ? T.bossGoldMult : 1);
  const xp = T.xpBase * Math.pow(T.xpGrowth, st - 1) * xpMult(s) * (e.boss ? T.bossXpMult : 1);
  s.gold += gold; s.stats.goldEarned += gold; s.stats.kills++;
  ev.push({ t: 'kill', gold, xp, boss: e.boss, name: e.name });
  addXp(s, xp, ev);
  s.enemy = null; s.spawnIn = T.respawnDelay;
  if (e.boss) {
    s.stats.bossKills++;
    if (!s.bossesBeaten[st] && st <= T.chapterEnd) {
      s.bossesBeaten[st] = true; s.sigils++;
      ev.push({ t: 'sigil', stage: st });
      if (st === T.vowUnlockBoss) queueStory(s, 'vow');
      if (st === T.chapterEnd) { queueStory(s, 'ending'); s.stats.chapters = Math.max(1, s.stats.chapters); }
    }
    advance(s, ev, true);
  } else {
    s.kills++;
    if (s.kills >= T.killsPerStage) {
      if (s.stage === s.maxStage) { s.maxStage++; }
      if (s.autoAdvance) advance(s, ev, false);
      else s.kills = T.killsPerStage;
    }
  }
}

function advance(s, ev, fromBoss) {
  if (fromBoss && s.stage === s.maxStage) s.maxStage++;
  if (s.stage + 1 > s.maxStage) return;
  s.stage++; s.kills = 0;
  s.maxStageEver = Math.max(s.maxStageEver || 1, s.stage);
  if (s.stage === 6) queueStory(s, 'orrin');
  if (fromBoss) s.autoAdvance = true;
  ev.push({ t: 'stage', stage: s.stage });
}

export function goToStage(s, stage) {
  if (stage < 1 || stage > s.maxStage || stage === s.stage) return false;
  s.stage = stage; s.kills = 0; s.enemy = null; s.spawnIn = T.respawnDelay;
  return true;
}

function partyFalls(s, ev) {
  s.stats.falls++;
  s.lastFallBoss = !!(s.enemy && s.enemy.boss);
  s.autoAdvance = false;
  s.stage = Math.max(1, s.stage - 1); s.kills = 0;
  s.enemy = null; s.recover = T.recoverTime; s.hp = 0;
  ev.push({ t: 'fall' });
}

export function tap(s, ev) {
  if (!s.enemy || s.enemy.hp <= 0 || s.recover > 0) return false;
  const crit = rng(s) < critChance(s);
  const dmg = tapDmg(s) * (crit ? T.critMult : 1);
  s.stats.taps++;
  ev.push({ t: 'tap', dmg, crit });
  damageEnemy(s, dmg, crit, 'tap', ev);
  return true;
}

export function challengeBoss(s) {
  s.autoAdvance = true;
  if (s.kills >= T.killsPerStage && s.stage + 1 <= s.maxStage) { s.stage++; s.kills = 0; s.enemy = null; s.spawnIn = T.respawnDelay; }
}

// One fixed logic step. dt is seconds, normally 1/20.
export function tick(s, dt, ev) {
  s.stats.playTime += dt;
  for (const k in s.cd) if (s.cd[k] > 0) s.cd[k] = Math.max(0, s.cd[k] - dt);
  if (s.veilLeft > 0) s.veilLeft = Math.max(0, s.veilLeft - dt);
  const mhp = maxHp(s);

  if (s.recover > 0) {
    s.recover -= dt;
    s.hp = Math.min(mhp, s.hp + mhp * dt / T.recoverTime);
    if (s.recover <= 0) { s.hp = mhp; s.recover = 0; }
    return;
  }
  // regen
  if (s.hp < mhp) {
    const r = Math.min(mhp - s.hp, regenPerSec(s) * dt);
    s.hp += r; if (s.perks.orrin) s.stats.healed += r * 0.5;
  }
  if (s.hp > mhp) s.hp = mhp;

  // walk back to the boss when the party is strong enough
  if (!s.autoAdvance && s.autoChallenge && s.kills >= T.killsPerStage && isBoss(s.stage + 1) && s.stage + 1 <= s.maxStage) {
    if (s.hp >= maxHp(s) * 0.95 && readiness(s, s.stage + 1).verdict === 'likely') challengeBoss(s);
  } else if (!s.autoAdvance && s.autoChallenge && s.kills >= T.killsPerStage && !isBoss(s.stage + 1) && s.stage + 1 <= s.maxStage && !s.lastFallBoss) {
    if (s.hp >= maxHp(s) * 0.95 && readiness(s, s.stage + 1).verdict === 'likely') challengeBoss(s);
  }

  if (!s.enemy) {
    // catch breath between fights instead of being worn down by a long string of enemies
    if (s.hp < mhp * 0.5) s.resting = true;
    if (s.resting) { if (s.hp >= mhp * 0.8) s.resting = false; else return; }
    s.spawnIn -= dt;
    if (s.spawnIn <= 0) spawnEnemy(s, ev);
    return;
  }

  // auto-cast skills
  if (s.auto.shadowstep && skillReady(s, 'shadowstep')) castSkill(s, 'shadowstep', ev);
  if (!s.enemy) return;
  if (s.auto.mend && skillReady(s, 'mend') && s.hp < mhp * 0.5) castSkill(s, 'mend', ev);
  if (s.auto.veil && skillReady(s, 'veil') && s.veilLeft <= 0 && (s.hp < mhp * 0.45 || (s.enemy.boss && s.hp < mhp * 0.8))) castSkill(s, 'veil', ev);

  // party swings
  s.swing.sable -= dt;
  while (s.swing.sable <= 0 && s.enemy) {
    s.swing.sable += T.sableSwing;
    const crit = rng(s) < critChance(s);
    const dmg = sableDps(s) * T.sableSwing * (crit ? T.critMult : 1);
    ev.push({ t: 'swing', who: 'sable', dmg, crit });
    damageEnemy(s, dmg, crit, 'sable', ev);
  }
  if (s.perks.orrin && s.up.cudgel > 0 && s.enemy) {
    s.swing.orrin -= dt;
    while (s.swing.orrin <= 0 && s.enemy) {
      s.swing.orrin += T.orrinSwing;
      const crit = rng(s) < critChance(s);
      const dmg = orrinDps(s) * T.orrinSwing * (crit ? T.critMult : 1);
      ev.push({ t: 'swing', who: 'orrin', dmg, crit });
      damageEnemy(s, dmg, crit, 'orrin', ev);
    }
  }
  if (!s.enemy) return;

  // enemy swings
  s.swing.enemy -= dt;
  while (s.swing.enemy <= 0 && s.enemy) {
    const boss = s.enemy.boss;
    s.swing.enemy += boss ? T.bossSwing : T.enemySwing;
    const dmg = boss ? bossHit(s.stage) : enemyHit(s.stage);
    if (s.veilLeft > 0) { ev.push({ t: 'enemyHit', dmg: 0, blocked: true }); continue; }
    s.hp -= dmg;
    ev.push({ t: 'enemyHit', dmg, blocked: false });
    if (s.hp <= 0) { partyFalls(s, ev); break; }
  }
}

// Deeds are checked about once a second.
export function checkDeeds(s, ev) {
  const val = { bladeLvl: s.up.blade, vows: s.vows };
  for (const d of DEEDS) {
    if (s.deeds[d.id]) continue;
    const v = val[d.stat] ?? s.stats[d.stat] ?? 0;
    if (v >= d.goal) { s.deeds[d.id] = true; ev.push({ t: 'deed', id: d.id }); }
  }
}
export function deedProgress(s, d) {
  const val = { bladeLvl: s.up.blade, vows: s.vows };
  return Math.min(1, (val[d.stat] ?? s.stats[d.stat] ?? 0) / d.goal);
}

// ---------- vow (prestige) ----------
export const vowUnlocked = s => !!s.bossesBeaten[T.vowUnlockBoss];
export function embersFor(s) {
  const m = s.maxStage;
  return m <= 12 ? 0 : Math.floor(Math.pow(m - 12, T.emberPow) * T.emberScale);
}
export function takeVow(s) {
  if (!vowUnlocked(s)) return 0;
  const gain = embersFor(s);
  if (gain <= 0) return 0;
  s.embers += gain; s.vows++;
  s.stage = 1; s.maxStage = 1; s.kills = 0; s.gold = 0;
  s.up = { blade: 1, strike: 0, vit: 0, cudgel: 0, salve: 0 };
  s.enemy = null; s.spawnIn = 0.8; s.autoAdvance = true; s.lastFallBoss = false;
  s.hp = maxHp(s); s.recover = 0;
  for (const k in s.cd) s.cd[k] = 0;
  return gain;
}

// ---------- offline catch-up ----------
// Runs the real tick for the first hours (same rules as live play), then extends the
// last hour's earning rate. No cap that punishes you for being away.
export function catchUp(s, seconds) {
  seconds = Math.min(seconds, T.offlineMaxSeconds);
  const res = { seconds, gold: 0, xp: 0, kills: 0, levels: 0, stageFrom: s.stage, stageTo: s.stage, sigils: 0, falls: 0 };
  if (seconds < 5) return res;
  const g0 = s.gold, k0 = s.stats.kills, l0 = s.level, sig0 = s.sigils, f0 = s.stats.falls;
  const exact = Math.min(seconds, T.offlineExactSeconds);
  const dt = 0.25, ev = [];
  let t = 0, lastHourGold = 0, lastHourKills = 0, lastHourXp = 0;
  const hourStart = Math.max(0, exact - 3600);
  let gMark = null, kMark = null, xpMark = null;
  let xpTotal = 0;
  while (t < exact) {
    if (gMark === null && t >= hourStart) { gMark = s.stats.goldEarned; kMark = s.stats.kills; xpMark = xpTotal; }
    tick(s, dt, ev);
    for (const e of ev) if (e.t === 'kill') xpTotal += e.xp;
    ev.length = 0;
    if (Math.floor(t) % 30 === 0) checkDeeds(s, ev);
    t += dt;
  }
  const span = exact - hourStart;
  if (seconds > exact && span > 0) {
    const rest = seconds - exact;
    const gRate = (s.stats.goldEarned - gMark) / span, kRate = (s.stats.kills - kMark) / span, xRate = (xpTotal - xpMark) / span;
    s.gold += gRate * rest; s.stats.goldEarned += gRate * rest;
    s.stats.kills += Math.floor(kRate * rest);
    addXp(s, xRate * rest, null);
    xpTotal += xRate * rest;
  }
  s.stats.awayReturns++;
  res.gold = s.gold - g0; res.kills = s.stats.kills - k0; res.levels = s.level - l0; res.xp = xpTotal;
  res.stageTo = s.stage; res.sigils = s.sigils - sig0; res.falls = s.stats.falls - f0;
  s.skillPoints = s.skillPoints; // levels already granted points
  return res;
}

// ---------- the "what next" goal ----------
export function nextGoal(s) {
  if (s.recover > 0) return { text: 'The party is back on its feet in a moment…', kind: 'info' };
  if (s.resting && !s.enemy) return { text: 'Catching breath before the next fight…', kind: 'info' };
  if (s.sigils > 0 && !s.perks.orrin && canSpendSigil(s, 'orrin')) return { text: 'Spend your Sigil to free Brother Orrin (Party tab).', kind: 'act', tab: 'party' };
  if (s.skillPoints > 0 && SKILLS.some(d => canLearn(s, d.id))) return { text: `You have ${s.skillPoints} skill point${s.skillPoints > 1 ? 's' : ''} to spend (Skills tab).`, kind: 'act', tab: 'skills' };
  if (s.sigils > 0) return { text: 'You have an unspent Sigil (Party tab).', kind: 'act', tab: 'party' };
  const nb = Math.ceil((s.stage + (isBoss(s.stage) ? 0 : 1)) / T.bossEvery) * T.bossEvery;
  const target = isBoss(s.stage) && s.enemy && s.enemy.boss ? s.stage : nb;
  const r = readiness(s, target);
  const name = bossOf(target).name;
  if (!s.autoAdvance && !isBoss(s.stage + 1) && s.stage + 1 <= s.maxStage && s.lastFallBoss === false) {
    const rn = readiness(s, s.stage + 1);
    return { text: `Farming stage ${s.stage}. Stage ${s.stage + 1} looks ${verdictText(rn.verdict)}.`, kind: rn.verdict };
  }
  if (!s.autoAdvance && isBoss(s.stage + 1)) {
    const need = r.verdict === 'likely' ? '' : ` About ${fmtRatio(1.5 / Math.max(r.ratio, 0.01))}× stronger needed.`;
    return { text: `Farming. ${name} waits at stage ${s.stage + 1}: ${verdictText(r.verdict)}.${need}`, kind: r.verdict, boss: true };
  }
  if (target - s.stage > 2) return { text: `Next: ${name} at stage ${target}.` + (!vowUnlocked(s) && target === T.vowUnlockBoss ? ' Beat it to unlock the Vow of Ash.' : ''), kind: 'info', boss: true };
  if (!vowUnlocked(s) && target === T.vowUnlockBoss) return { text: `Defeat ${name} (stage ${target}) to unlock the Vow of Ash.`, kind: r.verdict, boss: true };
  if (s.enemy && s.enemy.boss) return { text: `Fighting ${name}. The fight looks ${verdictText(r.verdict)}. Tap to help!`, kind: r.verdict, boss: true };
  return { text: `Next: ${name} at stage ${target}. Fight looks ${verdictText(r.verdict)}.`, kind: r.verdict, boss: true };
}
const fmtRatio = x => x < 10 ? x.toFixed(1) : Math.round(x).toString();
export function verdictText(v) { return v === 'likely' ? 'winnable' : v === 'close' ? 'close' : 'too hard for now'; }
