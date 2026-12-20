// All tunables, names and story text live here. Logic and rendering read from this file.
// Balance numbers were tuned with tools/sim.mjs (headless run of the real game logic).

import { CHAPTERS, BANDS, BOSSES, ENDLESS_PLACE, CHAPTER_STORY } from './world.js';
export { CHAPTERS, BANDS, BOSSES, ENDLESS_PLACE };

export const VERSION = 5;
export const TITLE = 'Ashveil';

export const TUNE = {
  logicHz: 20,
  killsPerStage: 10,
  respawnDelay: 0.35,          // seconds between a kill and the next enemy stepping in
  bossEvery: 5,
  chapterEnd: 200,             // the story ends here; the Endless Night goes on after
  orrinJoins: 10,              // boss stage after which Brother Orrin joins
  wrenJoins: 30,               // boss stage after which Wren joins
  critChanceCap: 0.60,
  critMultCap: 3.0,            // crits hit for at most 300%
  // enemies
  enemyHpBase: 14,
  enemyHpGrowth: 1.55,
  lateFrom: 25,                // after Lowgate the curves below take over
  lastFrom: 100,               // and from Highspire on, gentler again
  enemyHpGrowthLate: 1.191,
  enemyHitGrowthLate: 1.255,
  enemyHpGrowthLast: 1.167,
  enemyHitGrowthLast: 1.215,
  goldGrowthLate: 1.30,
  xpGrowthLate: 1.2,
  bossHpMult: 75,
  bossTimeLimit: 60,           // seconds to beat a boss; running out counts as a fall
  enemyHitBase: 1.25,          // every blow lands on each standing hero (1.13), so one blow is lighter than before
  enemyHitGrowth: 1.3,
  bossHitMult: 9,
  enemySwing: 1.6,
  bossSwing: 1.5,
  goldBase: 1.4,
  goldGrowth: 1.36,
  bossGoldMult: 8,
  bossFarmGold: 18,           // gold from a boss you have already beaten (farming); 55 made stage 200 a 3-day game (1.17)
  xpBase: 2,
  xpGrowth: 1.22,
  bossXpMult: 10,
  bossFarmXp: 18,
  // party
  swing: { sable: 0.8, orrin: 1.25, wren: 1.0 },
  regenCostGrowth: 1.13,
  regenGrowth: 1.1,            // each Regen level multiplies a hero's fixed healing per second
  baseCrit: 0.05,
  baseCritMult: 1.3,           // crits start at 130%
  tapShare: 0.5,               // a tap hits for this share of one Sable strike
  holdTapRate: 7,
  tapUntilStage: 10,           // tapping only works on stages 1 to 10; after that the heroes fight alone
  recoverTime: 3,              // seconds after the whole party falls
  reviveTime: 12,              // a downed hero gets back up after this long
  milestoneMult: 2.2,
  // mana: one pool for the party, grows with level. Skill costs are a share of the pool,
  // so mana is never short early and never piles up late.
  manaBase: 60,
  manaPerLevel: 4,
  manaRegenPct: 0.02,          // of max mana per second
  autoCostMult: 150,           // auto-cast price = this × gold from one foe at the skill's unlock stage
  // levels: each level makes both heroes stronger
  xpNeedBase: 12,
  xpNeedGrowth: 1.25,
  levelBonus: 1.03,
  // vow (prestige)
  vowUnlockBoss: 200,          // the Vow opens only after the story is finished
  emberPow: 1.2,
  emberScale: 0.35,
  emberExp: 1.012,             // past Lowgate each stage reached is worth a little more in Embers, so deep runs pay off
  emberDmg: 0.10,
  emberGold: 0.05,
  sigilEvery: 8,               // a Vow pays one Sigil per 8 stages reached
  // offline
  offlineExactSeconds: 3 * 3600,
  offlineMaxSeconds: 14 * 24 * 3600,
};

export const HEROES = {
  // regen = fixed health healed per second at Regen level 0 (not a share of health)
  sable: { name: 'Sable', dmg: 5, hp: 100, costMult: 1, regen: 3 },
  orrin: { name: 'Brother Orrin', dmg: 4, hp: 130, costMult: 2, regen: 4 },
  wren: { name: 'Wren', dmg: 3, hp: 90, costMult: 4, regen: 2.5 },
};

