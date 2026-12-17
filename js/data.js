// All tunables, names and story text live here. Logic and rendering read from this file.
// Balance numbers were tuned with tools/sim.mjs (headless run of the real game logic).

export const VERSION = 2;
export const TITLE = 'Ashveil';

export const TUNE = {
  logicHz: 20,
  killsPerStage: 10,
  respawnDelay: 0.35,          // seconds between a kill and the next enemy stepping in
  bossEvery: 5,
  chapterEnd: 25,              // test version: the story ends here, endless after
  // enemies
  enemyHpBase: 14,
  enemyHpGrowth: 1.62,
  bossHpMult: 90,
  enemyHitBase: 3,
  enemyHitGrowth: 1.3,
  bossHitMult: 9,
  enemySwing: 1.6,
  bossSwing: 1.5,
  goldBase: 1.4,
  goldGrowth: 1.36,
  bossGoldMult: 8,
  xpBase: 2,
  xpGrowth: 1.22,
  bossXpMult: 10,
  // party
  swing: { sable: 0.8, orrin: 1.25, wren: 1.0 },
  baseRegenPct: 0.01,          // of each hero's max health per second
  baseCrit: 0.05,
  baseCritMult: 2,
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
  vowUnlockBoss: 15,
  emberPow: 1.2,
  emberScale: 0.35,
  emberDmg: 0.10,
  emberGold: 0.05,
  sigilEvery: 8,               // a Vow pays one Sigil per 8 stages reached
  // offline
  offlineExactSeconds: 3 * 3600,
  offlineMaxSeconds: 14 * 24 * 3600,
};

export const HEROES = {
  sable: { name: 'Sable', dmg: 5, hp: 100, costMult: 1 },
  orrin: { name: 'Brother Orrin', dmg: 4, hp: 130, costMult: 2 },
  wren: { name: 'Wren', dmg: 3, hp: 90, costMult: 4 },
};

// The same five Arms upgrades for each hero. Cost = baseCost * costMult * growth^level.
export const UPGRADES = [
  { id: 'dmg', name: 'Damage', desc: 'Harder hits. Every 25 levels the bonus jumps.', baseCost: 6, growth: 1.075, start: 1 },
  { id: 'hp', name: 'Health', desc: 'More health for this hero.', baseCost: 12, growth: 1.11 },
  { id: 'cc', name: 'Crit Chance', desc: '+1% chance to crit.', baseCost: 40, growth: 1.22, max: 45 },
  { id: 'cd', name: 'Crit Damage', desc: '+10% crit damage. Doubles every 25 levels.', baseCost: 30, growth: 1.12 },
  { id: 'res', name: 'Resilience', desc: 'Shrugs off part of every blow.', baseCost: 25, growth: 1.14 },
];
export const MILESTONE_EVERY = 25;

