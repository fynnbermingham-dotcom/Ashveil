// Pure game logic. No DOM, no canvas: runs the same in the browser, offline catch-up and tools/sim.mjs.
import { VERSION, TUNE as T, HEROES, UPGRADES, SKILLS, SIGIL_USES, SIGIL_MAX_RANK, SKINS, DEEDS, BANDS, BOSSES, CHAPTERS, ENDLESS_PLACE, MILESTONE_EVERY, SAINT } from './data.js';

export const HERO_IDS = ['sable', 'orrin', 'wren'];

// ---------- helpers ----------
export function rng(state) { // mulberry32, deterministic per save
  let t = (state.seed = (state.seed + 0x6D2B79F5) >>> 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const upg = id => UPGRADES.find(u => u.id === id);
export const upgDef = upg;
export const skillDef = id => SKILLS.find(s => s.id === id);
const sk = (s, id) => s.skills[id] || 0;

function freshUps() { const u = () => ({ dmg: 1, hp: 0, rgn: 0, cc: 0, kb: 0, cd: 0, sun: 0, res: 0, blk: 0 }); return { sable: u(), orrin: u(), wren: u() }; }

export function newState(now = Date.now()) {
  return {
    v: VERSION, created: now, savedAt: now,
    seed: (now ^ 0x9e3779b9) >>> 0,
    stage: 1, maxStage: 1, maxStageEver: 1, kills: 0, autoAdvance: true, autoChallenge: true,
    gold: 0, xp: 0, level: 1, skillPoints: 0,
    up: freshUps(),
    skills: Object.fromEntries(SKILLS.map(d => [d.id, 0])),
    auto: Object.fromEntries(SKILLS.filter(d => d.active).map(d => [d.id, true])), // switched on, but only works once bought
    autoWhen: Object.fromEntries(SKILLS.filter(d => d.active).map(d => [d.id, 'smart'])), // activation requirement for auto-cast (AUTO_WHEN)
    cd: Object.fromEntries(SKILLS.filter(d => d.active).map(d => [d.id, 0])),
    buff: { veil: 0, mark: 0, flurry: 0, bloodlet: 0, sanctuary: 0, fence: 0 }, windfall: 0,
    miracleUsed: false, mana: T.manaBase, autoOwned: {},
    perks: {}, sigils: 0, orrin: false, wren: false, bossesBeaten: {}, embers: 0, vows: 0,
    deeds: {}, seen: {}, storyQueue: ['intro'],
    stats: { kills: 0, taps: 0, bossKills: 0, falls: 0, healed: 0, awayReturns: 0, chapters: 0, goldEarned: 0, playTime: 0, activeTime: 0, awayTime: 0, runTime: 0, crits: 0, killingBlows: 0, blocks: 0, timeouts: 0, farmKills: 0 },
    heroes: { sable: { hp: HEROES.sable.hp, down: 0 }, orrin: { hp: HEROES.orrin.hp, down: 0 }, wren: { hp: HEROES.wren.hp, down: 0 } },
    recover: 0, resting: false,
    swing: { sable: 0, orrin: 0.4, wren: 0.2, enemy: 0 },
    enemy: null, spawnIn: 0.6, lastFallBoss: false,
    settings: { sound: true, music: 60, sfx: 80, shake: true, holdTap: true, tapping: true },
    skin: { sable: 'sable', orrin: 'orrin', wren: 'wren' },
  };
}

// Old saves (version 1) used a different set of upgrades. Keep what still means something.
export function migrate(s) {
  if (!s.v || s.v < 2) {
    const fresh = newState(s.created || Date.now());
    fresh.deeds = s.deeds || {}; fresh.stats = { ...fresh.stats, ...(s.stats || {}) };
    fresh.settings = { ...fresh.settings, ...(s.settings || {}) };
    fresh.storyQueue = ['rework', 'intro'];
    return fresh;
  }
  if (s.v < 3) migrate3(s);
  if (s.v < 4) migrate4(s);
  for (const h of Object.keys(s.up || {})) for (const u of UPGRADES) {
    if (s.up[h][u.id] === undefined) s.up[h][u.id] = u.start || 0;
    if (u.max && s.up[h][u.id] > u.max) s.up[h][u.id] = u.max;
  }
  if (s.stats && s.stats.activeTime === undefined) { s.stats.activeTime = s.stats.playTime || 0; s.stats.runTime = s.vows ? 0 : s.stats.playTime || 0; } // older saves: best guess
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

// Version 4 (1.12): the stage-50 upgrades and their follow-ups were far too cheap.
// Their levels go back to 0 and the gold paid for them (at the old prices) comes back.
const OLD_PRICES = { cc: [40, 1.22], kb: [600, 1.24], cd: [30, 1.18], sun: [500, 1.24], res: [25, 1.14], blk: [400, 1.22] };
function migrate4(s) {
  for (const h of Object.keys(s.up || {})) for (const [id, [b, g]] of Object.entries(OLD_PRICES)) {
    const n = s.up[h][id] || 0;
    if (n > 0 && HEROES[h]) s.gold = (s.gold || 0) + b * HEROES[h].costMult * (Math.pow(g, n) - 1) / (g - 1);
    s.up[h][id] = 0;
  }
  s.storyQueue = [...(s.storyQueue || []), 'rebalance112'];
}

// Version 3 (full game): companions join later, skills unlock later and crits are capped.
// Ranks in skills that are now locked come back as skill points.
function migrate3(s) {
  if (s.orrin && !(s.bossesBeaten || {})[T.orrinJoins]) { s.orrin = false; if (s.seen) delete s.seen.orrinJoined; }
  if (s.wren && !(s.bossesBeaten || {})[T.wrenJoins]) { s.wren = false; if (s.seen) delete s.seen.wrenJoined; }
  for (const d of SKILLS) {
    const r = (s.skills || {})[d.id] || 0;
    if (r && !((d.who === 'sable' || s[d.who]) && (s.maxStageEver || 1) >= d.unlock)) { s.skillPoints = (s.skillPoints || 0) + r; s.skills[d.id] = 0; }
  }
  for (const h of Object.keys(s.up || {})) {
    for (const u of UPGRADES) if (u.max && s.up[h][u.id] > u.max) s.up[h][u.id] = u.max;
  }
}

// ---------- stage data ----------
export const isBoss = stage => stage % T.bossEvery === 0;
export const isEndless = stage => stage > T.chapterEnd;
// A zone is four stages plus the boss that closes it. Past the story, the Endless Night loops the zones.
function bandOf(stage) {
  const i = Math.floor((stage - 1) / T.bossEvery);
  return BANDS[i % BANDS.length];
}
export function placeOf(stage) { return isEndless(stage) ? ENDLESS_PLACE : bandOf(stage).place; }
export function themeOf(stage) { return isEndless(stage) ? 'endless' : bandOf(stage).theme; }
export function chapterOf(stage) { return CHAPTERS.find(c => stage >= c.from && stage <= c.to) || null; }
export function bossOf(stage) {
  if (BOSSES[stage] && !isEndless(stage)) return BOSSES[stage];
  const keys = Object.keys(BOSSES);
  const b = BOSSES[keys[(stage / T.bossEvery - 1) % keys.length]];
  return { ...b, name: 'Echo of ' + b.name.replace(/^The /, 'the ') };
}
// Growth per stage is steep in Lowgate (the tuned test chapter) and gentler after it, so 200 stages stay reachable.
const grow = (stage, early, late, last = late) => Math.pow(early, Math.min(stage, T.lateFrom) - 1)
  * Math.pow(late, Math.max(0, Math.min(stage, T.lastFrom) - T.lateFrom)) * Math.pow(last, Math.max(0, stage - T.lastFrom));
export const enemyHp = stage => T.enemyHpBase * grow(stage, T.enemyHpGrowth, T.enemyHpGrowthLate, T.enemyHpGrowthLast);
export const enemyHit = stage => T.enemyHitBase * grow(stage, T.enemyHitGrowth, T.enemyHitGrowthLate, T.enemyHitGrowthLast);
export const enemyGold = stage => T.goldBase * grow(stage, T.goldGrowth, T.goldGrowthLate);
export const enemyXp = stage => T.xpBase * grow(stage, T.xpGrowth, T.xpGrowthLate);
export const bossHp = stage => enemyHp(stage) * T.bossHpMult;
export const bossHit = stage => enemyHit(stage) * T.bossHitMult;

// ---------- stats ----------
function deedBonus(s, key) {
  let b = 0;
  for (const d of DEEDS) if (s.deeds[d.id] && d.reward[key]) b += d.reward[key];
  return b;
}
const perk = (s, id) => (s.perks[id] || 0) * SIGIL_USES.find(u => u.id === id).per;
export const levelMult = s => Math.pow(T.levelBonus, s.level - 1);
export function partyDmgMult(s) {
  return levelMult(s) * (1 + s.embers * T.emberDmg) * (1 + deedBonus(s, 'dmg')) * (1 + perk(s, 'whet')) * (1 + 0.10 * sk(s, 'tonic')) * (1 + 0.06 * sk(s, 'tithe'));
}
export function goldMult(s) { return (1 + s.embers * T.emberGold) * (1 + deedBonus(s, 'gold')) * (1 + perk(s, 'coin')) * (1 + 0.10 * sk(s, 'pickpocket')) * (1 + 0.12 * sk(s, 'dice')) * (1 + 0.06 * sk(s, 'tithe')); }
export function xpMult(s) { return (1 + perk(s, 'dust')) * (1 + 0.15 * sk(s, 'sermon')) * (1 + 0.12 * sk(s, 'keen')); }
export function hpMult(s) { return levelMult(s) * (1 + deedBonus(s, 'hp')) * (1 + perk(s, 'lung')); }

const milestone = lvl => Math.pow(T.milestoneMult, Math.floor(lvl / MILESTONE_EVERY));
// Raw value of one upgrade for one hero at a level.
export function upgradeValue(h, id, lvl) {
  const H = HEROES[h];
  switch (id) {
    case 'dmg': return lvl <= 0 ? 0 : H.dmg * lvl * milestone(lvl);
    case 'hp': return H.hp * Math.pow(1.09, lvl);
    case 'cc': return T.baseCrit + 0.01 * lvl;
    case 'cd': return Math.min(T.critMultCap, T.baseCritMult + 0.05 * lvl);
    case 'res': return Math.min(0.5, lvl / (lvl + 30));
    case 'blk': return 0.01 * Math.min(lvl, 30);
    case 'kb': return 0.01 * Math.min(lvl, 25);        // chance a crit is a Killing Blow
    case 'sun': return 0.002 * Math.min(lvl, 25);      // extra damage taken per Sunder stack
  }
  return 0;
}
export const heroActive = (s, h) => h === 'sable' || (h === 'orrin' && s.orrin) || (h === 'wren' && s.wren);
export function heroDps(s, h) { // damage per second without crits or buffs
  if (!heroActive(s, h)) return 0;
  let d = upgradeValue(h, 'dmg', s.up[h].dmg) * partyDmgMult(s);
  if (h === 'sable') d *= 1 + 0.12 * sk(s, 'bleed');
  return d;
}
export const critChance = (s, h) => Math.min(T.critChanceCap, upgradeValue(h, 'cc', lvlOf(s, h, 'cc')));
export const critMult = (s, h) => Math.min(T.critMultCap, upgradeValue(h, 'cd', lvlOf(s, h, 'cd')));
export function maxHp(s, h) { return upgradeValue(h, 'hp', s.up[h].hp) * hpMult(s); }
export function resist(s, h) { // share of damage removed
  const r = upgradeValue(h, 'res', lvlOf(s, h, 'res'));
  return 1 - (1 - r) * (1 - 0.05 * sk(s, 'faith'));
}
// Each hero heals on their own: a base rate per hero, more per Regen level, plus Orrin's Bonesetter.
// Fixed healing per second: each hero's own base, multiplied per Regen level, plus levels and Bonesetter.
export function regenAt(s, h, lvl) { return HEROES[h].regen * Math.pow(T.regenGrowth, lvl) * hpMult(s) * (1 + 0.1 * sk(s, 'bonesetter')); }
export function regenPerSec(s, h) { return regenAt(s, h, s.up[h].rgn); }
export function avgDps(s, h) {
  const base = heroDps(s, h), cc = critChance(s, h), cm = critMult(s, h);
  const twice = h === 'sable' ? 1 + 0.06 * sk(s, 'fangs') : 1;
  const kb = killChance(s, h), sun = 1 + sunderPerStack(s, h) * SUNDER_STACKS * Math.min(1, cc * 3);
  return base * (1 + cc * (cm * (1 + kb) - 1)) * twice * sun;
}
export function partyAvgDps(s) { return HERO_IDS.reduce((a, h) => a + avgDps(s, h), 0); }
export function tapDmg(s) {
  return heroDps(s, 'sable') * T.swing.sable * T.tapShare;
}
export function partyMaxHp(s) { return HERO_IDS.filter(h => heroActive(s, h)).reduce((a, h) => a + maxHp(s, h), 0); }
export function partyHp(s) { return HERO_IDS.filter(h => heroActive(s, h)).reduce((a, h) => a + Math.max(0, s.heroes[h].hp), 0); }

// ---------- costs ----------
// An upgrade with `needs` stays shut until that upgrade is maxed for the same hero.
export function upgradeLocked(s, h, id) { const u = upg(id); return stageLocked(s, id) || (!!u.needs && (upgradeLocked(s, h, u.needs) || s.up[h][u.needs] < upg(u.needs).max)); }
// Resilience and the crit upgrades open at stage 50: until then their levels count for nothing.
export function stageLocked(s, id) { const u = upg(id); return !!u.fromStage && (s.maxStageEver || 1) < u.fromStage; }
const lvlOf = (s, h, id) => upgradeLocked(s, h, id) ? 0 : s.up[h][id];
export const blockChance = (s, h) => upgradeValue(h, 'blk', lvlOf(s, h, 'blk'));
export const killChance = (s, h) => upgradeValue(h, 'kb', lvlOf(s, h, 'kb'));
export const sunderPerStack = (s, h) => upgradeValue(h, 'sun', lvlOf(s, h, 'sun'));
export const SUNDER_STACKS = 10;
// One crit roll: returns the damage multiplier and what happened. Killing Blows double the crit; crits add Sunder.
function critRoll(s, h) {
  if (rng(s) >= critChance(s, h)) return { m: 1, crit: false, kb: false };
  const kb = rng(s) < killChance(s, h);
  const e = s.enemy, per = sunderPerStack(s, h);
  if (e && per > 0) { e.sunder = Math.min(SUNDER_STACKS, (e.sunder || 0) + 1); e.sunderPer = Math.max(e.sunderPer || 0, per); }
  return { m: critMult(s, h) * (kb ? 2 : 1), crit: true, kb };
}
export function costOf(h, id, lvl) { const u = upg(id); return u.baseCost * HEROES[h].costMult * Math.pow(u.growth, lvl - (u.start || 0)); }
export function bulkCost(h, id, lvl, n) {
  const g = upg(id).growth;
  return costOf(h, id, lvl) * (Math.pow(g, n) - 1) / (g - 1);
}
export function maxAffordable(s, h, id) {
  const u = upg(id), lvl = s.up[h][id], g = u.growth;
  if (upgradeLocked(s, h, id)) return 0;
  const cap = u.max ? u.max - lvl : Infinity;
  const c0 = costOf(h, id, lvl);
  let n = Math.floor(Math.log(s.gold * (g - 1) / c0 + 1) / Math.log(g));
  n = Math.max(0, Math.min(n, cap));
  while (n > 0 && bulkCost(h, id, lvl, n) > s.gold) n--;
  return n;
}
export function buy(s, h, id, n = 1) {
  const u = upg(id);
  if (!heroActive(s, h) || upgradeLocked(s, h, id)) return 0;
  if (u.max) n = Math.min(n, u.max - s.up[h][id]);
  if (n <= 0) return 0;
  const c = bulkCost(h, id, s.up[h][id], n);
  if (c > s.gold) return 0;
  const before = maxHp(s, h);
  s.gold -= c; s.up[h][id] += n;
  if (id === 'hp' && !s.heroes[h].down) s.heroes[h].hp += maxHp(s, h) - before;
  return n;
}

// ---------- levels and skills ----------
export const xpNeed = lvl => T.xpNeedBase * Math.pow(T.xpNeedGrowth, lvl - 1);
function scaleHp(s, fn) { // keep each hero at the same share of health when max health changes
  const f = HERO_IDS.map(h => s.heroes[h].hp / maxHp(s, h));
  fn();
  HERO_IDS.forEach((h, i) => { if (!s.heroes[h].down) s.heroes[h].hp = f[i] * maxHp(s, h); });
}
function addXp(s, amount, ev) {
  s.xp += amount;
  if (s.xp < xpNeed(s.level)) return;
  scaleHp(s, () => {
    while (s.xp >= xpNeed(s.level)) {
      s.xp -= xpNeed(s.level); s.level++; s.skillPoints++;
      ev && ev.push({ t: 'level', level: s.level });
    }
  });
}
export function skillUnlocked(s, id) {
  const d = skillDef(id);
  if (!heroActive(s, d.who)) return false;
  return s.maxStageEver >= d.unlock;
}
// Skill point price of the next rank. Skills up to 5 ranks: rank n costs n points.
// Longer skills go up every two ranks: 1, 1, 2, 2, 3, 3...
export function skillCost(id, rank = null) {
  const d = skillDef(id), n = (rank ?? 0) + 1;
  return d.max <= 5 ? n : Math.ceil(n / 2);
}
export const nextSkillCost = (s, id) => skillCost(id, sk(s, id));
export function canLearn(s, id) { return skillUnlocked(s, id) && sk(s, id) < skillDef(id).max && s.skillPoints >= nextSkillCost(s, id); }
export function learn(s, id) {
  if (!canLearn(s, id)) return false;
  s.skillPoints -= nextSkillCost(s, id); s.skills[id]++;
  return true;
}
const downed = s => HERO_IDS.find(h => heroActive(s, h) && s.heroes[h].down > 0);
export const maxMana = s => T.manaBase + T.manaPerLevel * (s.level - 1);
export const manaCost = (s, id) => Math.round(maxMana(s) * (skillDef(id).mana || 0) / 100);
export const autoCost = id => enemyGold(Math.max(3, skillDef(id).unlock)) * T.autoCostMult;
export function canBuyAuto(s, id) { return skillDef(id).active && !s.autoOwned[id] && sk(s, id) > 0 && s.gold >= autoCost(id); }
export function buyAuto(s, id) { if (!canBuyAuto(s, id)) return false; s.gold -= autoCost(id); s.autoOwned[id] = true; s.auto[id] = true; return true; }

// ---------- auto-cast activation requirements ----------
// Each auto-cast skill has a rule that must hold before it fires. 'smart' is the built-in rule
// for that skill (the behaviour before 1.15); the others are the same for every skill.
export const AUTO_WHEN = [
  { id: 'smart', name: 'Smart (built-in)' },
  { id: 'always', name: 'Whenever ready' },
  { id: 'boss', name: 'Boss fights only' },
  { id: 'tough', name: 'Bosses and tough foes' },
  { id: 'hp75', name: 'Party health below 75%' },
  { id: 'hp50', name: 'Party health below 50%' },
  { id: 'hp30', name: 'Party health below 30%' },
  { id: 'mana', name: 'Mana above 70%' },
  { id: 'down', name: 'A hero is down' },
];
const GUARDS = ['mend', 'salts', 'veil', 'sanctuary'];
const AUTO_ORDER = ['salts', 'mend', 'veil', 'sanctuary', 'mark', 'flurry', 'bloodlet', 'blossom', 'shadowstep', 'volley', 'windfall', 'fence', 'count'];
// What the Smart rule does for each skill, shown in the game.
export const SMART_RULE = {
  salts: 'as soon as a hero falls', mend: 'when party health drops below 55%',
  veil: 'when party health is below 45%, or below 80% in a boss fight', sanctuary: 'in boss fights or below 60% party health',
  mark: 'on bosses and tough foes', flurry: 'on bosses and tough foes', bloodlet: 'on bosses and tough foes',
  blossom: 'in boss fights', shadowstep: 'whenever mana is spare', volley: 'whenever mana is spare',
  windfall: 'whenever mana is spare', fence: 'whenever mana is spare', count: 'whenever mana is spare',
};
export const autoOn = (s, id) => !!(s.autoOwned[id] && s.auto[id]);
export const autoRule = (s, id) => (s.autoWhen && AUTO_WHEN.some(w => w.id === s.autoWhen[id])) ? s.autoWhen[id] : 'smart';
export function setAutoWhen(s, id, when) {
  if (!skillDef(id).active || !AUTO_WHEN.some(w => w.id === when)) return false;
  (s.autoWhen ||= {})[id] = when; return true;
}
// True when skill id may auto-cast now. Hard limits always apply (Salts needs a fallen hero,
// shields don't stack, attacks keep a mana reserve while a healing skill is on auto);
// on top of that the skill's chosen requirement must hold.
export function autoWants(s, id, hpFrac = partyHp(s) / partyMaxHp(s)) {
  const boss = !!(s.enemy && s.enemy.boss);
  const tough = boss || !!(s.enemy && s.enemy.hp > s.enemy.maxHp * 0.6);
  const guard = GUARDS.includes(id);
  if (id === 'salts' && !downed(s)) return false;
  if ((id === 'veil' || id === 'sanctuary') && (s.buff.veil > 0 || s.buff.sanctuary > 0)) return false;
  if (id === 'windfall' && s.windfall > 0) return false;
  if (id === 'fence' && s.buff.fence > 0) return false;
  if (!guard && GUARDS.some(g => autoOn(s, g) && sk(s, g) > 0) && s.mana - manaCost(s, id) < maxMana(s) * 0.3) return false;
  switch (autoRule(s, id)) {
    case 'always': return true;
    case 'boss': return boss;
    case 'tough': return tough;
    case 'hp75': return hpFrac < 0.75;
    case 'hp50': return hpFrac < 0.5;
    case 'hp30': return hpFrac < 0.3;
    case 'mana': return s.mana >= maxMana(s) * 0.7;
    case 'down': return !!downed(s);
  }
  switch (id) { // smart
    case 'mend': return hpFrac < 0.55;
    case 'veil': return hpFrac < 0.45 || (boss && hpFrac < 0.8);
    case 'sanctuary': return hpFrac < 0.6 || boss;
    case 'mark': case 'flurry': case 'bloodlet': return tough;
    case 'blossom': return boss;
    default: return true;
  }
}
export function skillReady(s, id) {
  const who = skillDef(id).who;
  return s.mana >= manaCost(s, id) && sk(s, id) > 0 && skillUnlocked(s, id) && s.cd[id] <= 0 && s.recover <= 0 && !(s.heroes[who].down > 0);
}
export function castSkill(s, id, ev) {
  if (!skillReady(s, id)) return false;
  const r = sk(s, id), d = skillDef(id);
  const fighting = s.enemy && s.enemy.hp > 0;
  switch (id) {
    case 'shadowstep': {
      if (!fighting) return false;
      const dmg = (8 + 4 * r) * heroDps(s, 'sable') * dmgTakenMult(s);
      ev.push({ t: 'skill', id, dmg }); damageEnemy(s, dmg, ev); break;
    }
    case 'blossom': {
      if (!fighting) return false;
      const dmg = (20 + 10 * r) * heroDps(s, 'sable') * critMult(s, 'sable') * dmgTakenMult(s);
      ev.push({ t: 'skill', id, dmg }); damageEnemy(s, dmg, ev); break;
    }
    case 'veil': s.buff.veil = 2 + r; ev.push({ t: 'skill', id }); break;
    case 'mark': if (!fighting) return false; s.buff.mark = 8; ev.push({ t: 'skill', id }); break;
    case 'flurry': if (!fighting) return false; s.buff.flurry = 4 + r; ev.push({ t: 'skill', id }); break;
    case 'bloodlet': if (!fighting) return false; s.buff.bloodlet = 8; ev.push({ t: 'skill', id }); break;
    case 'sanctuary': s.buff.sanctuary = 4 + r; ev.push({ t: 'skill', id }); break;
    case 'volley': {
      if (!fighting) return false;
      const dmg = (10 + 4 * r) * heroDps(s, 'wren') * dmgTakenMult(s);
      ev.push({ t: 'skill', id, dmg }); damageEnemy(s, dmg, ev); break;
    }
    case 'fence': s.buff.fence = 12 + 3 * r; ev.push({ t: 'skill', id }); break;
    case 'count': {
      const g = (10 + 5 * r) * enemyGold(s.stage) * goldMult(s);
      s.gold += g; s.stats.goldEarned += g; ev.push({ t: 'skill', id }, { t: 'loot', gold: g }); break;
    }
    case 'windfall': s.windfall = 5 + r; ev.push({ t: 'skill', id }); break;
    case 'mend': {
      let total = 0;
      for (const h of HERO_IDS) {
        if (!heroActive(s, h) || s.heroes[h].down) continue;
        const m = maxHp(s, h), amt = Math.min(m - s.heroes[h].hp, m * (0.2 + 0.08 * r));
        s.heroes[h].hp += amt; total += amt;
      }
      if (total <= 0) return false;
      s.stats.healed += total; ev.push({ t: 'skill', id }, { t: 'heal', amt: total }); break;
    }
    case 'salts': {
      const h = downed(s); if (!h) return false;
      s.heroes[h].down = 0; s.heroes[h].hp = maxHp(s, h) * (0.2 + 0.1 * r);
      ev.push({ t: 'skill', id }, { t: 'revive', who: h }); break;
    }
    default: return false;
  }
  s.cd[id] = d.cd;
  s.mana -= manaCost(s, id);
  return true;
}

// ---------- sigils ----------
export const sigilCost = (s, id) => (s.perks[id] || 0) + 1;
export function canSpendSigil(s, id) { return (s.perks[id] || 0) < SIGIL_MAX_RANK && s.sigils >= sigilCost(s, id); }
export function spendSigil(s, id) {
  if (!canSpendSigil(s, id)) return false;
  s.sigils -= sigilCost(s, id);
  scaleHp(s, () => { s.perks[id] = (s.perks[id] || 0) + 1; });
  return true;
}

// ---------- skins ----------
export const skinUnlocked = (s, id) => { const k = SKINS.find(k => k.id === id); return k.deed ? !!s.deeds[k.deed] : s.vows >= k.vows; };
export function setSkin(s, id) {
  const k = SKINS.find(x => x.id === id);
  if (!k || !skinUnlocked(s, id)) return false;
  s.skin[k.who] = id; return true;
}

// ---------- story ----------
export function queueStory(s, key) {
  if (s.seen[key]) return;
  s.seen[key] = true;
  s.storyQueue.push(key);
}

// ---------- damage modifiers ----------
function dmgTakenMult(s) { // multiplier on damage the enemy takes
  let m = 1;
  if (s.buff.mark > 0) m *= 1.3 + 0.1 * sk(s, 'mark');
  if (s.enemy && s.enemy.boss) m *= 1 + 0.15 * sk(s, 'assassin');
  if (s.enemy && s.enemy.sunder) m *= 1 + s.enemy.sunder * s.enemy.sunderPer;
  return m;
}
function incomingMult(s) {
  let m = 1 - 0.04 * sk(s, 'plague');
  if (s.buff.sanctuary > 0) m *= 0.5;
  return m;
}

// ---------- boss readiness ----------
// Compares how long a fight takes with how long the party lasts. Taps are left out on purpose:
// they turn a "close" fight into a win.
export function readiness(s, stage) {
  const boss = isBoss(stage);
  const hp = boss ? bossHp(stage) : enemyHp(stage) * T.killsPerStage;
  let dps = partyAvgDps(s) * (boss ? 1 + 0.15 * sk(s, 'assassin') : 1);
  if (sk(s, 'shadowstep')) dps += (8 + 4 * sk(s, 'shadowstep')) * heroDps(s, 'sable') / 18;
  const ttk = hp / Math.max(1e-9, dps);
  const hit = (boss ? bossHit(stage) / T.bossSwing : enemyHit(stage) / T.enemySwing) * (1 - 0.04 * sk(s, 'plague'));
  // effective health: each hero's health stretched by resilience; every blow lands on each hero
  const act = HERO_IDS.filter(h => heroActive(s, h));
  let ehp = 0, regen = 0;
  for (const h of act) {
    const dodge = h === 'sable' ? 0.04 * sk(s, 'ghost') : 0;
    const k = Math.max(0.05, (1 - resist(s, h)) * (1 - dodge) * (1 - blockChance(s, h)));
    ehp += maxHp(s, h) / k;
    regen += regenPerSec(s, h) / k;
  }
  if (sk(s, 'mend')) regen += partyMaxHp(s) * (0.2 + 0.08 * sk(s, 'mend')) / 25 * 0.6;
  const veil = sk(s, 'veil') ? (2 + sk(s, 'veil')) / 40 * 0.7 : 0;
  const net = hit * act.length * (1 - veil) - regen;
  const ttd = net <= 0 ? Infinity : ehp / net;
  // bosses must also fall inside the time limit: the clock counts like the party's health
  const lifeRatio = ttd / ttk, timeRatio = boss ? T.bossTimeLimit / ttk : Infinity;
  const ratio = Math.min(lifeRatio, timeRatio * 1.3);
  const verdict = lifeRatio >= 1.5 && timeRatio >= 1.15 ? 'likely' : lifeRatio >= 0.8 && timeRatio >= 0.9 ? 'close' : 'notyet';
  return { ttk, ttd, ratio, verdict };
}

// ---------- combat ----------
function spawnEnemy(s, ev) {
  const st = s.stage;
  if (isBoss(st)) {
    const b = bossOf(st);
    s.enemy = { name: b.name, kind: b.kind, tint: b.tint, boss: true, hp: bossHp(st), maxHp: bossHp(st), extra: b };
    s.miracleUsed = false;
    s.bossClock = T.bossTimeLimit;
    if (!isEndless(st)) queueStory(s, 'boss' + st);
  } else {
    const foes = bandOf(st).foes;
    const f = foes[Math.floor(rng(s) * foes.length)];
    s.enemy = { name: f.name, kind: f.kind, tint: f.tint, boss: false, hp: enemyHp(st), maxHp: enemyHp(st) };
  }
  s.swing.enemy = (s.enemy.boss ? T.bossSwing : T.enemySwing) * 0.9;
  ev.push({ t: 'spawn', boss: s.enemy.boss });
}

function damageEnemy(s, dmg, ev) {
  const e = s.enemy;
  if (!e || e.hp <= 0) return;
  e.hp -= dmg;
  if (e.hp <= 0) killEnemy(s, ev);
}

function killEnemy(s, ev) {
  const e = s.enemy, st = s.stage;
  const wf = s.windfall > 0 ? 3 : 1; if (s.windfall > 0) s.windfall--;
  // a boss you have already beaten pays a farming bounty: more per second than normal foes 4 stages further on
  const farm = e.boss && s.bossesBeaten[st] && !isEndless(st);
  if (farm) s.stats.farmKills++;
  const gold = enemyGold(st) * goldMult(s) * (e.boss ? (farm ? T.bossFarmGold : T.bossGoldMult) * (1 + 0.3 * sk(s, 'robber')) : 1) * (s.buff.fence > 0 ? 2 : 1) * wf;
  const xp = enemyXp(st) * xpMult(s) * (e.boss ? (farm ? T.bossFarmXp : T.bossXpMult) * (1 + 0.3 * sk(s, 'lore')) : 1) * wf;
  s.gold += gold; s.stats.goldEarned += gold; s.stats.kills++;
  ev.push({ t: 'kill', gold, xp, boss: e.boss, name: e.name });
  addXp(s, xp, ev);
  s.enemy = null; s.spawnIn = T.respawnDelay;
  s.buff.mark = 0;
  if (e.boss) {
    s.stats.bossKills++;
    if (!s.bossesBeaten[st] && !isEndless(st)) {
      s.bossesBeaten[st] = true;
      ev.push({ t: 'bossFirst', stage: st });
      if (st === T.orrinJoins && !s.orrin) { s.orrin = true; s.heroes.orrin.hp = maxHp(s, 'orrin'); s.heroes.orrin.down = 0; queueStory(s, 'orrinJoined'); ev.push({ t: 'joined', who: 'orrin' }); }
      if (st === T.wrenJoins && !s.wren) { s.wren = true; s.heroes.wren.hp = maxHp(s, 'wren'); s.heroes.wren.down = 0; queueStory(s, 'wrenJoined'); ev.push({ t: 'joined', who: 'wren' }); }
      if (st === T.vowUnlockBoss) queueStory(s, 'vow');
      const ch = CHAPTERS.find(c => c.to === st);
      if (ch) {
        queueStory(s, ch.n === 1 ? 'ending' : ch.n === CHAPTERS.length ? 'finale' : 'ch' + ch.n + 'end');
        s.stats.chapters = Math.max(ch.n, s.stats.chapters);
        ev.push({ t: 'chapter', n: ch.n });
      }
    }
    // farming: stay on a beaten boss and fight it again; pushing moves on
    if (s.autoAdvance) advance(s, ev, true);
    else if (s.stage === s.maxStage) s.maxStage++;
  } else {
    s.kills++;
    if (s.kills >= T.killsPerStage) {
      if (s.stage === s.maxStage) s.maxStage++;
      if (s.autoAdvance) advance(s, ev, false);
      else s.kills = T.killsPerStage;
    }
  }
}

function advance(s, ev, fromBoss) {
  if (fromBoss && s.stage === s.maxStage) s.maxStage++;
  if (s.stage + 1 > s.maxStage) return;
  s.stage++; s.kills = 0;
  if (s.stage > s.maxStageEver) {
    s.maxStageEver = s.stage;
    for (const d of SKILLS) if (d.unlock === s.stage && heroActive(s, d.who)) ev.push({ t: 'skillUnlock', id: d.id });
  }
  if (s.stage === 6) queueStory(s, 'orrin');
  const ch = CHAPTERS.find(c => c.from === s.stage);
  if (ch && ch.n > 1) queueStory(s, 'ch' + ch.n);
  if (fromBoss) s.autoAdvance = true;
  ev.push({ t: 'stage', stage: s.stage });
}

export function goToStage(s, stage) {
  if (stage < 1 || stage > s.maxStage || stage === s.stage) return false;
  s.stage = stage; s.kills = 0; s.enemy = null; s.spawnIn = T.respawnDelay;
  return true;
}

function partyFalls(s, ev, timeout = false) {
  s.stats.falls++;
  s.lastFallBoss = !!(s.enemy && s.enemy.boss);
  s.autoAdvance = false;
  s.stage = Math.max(1, s.stage - 1); s.kills = 0;
  s.enemy = null; s.recover = T.recoverTime;
  if (!timeout) for (const h of HERO_IDS) { s.heroes[h].hp = 0; s.heroes[h].down = 0; }
  else s.recover = 0.8;
  for (const k in s.buff) s.buff[k] = 0;
  ev.push({ t: 'fall', timeout });
}

export const tapAllowed = s => s.settings.tapping !== false && s.stage <= T.tapUntilStage;
export function tap(s, ev) {
  if (!tapAllowed(s) || !s.enemy || s.enemy.hp <= 0 || s.recover > 0) return false;
  const cr = critRoll(s, 'sable'), crit = cr.crit;
  const dmg = tapDmg(s) * cr.m * dmgTakenMult(s);
  s.stats.taps++;
  ev.push({ t: 'tap', dmg, crit });
  damageEnemy(s, dmg, ev);
  return true;
}

export function challengeBoss(s) {
  s.autoAdvance = true;
  if (s.kills >= T.killsPerStage && s.stage + 1 <= s.maxStage) { s.stage++; s.kills = 0; s.enemy = null; s.spawnIn = T.respawnDelay; }
}

function heroSwing(s, h, ev) {
  const cr = critRoll(s, h), crit = cr.crit;
  let dmg = heroDps(s, h) * T.swing[h] * cr.m * dmgTakenMult(s);
  if (h === 'orrin' && s.buff.bloodlet > 0) dmg *= 2 + 0.5 * sk(s, 'bloodlet');
  if (crit) { s.stats.crits++; if (cr.kb) s.stats.killingBlows++; }
  ev.push({ t: 'swing', who: h, dmg, crit, kb: cr.kb });
  damageEnemy(s, dmg, ev);
  if (h === 'sable' && s.enemy && rng(s) < 0.06 * sk(s, 'fangs')) {
    ev.push({ t: 'swing', who: h, dmg, crit, twin: true });
    damageEnemy(s, dmg, ev);
  }
}

// One fixed logic step. dt is seconds, normally 1/20.
export function tick(s, dt, ev) {
  s.stats.playTime += dt;
  for (const k in s.cd) if (s.cd[k] > 0) s.cd[k] = Math.max(0, s.cd[k] - dt);
  for (const k in s.buff) if (s.buff[k] > 0) s.buff[k] = Math.max(0, s.buff[k] - dt);
  const act = HERO_IDS.filter(h => heroActive(s, h));
  s.mana = Math.min(maxMana(s), s.mana + maxMana(s) * T.manaRegenPct * (1 + perk(s, 'font')) * dt);

  if (s.recover > 0) {
    s.recover -= dt;
    for (const h of act) s.heroes[h].hp = Math.min(maxHp(s, h), s.heroes[h].hp + maxHp(s, h) * dt / T.recoverTime);
    if (s.recover <= 0) { s.recover = 0; for (const h of act) s.heroes[h].hp = maxHp(s, h); }
    return;
  }
  // regen and revives
  for (const h of act) {
    const st = s.heroes[h], m = maxHp(s, h);
    if (st.down > 0) {
      st.down -= dt;
      if (st.down <= 0) { st.down = 0; st.hp = m * 0.3; ev.push({ t: 'revive', who: h }); }
      continue;
    }
    if (st.hp < m) { const r = Math.min(m - st.hp, regenPerSec(s, h) * dt); st.hp += r; if (s.orrin) s.stats.healed += r * 0.3; }
    if (st.hp > m) st.hp = m;
  }
  const hpFrac = partyHp(s) / partyMaxHp(s);

  // walk back to the boss (or the next stage) once the party is strong enough
  if (!s.autoAdvance && s.autoChallenge && s.kills >= T.killsPerStage && s.stage + 1 <= s.maxStage && (isBoss(s.stage + 1) || !s.lastFallBoss)) {
    if (hpFrac >= 0.95 && readiness(s, s.stage + 1).verdict === 'likely') challengeBoss(s);
  }

  if (!s.enemy) {
    // catch breath between fights instead of being worn down by a long string of enemies
    if (hpFrac < 0.5 || downed(s)) s.resting = true;
    if (s.resting) {
      if (autoOn(s, 'salts') && autoWants(s, 'salts', hpFrac)) castSkill(s, 'salts', ev);
      if (hpFrac >= 0.8 && !downed(s)) s.resting = false; else return;
    }
    s.spawnIn -= dt;
    if (s.spawnIn <= 0) spawnEnemy(s, ev);
    return;
  }

  // the boss clock: when it runs out the party falls back, like a fall, keeping everything
  const boss = s.enemy.boss;
  if (boss) {
    s.bossClock = (s.bossClock ?? T.bossTimeLimit) - dt;
    if (s.bossClock <= 0) { s.stats.timeouts++; ev.push({ t: 'timeout' }); partyFalls(s, ev, true); return; }
  }

  // auto-cast skills: each one fires only when its activation requirement (picked per skill) holds
  const auto = id => { if (s.enemy && autoOn(s, id) && autoWants(s, id, hpFrac) && skillReady(s, id)) castSkill(s, id, ev); };
  // defence first, then attacks; attacks keep a mana reserve for healing when healing is on auto
  for (const id of AUTO_ORDER) auto(id);
  if (!s.enemy) return;

  // party swings
  for (const h of act) {
    if (s.heroes[h].down > 0) continue;
    const spd = h === 'sable' && s.buff.flurry > 0 ? T.swing[h] / 2 : T.swing[h];
    s.swing[h] -= dt;
    while (s.swing[h] <= 0 && s.enemy) { s.swing[h] += spd; heroSwing(s, h, ev); }
  }
  if (!s.enemy) return;

  // every enemy blow lands on each standing hero
  s.swing.enemy -= dt;
  swings: while (s.swing.enemy <= 0 && s.enemy) {
    s.swing.enemy += boss ? T.bossSwing : T.enemySwing;
    const up = act.filter(h => s.heroes[h].down <= 0);
    if (!up.length) break;
    for (const h of up) {
      if (s.buff.veil > 0 || (h === 'sable' && rng(s) < 0.04 * sk(s, 'ghost'))) { ev.push({ t: 'enemyHit', who: h, dmg: 0, blocked: true }); continue; }
      if (rng(s) < blockChance(s, h)) { s.stats.blocks++; ev.push({ t: 'enemyHit', who: h, dmg: 0, blocked: true, shield: true }); continue; }
      const dmg = (boss ? bossHit(s.stage) : enemyHit(s.stage)) * (1 - resist(s, h)) * incomingMult(s);
      s.heroes[h].hp -= dmg;
      ev.push({ t: 'enemyHit', who: h, dmg, blocked: false });
      if (s.heroes[h].hp <= 0) {
        if (boss && sk(s, 'miracle') && !s.miracleUsed) {
          s.miracleUsed = true; s.heroes[h].hp = maxHp(s, h) * (0.1 + 0.1 * sk(s, 'miracle'));
          ev.push({ t: 'miracle', who: h }); continue;
        }
        s.heroes[h].hp = 0; s.heroes[h].down = Math.max(2, T.reviveTime - 1.5 * sk(s, 'bonesetter'));
        ev.push({ t: 'down', who: h });
        if (act.every(x => s.heroes[x].down > 0)) { partyFalls(s, ev); break swings; }
      }
    }
  }
}

// Deeds are checked about once a second.
const saintProgress = s => Math.min(s.stats.kills / SAINT.kills, s.stats.bossKills / SAINT.bossKills, s.vows / SAINT.vows, (s.maxStageEver || 1) / SAINT.stage);
const deedVal = s => ({ bladeLvl: s.up.sable.dmg, vows: s.vows, level: s.level, stageEver: s.maxStageEver || 1, activeHours: (s.stats.activeTime || 0) / 3600, saint: saintProgress(s) });
export function checkDeeds(s, ev) {
  const val = deedVal(s);
  for (const d of DEEDS) {
    if (s.deeds[d.id]) continue;
    const v = val[d.stat] ?? s.stats[d.stat] ?? 0;
    if (v >= d.goal) { scaleHp(s, () => { s.deeds[d.id] = true; }); ev.push({ t: 'deed', id: d.id }); }
  }
}
export function deedProgress(s, d) { return Math.min(1, (deedVal(s)[d.stat] ?? s.stats[d.stat] ?? 0) / d.goal); }

// ---------- vow (prestige) ----------
export const vowUnlocked = s => !!s.bossesBeaten[T.vowUnlockBoss];
export function embersFor(s) {
  const m = s.maxStage;
  return m <= 12 ? 0 : Math.floor(Math.pow(m - 12, T.emberPow) * T.emberScale * Math.pow(T.emberExp, Math.max(0, m - T.lateFrom)) * (1 + 0.1 * sk(s, 'scholar')));
}
export function sigilsFor(s) { return embersFor(s) > 0 ? Math.max(1, Math.floor(s.maxStage / T.sigilEvery)) : 0; }
export function takeVow(s) {
  if (!vowUnlocked(s)) return null;
  const gain = embersFor(s), sig = sigilsFor(s);
  if (gain <= 0) return null;
  s.embers += gain; s.sigils += sig; s.vows++;
  s.stage = 1; s.maxStage = 1; s.kills = 0; s.gold = 0; s.stats.runTime = 0;
  s.up = freshUps();
  s.enemy = null; s.spawnIn = 0.8; s.autoAdvance = true; s.lastFallBoss = false; s.resting = false;
  for (const h of HERO_IDS) { s.heroes[h].hp = maxHp(s, h); s.heroes[h].down = 0; }
  s.recover = 0;
  for (const k in s.cd) s.cd[k] = 0;
  for (const k in s.buff) s.buff[k] = 0;
  return { embers: gain, sigils: sig };
}

// ---------- offline catch-up ----------
// Runs the real tick for the first hours (same rules as live play), then extends the
// last hour's earning rate. No cap that punishes you for being away.
export function catchUp(s, seconds) {
  seconds = Math.min(seconds, T.offlineMaxSeconds);
  const res = { seconds, gold: 0, xp: 0, kills: 0, levels: 0, stageFrom: s.stage, stageTo: s.stage, falls: 0 };
  if (seconds < 5) return res;
  const g0 = s.gold, k0 = s.stats.kills, l0 = s.level, f0 = s.stats.falls;
  const exact = Math.min(seconds, T.offlineExactSeconds);
  const dt = 0.25, ev = [];
  const hourStart = Math.max(0, exact - 3600);
  let t = 0, gMark = null, kMark = null, xpMark = null, xpTotal = 0, nextDeed = 0;
  while (t < exact) {
    if (gMark === null && t >= hourStart) { gMark = s.stats.goldEarned; kMark = s.stats.kills; xpMark = xpTotal; }
    tick(s, dt, ev);
    for (const e of ev) if (e.t === 'kill') xpTotal += e.xp;
    ev.length = 0;
    if (t >= nextDeed) { checkDeeds(s, ev); ev.length = 0; nextDeed += 30; }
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
  s.stats.awayReturns++; s.stats.awayTime += seconds; s.stats.runTime += seconds;
  res.gold = s.gold - g0; res.kills = s.stats.kills - k0; res.levels = s.level - l0; res.xp = xpTotal;
  res.stageTo = s.stage; res.falls = s.stats.falls - f0;
  return res;
}

// live play time, counted only while the game is open (offline time is added in catchUp)
export function countPlayTime(s, dt) { s.stats.activeTime += dt; s.stats.runTime += dt; }

// ---------- the "what next" goal ----------
export function nextGoal(s) {
  if (s.recover > 0) return { text: 'The party is back on its feet in a moment…', kind: 'info' };
  if (s.resting && !s.enemy) return { text: 'Catching breath before the next fight…', kind: 'info' };
  if (SKILLS.some(d => canLearn(s, d.id))) return { text: `You have ${s.skillPoints} skill point${s.skillPoints > 1 ? 's' : ''} to spend (Skills tab).`, kind: 'act', tab: 'skills' };
  if (SIGIL_USES.some(u => canSpendSigil(s, u.id))) return { text: 'You have Sigils to spend (Party tab).', kind: 'act', tab: 'party' };
  const nb = Math.ceil((s.stage + (isBoss(s.stage) ? 0 : 1)) / T.bossEvery) * T.bossEvery;
  const target = isBoss(s.stage) && s.enemy && s.enemy.boss ? s.stage : nb;
  const name = bossOf(target).name;
  if (!s.autoAdvance && isBoss(s.stage) && s.bossesBeaten[s.stage]) return { text: `Farming ${bossOf(s.stage).name} at stage ${s.stage}. Tap Farming to push on.`, kind: 'info', boss: true };
  if (!s.autoAdvance && !isBoss(s.stage + 1) && s.stage + 1 <= s.maxStage && !s.lastFallBoss) {
    const rn = readiness(s, s.stage + 1);
    return { text: `Farming stage ${s.stage}. Stage ${s.stage + 1} looks ${verdictText(rn.verdict)}.`, kind: rn.verdict };
  }
  const r = readiness(s, target);
  if (!s.autoAdvance && isBoss(s.stage + 1)) {
    const need = r.verdict === 'likely' ? '' : ` About ${fmtRatio(Math.sqrt(1.5 / Math.max(r.ratio, 0.01)))}× stronger needed.`;
    return { text: `Farming. ${name} waits at stage ${s.stage + 1}: ${verdictText(r.verdict)}.${need}`, kind: r.verdict, boss: true };
  }
  if (target - s.stage > 2) return { text: `Next: ${name} at stage ${target}.` + (!vowUnlocked(s) && target === T.vowUnlockBoss ? ' Beat it to unlock the Vow of Ash.' : ''), kind: 'info', boss: true };
  if (s.enemy && s.enemy.boss) return { text: `Fighting ${name}. The fight looks ${verdictText(r.verdict)}.` + (tapAllowed(s) ? ' Tap to help!' : ''), kind: r.verdict, boss: true };
  if (!vowUnlocked(s) && target === T.vowUnlockBoss) return { text: `Defeat ${name} (stage ${target}) to unlock the Vow of Ash.`, kind: r.verdict, boss: true };
  return { text: `Next: ${name} at stage ${target}. Fight looks ${verdictText(r.verdict)}.`, kind: r.verdict, boss: true };
}
const fmtRatio = x => x < 10 ? x.toFixed(1) : Math.round(x).toString();
export function verdictText(v) { return v === 'likely' ? 'winnable' : v === 'close' ? 'close' : 'too hard for now'; }