// The same five Arms upgrades for each hero. Cost = baseCost * costMult * growth^level.
export const UPGRADES = [
  { id: 'dmg', name: 'Damage', desc: 'Harder hits. Every 25 levels the bonus jumps.', baseCost: 6, growth: 1.075, start: 1 },
  { id: 'hp', name: 'Health', desc: 'More health for this hero.', baseCost: 12, growth: 1.11 },
  { id: 'rgn', name: 'Regen', desc: 'Heals this hero a fixed amount every second, in and out of fights.', baseCost: 10, growth: TUNE.regenCostGrowth },
  { id: 'cc', name: 'Crit Chance', desc: '+1% chance to crit, up to 60%.', baseCost: 6.5e7, growth: 1.446, max: 55, fromStage: 50 },
  // Hidden until Crit Chance is maxed: a crit can become a Killing Blow that hits twice as hard.
  { id: 'kb', name: 'Killing Blow', desc: 'A crit has a chance to become a Killing Blow: twice the crit damage.', baseCost: 1e17, growth: 2.01, max: 25, needs: 'cc', fromStage: 120 },
  { id: 'cd', name: 'Crit Damage', desc: '+5% crit damage, from 130% up to 300%.', baseCost: 6.5e7, growth: 1.83, max: 34, fromStage: 50 },
  // Hidden until Crit Damage is maxed: each crit Sunders the enemy so every hero hits it harder (10 stacks, reset per enemy).
  { id: 'sun', name: 'Sunder', desc: 'Each crit cracks the enemy\'s guard: it takes more damage from the whole party, stacking 10 times.', baseCost: 1e17, growth: 2.01, max: 25, needs: 'cd', fromStage: 120 },
  { id: 'res', name: 'Resilience', desc: 'Shrugs off part of every blow, up to 50%.', baseCost: 6.5e7, growth: 1.985, max: 30, fromStage: 50 },
  // Hidden until Resilience is maxed: a chance to stop a blow completely.
  { id: 'blk', name: 'Block', desc: 'Chance to block a blow completely, up to 30%.', baseCost: 1e17, growth: 1.79, max: 30, needs: 'res', fromStage: 120 },
];
// 1.12 pricing: level 1 costs about one Damage level at the opening stage; the last level costs about
// one Damage level at the target stage (Crit Chance/Crit Damage/Resilience: 50 -> 120; Killing Blow/
// Sunder/Block: 120 -> ~190, starting above their parent's last level). growth = (D(target)/D(open))^(1/(max-1)).
// fromStage: the upgrade opens once you have reached that stage (ever). Before that only Damage, Health and Regen.
export const MILESTONE_EVERY = 25;