// Ten skills per hero, unlocked by reaching stages. Learn ranks with skill points from levels.
// unlock = stage you must have reached (ever). Actives have a cooldown and can auto-cast.
export const SKILLS = [
  // Sable
  { id: 'shadowstep', who: 'sable', name: 'Shadowstep', unlock: 1, active: true, cd: 18, mana: 20, max: 5,
    desc: r => `Strike from behind for ${8 + 4 * r}s worth of damage.` },
  { id: 'fangs', who: 'sable', name: 'Twin Fangs', unlock: 3, max: 5,
    desc: r => `${6 * r}% chance that a strike hits twice.` },
  { id: 'veil', who: 'sable', name: 'Smoke Veil', unlock: 5, active: true, cd: 40, mana: 35, max: 5,
    desc: r => `The party takes no damage for ${2 + r}s.` },
  { id: 'bleed', who: 'sable', name: 'Open Veins', unlock: 7, max: 5,
    desc: r => `Sable's damage +${12 * r}%.` },
  { id: 'mark', who: 'sable', name: 'Marked for Death', unlock: 9, active: true, cd: 35, mana: 25, max: 5,
    desc: r => `The enemy takes +${30 + 10 * r}% damage for 8s.` },
  { id: 'ghost', who: 'sable', name: 'Ghost Step', unlock: 12, max: 5,
    desc: r => `Sable dodges ${4 * r}% of blows.` },
  { id: 'flurry', who: 'sable', name: 'Flurry', unlock: 14, active: true, cd: 45, mana: 30, max: 5,
    desc: r => `Sable strikes twice as fast for ${4 + r}s.` },
  { id: 'assassin', who: 'sable', name: 'Kingslayer\'s Edge', unlock: 17, max: 5,
    desc: r => `+${15 * r}% damage against bosses.` },
  { id: 'pickpocket', who: 'sable', name: 'Light Fingers', unlock: 20, max: 5,
    desc: r => `+${10 * r}% gold from kills.` },
  { id: 'blossom', who: 'sable', name: 'Death Blossom', unlock: 23, active: true, cd: 90, mana: 60, max: 5,
    desc: r => `A storm of knives: ${20 + 10 * r}s worth of damage, always a crit.` },
  // Orrin
  { id: 'mend', who: 'orrin', name: 'Stitch & Pray', unlock: 6, active: true, cd: 25, mana: 30, max: 5,
    desc: r => `Heals both heroes for ${20 + 8 * r}% of their health.` },
  { id: 'tonic', who: 'orrin', name: 'Grim Tonic', unlock: 7, max: 5,
    desc: r => `Party damage +${10 * r}%.` },
  { id: 'bonesetter', who: 'orrin', name: 'Bonesetter', unlock: 8, max: 5,
    desc: r => `Fallen heroes get up ${r * 1.5}s sooner. Regeneration +${0.3 * r}%/s.` },
  { id: 'salts', who: 'orrin', name: 'Smelling Salts', unlock: 11, active: true, cd: 50, mana: 40, max: 5,
    desc: r => `Wakes a fallen hero at once with ${20 + 10 * r}% health.` },
  { id: 'faith', who: 'orrin', name: 'Iron Faith', unlock: 13, max: 5,
    desc: r => `Both heroes take ${5 * r}% less damage.` },
  { id: 'bloodlet', who: 'orrin', name: 'Bloodletting', unlock: 16, active: true, cd: 40, mana: 30, max: 5,
    desc: r => `Orrin hits ${2 + 0.5 * r}× as hard for 8s.` },
  { id: 'sermon', who: 'orrin', name: 'Graveside Sermon', unlock: 18, max: 5,
    desc: r => `+${15 * r}% experience.` },
  { id: 'plague', who: 'orrin', name: 'Plague Doctor', unlock: 21, max: 5,
    desc: r => `Orrin's hits sicken the enemy: it deals ${4 * r}% less damage.` },
  { id: 'sanctuary', who: 'orrin', name: 'Sanctuary', unlock: 22, active: true, cd: 60, mana: 45, max: 5,
    desc: r => `The party takes half damage for ${4 + r}s.` },
  { id: 'miracle', who: 'orrin', name: 'Small Miracle', unlock: 24, max: 5,
    desc: r => `Once per boss fight, a fallen hero rises with ${10 + 10 * r}% health.` },
  // Wren: the party's scavenger. Her skills bring in gold and experience.
  { id: 'dice', who: 'wren', name: 'Loaded Dice', unlock: 11, max: 5,
    desc: r => `+${12 * r}% gold from every kill.` },
  { id: 'keen', who: 'wren', name: 'Keen Eye', unlock: 11, max: 5,
    desc: r => `+${12 * r}% experience from every kill.` },
  { id: 'volley', who: 'wren', name: 'Crossbow Volley', unlock: 12, active: true, cd: 20, mana: 20, max: 5,
    desc: r => `A volley of bolts for ${10 + 4 * r}s worth of Wren's damage.` },
  { id: 'robber', who: 'wren', name: 'Grave Robber', unlock: 13, max: 5,
    desc: r => `Bosses drop +${30 * r}% gold.` },
  { id: 'fence', who: 'wren', name: 'Fence the Goods', unlock: 15, active: true, cd: 60, mana: 30, max: 5,
    desc: r => `Kills give double gold for ${12 + 3 * r}s.` },
  { id: 'lore', who: 'wren', name: 'Study the Dead', unlock: 16, max: 5,
    desc: r => `Bosses give +${30 * r}% experience.` },
  { id: 'count', who: 'wren', name: 'Quick Count', unlock: 18, active: true, cd: 45, mana: 25, max: 5,
    desc: r => `Find gold worth ${10 + 5 * r} kills on this stage.` },
  { id: 'tithe', who: 'wren', name: 'Tithe Breaker', unlock: 19, max: 5,
    desc: r => `Party damage +${6 * r}% and gold +${6 * r}%.` },
  { id: 'scholar', who: 'wren', name: 'Scholar\'s Purse', unlock: 21, max: 5,
    desc: r => `Taking the Vow gives +${10 * r}% Embers.` },
  { id: 'windfall', who: 'wren', name: 'Windfall', unlock: 24, active: true, cd: 120, mana: 50, max: 5,
    desc: r => `The next ${5 + r} kills give triple gold and experience.` },
];

// Sigils come only from taking the Vow. They buy gifts with up to 5 ranks; each rank costs one more Sigil.
export const SIGIL_USES = [
  { id: 'whet', name: 'Black Whetstone', per: 0.25, desc: r => `+${25 * r}% damage for both heroes.` },
  { id: 'lung', name: 'Iron Lung', per: 0.25, desc: r => `+${25 * r}% health for both heroes.` },
  { id: 'coin', name: 'Coin-Clipper\'s Ring', per: 0.25, desc: r => `+${25 * r}% gold from every kill.` },
  { id: 'dust', name: 'Grave Dust', per: 0.3, desc: r => `+${30 * r}% experience.` },
  { id: 'font', name: 'Ember Font', per: 0.25, desc: r => `Mana flows back ${25 * r}% faster.` },
];
export const SIGIL_MAX_RANK = 5;