// Ten skills per hero, unlocked evenly over the 200 stages (every 20 stages each hero learns a new one).
// Ten skills per hero, unlocked by reaching stages. Learn ranks with skill points from levels.
// unlock = stage you must have reached (ever). Actives have a cooldown and can auto-cast.
export const SKILLS = [
  // Sable
  { id: 'shadowstep', who: 'sable', name: 'Shadowstep', unlock: 1, active: true, cd: 18, mana: 20, max: 5,
    desc: r => `Strike from behind for ${8 + 4 * r}s worth of damage.` },
  { id: 'fangs', who: 'sable', name: 'Twin Fangs', unlock: 20, max: 5,
    desc: r => `${6 * r}% chance that a strike hits twice.` },
  { id: 'veil', who: 'sable', name: 'Smoke Veil', unlock: 40, active: true, cd: 40, mana: 35, max: 5,
    desc: r => `The party takes no damage for ${2 + r}s.` },
  { id: 'bleed', who: 'sable', name: 'Open Veins', unlock: 60, max: 5,
    desc: r => `Sable's damage +${12 * r}%.` },
  { id: 'mark', who: 'sable', name: 'Marked for Death', unlock: 80, active: true, cd: 35, mana: 25, max: 5,
    desc: r => `The enemy takes +${30 + 10 * r}% damage for 8s.` },
  { id: 'ghost', who: 'sable', name: 'Ghost Step', unlock: 100, max: 5,
    desc: r => `Sable dodges ${4 * r}% of blows.` },
  { id: 'flurry', who: 'sable', name: 'Flurry', unlock: 120, active: true, cd: 45, mana: 30, max: 5,
    desc: r => `Sable strikes twice as fast for ${4 + r}s.` },
  { id: 'assassin', who: 'sable', name: 'Kingslayer\'s Edge', unlock: 140, max: 5,
    desc: r => `+${15 * r}% damage against bosses.` },
  { id: 'pickpocket', who: 'sable', name: 'Light Fingers', unlock: 160, max: 5,
    desc: r => `+${10 * r}% gold from kills.` },
  { id: 'blossom', who: 'sable', name: 'Death Blossom', unlock: 180, active: true, cd: 90, mana: 60, max: 5,
    desc: r => `A storm of knives: ${20 + 10 * r}s worth of damage, always a crit.` },
  // Orrin
  { id: 'mend', who: 'orrin', name: 'Stitch & Pray', unlock: 11, active: true, cd: 25, mana: 30, max: 5,
    desc: r => `Heals the party for ${20 + 8 * r}% of their health.` },
  { id: 'tonic', who: 'orrin', name: 'Grim Tonic', unlock: 20, max: 5,
    desc: r => `Party damage +${10 * r}%.` },
  { id: 'bonesetter', who: 'orrin', name: 'Bonesetter', unlock: 40, max: 5,
    desc: r => `Fallen heroes get up ${r * 1.5}s sooner. Healing +${10 * r}%.` },
  { id: 'salts', who: 'orrin', name: 'Smelling Salts', unlock: 60, active: true, cd: 50, mana: 40, max: 5,
    desc: r => `Wakes a fallen hero at once with ${20 + 10 * r}% health.` },
  { id: 'faith', who: 'orrin', name: 'Iron Faith', unlock: 80, max: 5,
    desc: r => `The party takes ${5 * r}% less damage.` },
  { id: 'bloodlet', who: 'orrin', name: 'Bloodletting', unlock: 100, active: true, cd: 40, mana: 30, max: 5,
    desc: r => `Orrin hits ${2 + 0.5 * r}× as hard for 8s.` },
  { id: 'sermon', who: 'orrin', name: 'Graveside Sermon', unlock: 120, max: 5,
    desc: r => `+${15 * r}% experience.` },
  { id: 'plague', who: 'orrin', name: 'Plague Doctor', unlock: 140, max: 5,
    desc: r => `Orrin's hits sicken the enemy: it deals ${4 * r}% less damage.` },
  { id: 'sanctuary', who: 'orrin', name: 'Sanctuary', unlock: 160, active: true, cd: 60, mana: 45, max: 5,
    desc: r => `The party takes half damage for ${4 + r}s.` },
  { id: 'miracle', who: 'orrin', name: 'Small Miracle', unlock: 180, max: 5,
    desc: r => `Once per boss fight, a fallen hero rises with ${10 + 10 * r}% health.` },
  // Wren: the party's scavenger. Her skills bring in gold and experience.
  { id: 'dice', who: 'wren', name: 'Loaded Dice', unlock: 31, max: 5,
    desc: r => `+${12 * r}% gold from every kill.` },
  { id: 'keen', who: 'wren', name: 'Keen Eye', unlock: 40, max: 5,
    desc: r => `+${12 * r}% experience from every kill.` },
  { id: 'volley', who: 'wren', name: 'Crossbow Volley', unlock: 60, active: true, cd: 20, mana: 20, max: 5,
    desc: r => `A volley of bolts for ${10 + 4 * r}s worth of Wren's damage.` },
  { id: 'robber', who: 'wren', name: 'Grave Robber', unlock: 80, max: 5,
    desc: r => `Bosses drop +${30 * r}% gold.` },
  { id: 'fence', who: 'wren', name: 'Fence the Goods', unlock: 100, active: true, cd: 60, mana: 30, max: 5,
    desc: r => `Kills give double gold for ${12 + 3 * r}s.` },
  { id: 'lore', who: 'wren', name: 'Study the Dead', unlock: 120, max: 5,
    desc: r => `Bosses give +${30 * r}% experience.` },
  { id: 'count', who: 'wren', name: 'Quick Count', unlock: 140, active: true, cd: 45, mana: 25, max: 5,
    desc: r => `Find gold worth ${10 + 5 * r} kills on this stage.` },
  { id: 'tithe', who: 'wren', name: 'Tithe Breaker', unlock: 160, max: 5,
    desc: r => `Party damage +${6 * r}% and gold +${6 * r}%.` },
  { id: 'scholar', who: 'wren', name: 'Scholar\'s Purse', unlock: 180, max: 5,
    desc: r => `Taking the Vow gives +${10 * r}% Embers.` },
  { id: 'windfall', who: 'wren', name: 'Windfall', unlock: 200, active: true, cd: 120, mana: 50, max: 5,
    desc: r => `The next ${5 + r} kills give triple gold and experience.` },
];