// Skins: colour sets for the heroes, unlocked by taking the Vow. Purely for looks.
// Each maps sprite palette letters to new colours.
export const SKINS = [
  { id: 'sable', who: 'sable', name: 'Quiet Hand', vows: 0, map: {} },
  { id: 'ashen', who: 'sable', name: 'Ashen Oath', vows: 1, map: { c: '#4a4650', C: '#7a7482', R: '#e8e0cc', r: '#9a9286' } },
  { id: 'crimson', who: 'sable', name: 'Red Widow', vows: 2, map: { c: '#4a1216', C: '#7c1a1d', R: '#ecc96a', r: '#b88a2e' } },
  { id: 'gloom', who: 'sable', name: 'Gloomwater', vows: 3, map: { c: '#173430', C: '#2f5552', R: '#bfe8d8', r: '#7fa39a', M: '#bfe8d8' } },
  { id: 'gilded', who: 'sable', name: 'Gilded Knife', vows: 5, map: { c: '#2a2010', C: '#6e5420', R: '#ecc96a', r: '#b88a2e', M: '#fff0b0', m: '#ecc96a' } },
  { id: 'orrin', who: 'orrin', name: 'Defrocked', vows: 0, map: {} },
  { id: 'plague', who: 'orrin', name: 'Plague Robes', vows: 1, map: { u: '#1f2a1e', U: '#3a4a36', o: '#8fd0a8', b: '#6d8a3f', w: '#9ab070' } },
  { id: 'bishop', who: 'orrin', name: 'Stolen Vestments', vows: 2, map: { u: '#a89f88', U: '#e8e0cc', o: '#b8322a', b: '#ecc96a' } },
  { id: 'gravedig', who: 'orrin', name: 'Gravedigger', vows: 4, map: { u: '#262230', U: '#3c3747', o: '#8d93a0', b: '#6c6575', w: '#8d93a0' } },
  { id: 'wren', who: 'wren', name: 'Scavenger', vows: 0, map: {} },
  { id: 'fenrat', who: 'wren', name: 'Fen Rat', vows: 1, map: { v: '#1d3634', V: '#2f5552', o: '#8fd0a8' } },
  { id: 'coinqueen', who: 'wren', name: 'Coin Queen', vows: 3, map: { v: '#5a1c22', V: '#7c2a30', o: '#ecc96a', M: '#ecc96a' } },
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
];

export const BANDS = [
  { from: 1, to: 4, place: 'The Gutterways', foes: [
    { name: 'Gutter Rat', kind: 'rat', tint: 'rat' },
    { name: 'Cutpurse', kind: 'thug', tint: 'cutpurse' } ] },
  { from: 6, to: 9, place: 'The Drowned Steps', foes: [
    { name: 'Drowned Thrall', kind: 'thug', tint: 'drowned' },
    { name: 'Bog Leech', kind: 'leech', tint: 'leech' } ] },
  { from: 11, to: 14, place: 'Cinder Row', foes: [
    { name: 'Ash Husk', kind: 'thug', tint: 'husk' },
    { name: 'Lantern Wretch', kind: 'lantern', tint: 'wretch' } ] },
  { from: 16, to: 19, place: 'Gallows Hill', foes: [
    { name: 'Gallows Crow', kind: 'crow', tint: 'crow' },
    { name: 'Noose-Thrall', kind: 'thug', tint: 'noose' } ] },
  { from: 21, to: 24, place: 'The Synod Steps', foes: [
    { name: 'Synod Zealot', kind: 'thug', tint: 'zealot' },
    { name: 'Tithe Collector', kind: 'lantern', tint: 'tithe' } ] },
];

export const BOSSES = {
  5:  { name: 'The Gutter King', kind: 'rat', tint: 'ratking', crown: true },
  10: { name: 'Sister Mire', kind: 'thug', tint: 'mire', veil: true },
  15: { name: 'The Ash-Warden', kind: 'lantern', tint: 'warden' },
  20: { name: 'Hangman Corse', kind: 'thug', tint: 'hangman', noose: true },
  25: { name: 'Tithe-Bishop Ulgrave', kind: 'thug', tint: 'bishop', mitre: true },
};

export const ENDLESS_PLACE = 'The Endless Night';