// Sigils come only from taking the Vow. They buy gifts with up to 25 ranks; each rank costs one more Sigil.
export const SIGIL_USES = [
  { id: 'whet', name: 'Black Whetstone', per: 0.25, desc: r => `+${25 * r}% damage for the party.` },
  { id: 'lung', name: 'Iron Lung', per: 0.25, desc: r => `+${25 * r}% health for the party.` },
  { id: 'coin', name: 'Coin-Clipper\'s Ring', per: 0.25, desc: r => `+${25 * r}% gold from every kill.` },
  { id: 'dust', name: 'Grave Dust', per: 0.3, desc: r => `+${30 * r}% experience.` },
  { id: 'font', name: 'Ember Font', per: 0.25, desc: r => `Mana flows back ${25 * r}% faster.` },
];
export const SIGIL_MAX_RANK = 25;

// Skins: colour sets for the heroes, unlocked by taking the Vow. Purely for looks.
// Each maps sprite palette letters to new colours.
export const SKINS = [
  { id: 'sable', who: 'sable', name: 'Quiet Hand', vows: 0, map: {} },
  { id: 'ashen', who: 'sable', name: 'Ashen Oath', vows: 1, map: { c: '#4a4650', C: '#7a7482', R: '#e8e0cc', r: '#9a9286' , T: '#efe6cf', G: '#e8e0cc', X: '#f4f0e8', W: '#f4f0e8', _f: ['feathers'] } },
  { id: 'crimson', who: 'sable', name: 'Red Widow', vows: 2, map: { c: '#4a1216', C: '#7c1a1d', R: '#ecc96a', r: '#b88a2e' , T: '#ecc96a', G: '#ff4a3a', X: '#2a0a0c', W: '#ff6a5a', Y: '#ffd0c0', _f: ['veil'] } },
  { id: 'gloom', who: 'sable', name: 'Gloomwater', vows: 3, map: { c: '#173430', C: '#2f5552', R: '#bfe8d8', r: '#7fa39a', M: '#bfe8d8' , T: '#7fa39a', G: '#bfe8d8', X: '#8fd0c8', W: '#bfe8d8', _f: ['drips'] } },
  { id: 'gilded', who: 'sable', name: 'Gilded Knife', vows: 5, map: { c: '#2a2010', C: '#6e5420', R: '#ecc96a', r: '#b88a2e', M: '#fff0b0', m: '#ecc96a' , T: '#fff0b0', G: '#ff4a3a', X: '#ecc96a', W: '#ffe08a', Y: '#fffbe0', _f: ['goldmask'] } },
  { id: 'orrin', who: 'orrin', name: 'Defrocked', vows: 0, map: {} },
  { id: 'plague', who: 'orrin', name: 'Plague Robes', vows: 1, map: { u: '#1f2a1e', U: '#3a4a36', o: '#8fd0a8', b: '#6d8a3f', w: '#9ab070' , T: '#6d8a3f', G: '#c8e070', X: '#2a2620', Z: '#14120e', W: '#c8e070', _f: ['beak', 'lantern'] } },
  { id: 'bishop', who: 'orrin', name: 'Stolen Vestments', vows: 2, map: { u: '#a89f88', U: '#e8e0cc', o: '#b8322a', b: '#ecc96a' , T: '#ecc96a', G: '#ecc96a', X: '#b8322a', W: '#fff0b0', _f: ['mitre', 'robeband'] } },
  { id: 'gravedig', who: 'orrin', name: 'Gravedigger', vows: 4, map: { u: '#262230', U: '#3c3747', o: '#8d93a0', b: '#6c6575', w: '#8d93a0' , T: '#6c6575', G: '#ecc96a', W: '#cfc4ab', _f: ['shovel', 'lantern'] } },
  { id: 'wren', who: 'wren', name: 'Scavenger', vows: 0, map: {} },
  { id: 'fenrat', who: 'wren', name: 'Fen Rat', vows: 1, map: { v: '#1d3634', V: '#2f5552', o: '#8fd0a8' , T: '#8fd0a8', G: '#8fd0a8', X: '#5a4e48', Z: '#1d2a1d', _f: ['patches', 'tail', 'ears'] } },
  { id: 'coinqueen', who: 'wren', name: 'Coin Queen', vows: 3, map: { v: '#5a1c22', V: '#7c2a30', o: '#ecc96a', M: '#ecc96a' , T: '#ecc96a', G: '#ff4a3a', X: '#ecc96a', W: '#ffe08a', _f: ['coins', 'crown'] } },
  // Hollow Saint: only from the deed of the same name. Bone-white and black, burning from inside, trailing embers.
  { id: 'saint_sable', who: 'sable', name: 'Hollow Saint', deed: 'hollowsaint', aura: '#ff7a2a', map: { c: '#0e0c10', C: '#24202a', R: '#ffd27a', r: '#ff7a2a', M: '#fff6dc', m: '#ffd27a', n: '#e8e0cc', N: '#b8ae9a', E: '#ff5a1a' , T: '#ff7a2a', G: '#ffd27a', W: '#ffb060', Y: '#ffd27a', _f: ['halo'] } },
  { id: 'saint_orrin', who: 'orrin', name: 'Hollow Saint', deed: 'hollowsaint', aura: '#ff7a2a', map: { u: '#0e0c10', U: '#24202a', o: '#ff7a2a', b: '#ffd27a', w: '#e8e0cc' , T: '#ff7a2a', G: '#ffd27a', W: '#ffb060', Y: '#ffd27a', _f: ['halo'] } },
  { id: 'saint_wren', who: 'wren', name: 'Hollow Saint', deed: 'hollowsaint', aura: '#ff7a2a', map: { v: '#0e0c10', V: '#24202a', o: '#ff7a2a', M: '#ffd27a' , T: '#ff7a2a', G: '#ffd27a', W: '#ffb060', Y: '#ffd27a', _f: ['halo'] } },
];

export const DEEDS = [
  { id: 'kills100', name: 'A Hundred Graves', stat: 'kills', goal: 100, reward: { gold: 0.05 }, text: '+5% gold' },
  { id: 'kills1000', name: 'A Thousand Graves', stat: 'kills', goal: 1000, reward: { dmg: 0.10 }, text: '+10% damage' },
  { id: 'kills10000', name: 'Ten Thousand Graves', stat: 'kills', goal: 10000, reward: { gold: 0.10 }, text: '+10% gold' },
  { id: 'boss25', name: 'Bane of Bishops', stat: 'bossKills', goal: 25, reward: { dmg: 0.10 }, text: '+10% damage' },
  { id: 'boss1', name: 'Uncrowned', stat: 'bossKills', goal: 1, reward: { dmg: 0.05 }, text: '+5% damage' },
  { id: 'boss5', name: 'Kingslayer', stat: 'bossKills', goal: 5, reward: { hp: 0.10 }, text: '+10% health' },
  { id: 'fall1', name: 'Death Is a Teacher', stat: 'falls', goal: 1, reward: { hp: 0.10 }, text: '+10% health' },
  { id: 'blade50', name: 'Well Honed', stat: 'bladeLvl', goal: 100, reward: { dmg: 0.05 }, text: '+5% damage' },
  { id: 'heal10k', name: 'Mender\'s Debt', stat: 'healed', goal: 10000, reward: { hp: 0.10 }, text: '+10% health' },
  { id: 'away', name: 'Patient Blade', stat: 'awayReturns', goal: 1, reward: { gold: 0.05 }, text: '+5% gold' },
  { id: 'vow1', name: 'Ash on the Tongue', stat: 'vows', goal: 1, reward: { dmg: 0.10 }, text: '+10% damage' },
  { id: 'chapter', name: 'Lowgate Burns', stat: 'chapters', goal: 1, reward: { dmg: 0.10, gold: 0.10 }, text: '+10% damage and gold' },
  { id: 'chapter2', name: 'The Fleet Burns', stat: 'chapters', goal: 2, reward: { dmg: 0.15, gold: 0.15 }, text: '+15% damage and gold' },
  { id: 'chapter3', name: 'The Road Wakes', stat: 'chapters', goal: 3, reward: { dmg: 0.20, hp: 0.20 }, text: '+20% damage and health' },
  { id: 'chapter4', name: 'Highspire Falls', stat: 'chapters', goal: 4, reward: { dmg: 0.25, gold: 0.25 }, text: '+25% damage and gold' },
  { id: 'chapter5', name: 'The Gate Opens', stat: 'chapters', goal: 5, reward: { dmg: 0.30, hp: 0.30 }, text: '+30% damage and health' },
  { id: 'chapter6', name: 'The Rain Falls Clean', stat: 'chapters', goal: 6, reward: { dmg: 0.50, gold: 0.50 }, text: '+50% damage and gold' },
  { id: 'kills100k', name: 'A Hundred Thousand Graves', stat: 'kills', goal: 100000, reward: { gold: 0.20 }, text: '+20% gold' },
  { id: 'boss100', name: 'Breaker of the Synod', stat: 'bossKills', goal: 100, reward: { dmg: 0.20 }, text: '+20% damage' },
  { id: 'vow10', name: 'Ten Oaths', stat: 'vows', goal: 10, reward: { dmg: 0.20, gold: 0.20 }, text: '+20% damage and gold' },
  // 1.14: the long haul. Some of these are meant to be absurd.
  { id: 'farm1000', name: 'Groundskeeper', stat: 'farmKills', goal: 1000, reward: { gold: 0.15 }, text: '+15% gold', goalText: 'Farm beaten bosses 1,000 times' },
  { id: 'timeout50', name: 'Out of Time', stat: 'timeouts', goal: 50, reward: { gold: 0.10 }, text: '+10% gold', goalText: 'Let the boss clock run out 50 times' },
  { id: 'fall500', name: 'Professional Corpse', stat: 'falls', goal: 500, reward: { hp: 0.15 }, text: '+15% health', goalText: 'Fall in battle 500 times' },
  { id: 'tap10k', name: 'Sore Thumb', stat: 'taps', goal: 10000, reward: { dmg: 0.05 }, text: '+5% damage', goalText: 'Tap 10,000 times (stages 1 to 10 only)' },
  { id: 'crit1m', name: 'A Million Small Cuts', stat: 'crits', goal: 1e6, reward: { dmg: 0.15 }, text: '+15% damage', goalText: 'Land 1,000,000 crits' },
  { id: 'kb100k', name: 'Overkill', stat: 'killingBlows', goal: 1e5, reward: { dmg: 0.20 }, text: '+20% damage', goalText: 'Land 100,000 Killing Blows' },
  { id: 'block100k', name: 'Wall of Bone', stat: 'blocks', goal: 1e5, reward: { hp: 0.20 }, text: '+20% health', goalText: 'Block 100,000 blows' },
  { id: 'boss10k', name: 'Crown Collector', stat: 'bossKills', goal: 10000, reward: { dmg: 0.30 }, text: '+30% damage' },
  { id: 'kills1m', name: 'A Million Graves', stat: 'kills', goal: 1e6, reward: { gold: 0.30 }, text: '+30% gold' },
  { id: 'lvl500', name: 'Older Than Sin', stat: 'level', goal: 500, reward: { hp: 0.25 }, text: '+25% health', goalText: 'Reach hero level 500' },
  { id: 'blade1000', name: 'Whetstone Widow', stat: 'bladeLvl', goal: 1000, reward: { dmg: 0.25 }, text: '+25% damage' },
  { id: 'open100h', name: 'Hollow-Eyed', stat: 'activeHours', goal: 100, reward: { gold: 0.10 }, text: '+10% gold', goalText: 'Keep the game open for 100 hours in total' },
  { id: 'endless300', name: 'Night Without End', stat: 'stageEver', goal: 300, reward: { dmg: 0.50, hp: 0.50 }, text: '+50% damage and health', goalText: 'Reach stage 300 of the Endless Night' },
  { id: 'kills10m', name: 'The Ten Million', stat: 'kills', goal: 1e7, reward: { dmg: 0.50, gold: 0.50 }, text: '+50% damage and gold' },
  // The most absurd deed of all: everything at once. It unlocks the Hollow Saint skins.
  { id: 'hollowsaint', name: 'The Hollow Saint', stat: 'saint', goal: 1, reward: { dmg: 1.0, hp: 1.0, gold: 1.0 }, ultimate: true,
    text: '+100% damage, health and gold, and the Hollow Saint skins',
    goalText: 'All at once: 10,000,000 foes, 25,000 bosses, 25 Vows and stage 400 of the Endless Night' },
];
// The Hollow Saint's four parts. Progress is the weakest of them.
export const SAINT = { kills: 1e7, bossKills: 25000, vows: 25, stage: 400 };