// Story beats. key = when it shows. Lines are [speaker, text].
export const STORY = {
  intro: { title: 'Lowgate, the year of grey rain', lines: [
    ['', 'The Pale Synod lit its ash-lanterns over Vhal Dross, and the city stopped dreaming. Those who breathe the smoke too long become husks. Those who object become examples.'],
    ['', 'The Quiet Hand was a brotherhood of knives that kept the Synod honest. Last night the Synod burned it to the ground.'],
    ['Sable', 'Eleven brothers and sisters. One survivor. Bad odds for the Synod.'],
    ['', 'Tap or hold on an enemy to help strike, on the first ten stages. Sable fights on her own when you look away.'],
  ]},
  rework: { title: 'A harder Lowgate', lines: [
    ['', 'Ashveil was rebuilt after the first test: tougher bosses, five Arms upgrades and ten skills per hero, and Sigils that come from the Vow. Your old run could not carry over, so the oath begins again. Your deeds and their bonuses were kept.'],
  ]},
  boss5: { title: 'The Gutter King', lines: [
    ['Gutter King', 'Every crumb in Lowgate is mine. Every coin. Every rat. You are on my floor, little knife.'],
    ['Sable', 'It\'s a sewer. Nobody wants your floor.'],
  ]},
  orrin: { title: 'A man in the stocks', lines: [
    ['Orrin', 'You there. Yes, the one with the stabbing face. The Synod locked me up for "unlicensed mercy". I set bones, I pull teeth, I tell terrible jokes.'],
    ['Orrin', 'That dead rat-king wore the key to these stocks round his neck. Lucky me.'],
  ]},
  orrinJoined: { title: 'Brother Orrin joins', lines: [
    ['Orrin', 'Free! Let us go and get killed with dignity.'],
    ['Sable', 'Try not to sing.'],
    ['Orrin', 'I make no promises I cannot keep.'],
    ['', 'Orrin fights beside Sable now. He has his own Arms upgrades and ten skills of his own.'],
  ]},
  wrenJoined: { title: 'Wren joins', lines: [
    ['Wren', 'Sister Mire kept a vault under the canal. Kept, past tense. I was robbing it while you two were busy being heroic.'],
    ['Orrin', 'A thief! Finally someone in this party with a real trade.'],
    ['Sable', 'You can stay if you share.'],
    ['Wren', 'I always share. Ten percent. Of what I tell you about.'],
    ['', 'Wren fights beside you now. She hits lightly but finds more gold and learns faster: her skills boost gold and experience.'],
  ]},
  boss10: { title: 'Sister Mire', lines: [
    ['Sister Mire', 'The river takes the sinful. The river is never full.'],
    ['Orrin', 'She baptised my uncle. He is still at the bottom of the canal. Very clean, though.'],
  ]},
  boss15: { title: 'The Ash-Warden', lines: [
    ['Ash-Warden', 'I tend the lanterns. I tend the smoke. I tend the quiet.'],
    ['Sable', 'Then you know what I came for.'],
  ]},
  vow: { title: 'The Vow of Ash', lines: [
    ['', 'Inside the Warden\'s lantern burns an ember of the old brotherhood. It whispers an oath: give up what you carry, and return stronger.'],
    ['Orrin', 'Give up the gold? I hate this oath already.'],
    ['', 'The Vow tab is open. Taking the Vow sends you back to stage 1 with Embers and Sigils. Embers boost damage and gold; Sigils buy lasting gifts. Levels, skills and Orrin stay.'],
  ]},
  boss20: { title: 'Hangman Corse', lines: [
    ['Hangman Corse', 'Every neck is just a question. I am the answer.'],
    ['Orrin', 'I would like to formally decline the question.'],
  ]},
  boss25: { title: 'Tithe-Bishop Ulgrave', lines: [
    ['Ulgrave', 'You killed my wardens. My hangman. My rat. Do you think the Synod ends with me? I am the smallest bishop.'],
    ['Sable', 'Then you\'re the first.'],
  ]},
  ending: { title: 'Lowgate burns', lines: [
    ['', 'The Tithe-Bishop falls. One by one the ash-lanterns of Lowgate gutter out, and for the first time in a year the rain falls clean.'],
    ['Orrin', 'They will send more bishops. Taller ones.'],
    ['Sable', 'Good. Taller ones fall louder.'],
    ['', 'End of Chapter One. The streets keep coming: the Endless Night is open past stage 25. More chapters come in the full version.'],
  ]},
};

// Tips shown in the goal bar when nothing else is pressing.
export const TIPS = [
  'On stages 1 to 10, hold your thumb on the enemy to help strike.',
  'Stuck at a boss? Step back a stage and farm: levels make both heroes stronger.',
  'You lose nothing when the party falls: you step back a stage and keep your loot.',
  'Close the app any time. The fight goes on while you are away.',
  'Each Vow pays Sigils. Spend them in the Party tab.',
  'Back up your save in Camp now and then. One tap.',
];