// Story beats. key = when it shows. Lines are [speaker, text].
export const STORY = {
  ...CHAPTER_STORY,
  intro: { title: 'Lowgate, the year of grey rain', lines: [
    ['', 'The Pale Synod lit its ash-lanterns over Vhal Dross, and the city stopped dreaming. Those who breathe the smoke too long become husks. Those who object become examples.'],
    ['', 'The Quiet Hand was a brotherhood of knives that kept the Synod honest. Last night the Synod burned it to the ground.'],
    ['Sable', 'Eleven brothers and sisters. One survivor. Bad odds for the Synod.'],
    ['', 'Tap or hold on an enemy to help strike, on the first ten stages. Sable fights on her own when you look away.'],
  ]},
  rework: { title: 'A harder Lowgate', lines: [
    ['', 'Ashveil was rebuilt after the first test: tougher bosses, five Arms upgrades and ten skills per hero, and Sigils that come from the Vow. Your old run could not carry over, so the oath begins again. Your deeds and their bonuses were kept.'],
  ]},
  rebalance112: { title: 'Arms repriced', lines: [
    ['', 'Crit Chance, Crit Damage and Resilience were far too cheap. They now cost about what Damage costs when they open at stage 50, and are meant to be finished around stage 120. Killing Blow, Sunder and Block open at stage 120 and cost more again. Your levels in these six were set back to zero and the gold you paid for them was returned.'],
  ]},
  rebalance117: { title: 'A longer road', lines: [
    ['', 'Stage 200 was reachable in about three days. Farming a beaten boss now pays 18 times a first kill instead of 55, and the later foes are a little tougher, so the story takes about a week again.'],
    ['', 'Your Embers were reset to 0, as you asked. Everything else is kept.'],
    ['', 'Boss scenes no longer stop the fight: they appear over the panel while the battle starts, and you can close them or read them later in the Bestiary.'],
  ]},
  vow: { title: 'The Vow of Ash', lines: [
    ['', 'In the ashes of the Pale Throne one ember still glows: the last of the old brotherhood. It whispers an oath: give up what you carry, walk the long road again, and return stronger.'],
    ['Orrin', 'All two hundred stages? Again? I hate this oath already.'],
    ['Wren', 'Think of the gold, Brother.'],
    ['', 'The Vow tab is open. Taking the Vow sends you back to stage 1 with Embers and Sigils. Embers boost damage and gold; Sigils buy lasting gifts. Levels, skills and your companions stay.'],
  ]},
};

// Each boss gets a scene: its backstory, then what is said as the fight starts.
for (const [st, b] of Object.entries(BOSSES)) STORY['boss' + st] = { title: b.name, lines: [['', b.lore], ...b.lines] };

// Tips shown in the goal bar when nothing else is pressing.
export const TIPS = [
  'On stages 1 to 10, hold your thumb on the enemy to help strike.',
  'Stuck at a boss? Step back a stage and farm: levels make both heroes stronger.',
  'You lose nothing when the party falls: you step back a stage and keep your loot.',
  'Every boss must fall within 60 seconds. Too slow? Farm a little and come back stronger.',
  'Close the app any time. The fight goes on while you are away.',
  'Each Vow pays Sigils. Spend them in the Party tab.',
  'Back up your save in Camp now and then. One tap.',
];
