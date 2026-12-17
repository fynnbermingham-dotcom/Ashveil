// All tunables, names and story text live here. Logic and rendering read from this file.
// Balance numbers were tuned with tools/sim.mjs (headless run of the real game logic).

export const VERSION = 1;
export const TITLE = 'Ashveil';

export const TUNE = {
  logicHz: 20,
  killsPerStage: 8,
  respawnDelay: 0.35,          // seconds between a kill and the next enemy stepping in
  bossEvery: 5,
  chapterEnd: 25,              // test version: the story ends here, endless after
  // enemies
  enemyHpBase: 12,
  enemyHpGrowth: 1.55,
  bossHpMult: 9,
  enemyHitBase: 2.2,
  enemyHitGrowth: 1.29,
  bossHitMult: 4,
  enemySwing: 1.6,
  bossSwing: 1.4,
  goldBase: 1.4,
  goldGrowth: 1.36,
  bossGoldMult: 6,
  xpBase: 2,
  xpGrowth: 1.24,
  bossXpMult: 8,
  // party
  sableSwing: 0.8,
  orrinSwing: 1.25,
  baseHp: 100,
  baseRegenPct: 0.012,         // of max hp per second
  critMult: 3,
  holdTapRate: 7,              // taps per second while holding the enemy
  recoverTime: 2.5,            // seconds after the party falls
  // level curve
  xpNeedBase: 12,
  xpNeedGrowth: 1.3,
  milestoneMult: 3,
  hpGrowth: 1.09,
  // vow (prestige)
  vowUnlockBoss: 15,
  emberPow: 1.2,
  emberScale: 0.6,
  emberDmg: 0.10,
  emberGold: 0.05,
  // offline
  offlineExactSeconds: 3 * 3600,
  offlineMaxSeconds: 14 * 24 * 3600,
};

// Gold upgrades. value(lvl) gives the stat; cost(lvl) the price of the next level.
export const UPGRADES = [
  { id: 'blade', name: 'Blade', who: 'sable', desc: 'Sable\'s hidden blade. More damage per strike.',
    baseCost: 6, growth: 1.075, stat: 'dps' },
  { id: 'strike', name: 'Quick Hands', who: 'sable', desc: 'Damage when you tap or hold on the enemy.',
    baseCost: 10, growth: 1.08, stat: 'tap' },
  { id: 'vit', name: 'Hardened Hide', who: 'party', desc: 'More health for the whole party.',
    baseCost: 15, growth: 1.11, stat: 'hp' },
  { id: 'cudgel', name: 'Bone Cudgel', who: 'orrin', desc: 'Orrin swings a heavy surgeon\'s mallet.',
    baseCost: 120, growth: 1.08, stat: 'odps', needs: 'orrin' },
  { id: 'salve', name: 'Grave Salve', who: 'orrin', desc: 'Orrin patches wounds as you fight. More healing per second.',
    baseCost: 200, growth: 1.16, stat: 'regen', needs: 'orrin', max: 25 },
];

export const MILESTONE_EVERY = 25; // every 25 levels an upgrade doubles its power

// Skills, bought with skill points from levels. Actives can auto-cast.
export const SKILLS = [
  { id: 'shadowstep', name: 'Shadowstep', who: 'sable', active: true, cd: 18, max: 10,
    desc: r => `Vanish and strike from behind for ${8 + 4 * r}s worth of damage.` },
  { id: 'fangs', name: 'Twin Fangs', who: 'sable', active: false, max: 10,
    desc: r => `${5 + 4 * r}% chance to crit for triple damage.` },
  { id: 'veil', name: 'Smoke Veil', who: 'sable', active: true, cd: 40, max: 10,
    desc: r => `Smoke hides the party. No damage taken for ${3 + r}s.` },
  { id: 'mend', name: 'Stitch & Pray', who: 'orrin', active: true, cd: 25, max: 10, needs: 'orrin',
    desc: r => `Orrin heals ${30 + 10 * r}% of the party's health.` },
  { id: 'tonic', name: 'Grim Tonic', who: 'orrin', active: false, max: 10, needs: 'orrin',
    desc: r => `Orrin's foul brew. Party damage +${15 * r}%.` },
];

// Sigils drop once from each boss on its first defeat. They are never lost.
export const SIGIL_USES = [
  { id: 'orrin', name: 'Free Brother Orrin', cost: 1, desc: 'Buy Orrin out of the stocks. He heals, hits and complains.', needStage: 6 },
  { id: 'coin', name: 'Coin-Clipper\'s Ring', cost: 1, desc: '+35% gold from every kill.' },
  { id: 'whet', name: 'Black Whetstone', cost: 1, desc: '+35% damage for the whole party.' },
  { id: 'dust', name: 'Grave Dust', cost: 1, desc: '+50% experience.' },
  { id: 'lung', name: 'Iron Lung', cost: 1, desc: '+40% party health.' },
];

// Deeds: visible achievements with progress bars and a permanent reward each.
export const DEEDS = [
  { id: 'kills100', name: 'A Hundred Graves', stat: 'kills', goal: 100, reward: { gold: 0.05 }, text: '+5% gold' },
  { id: 'kills1000', name: 'A Thousand Graves', stat: 'kills', goal: 1000, reward: { dmg: 0.10 }, text: '+10% damage' },
  { id: 'taps500', name: 'Bloody Knuckles', stat: 'taps', goal: 500, reward: { tap: 0.25 }, text: '+25% tap damage' },
  { id: 'taps5000', name: 'Knuckles of Iron', stat: 'taps', goal: 5000, reward: { tap: 0.50 }, text: '+50% tap damage' },
  { id: 'boss1', name: 'Uncrowned', stat: 'bossKills', goal: 1, reward: { dmg: 0.05 }, text: '+5% damage' },
  { id: 'boss5', name: 'Kingslayer', stat: 'bossKills', goal: 5, reward: { hp: 0.10 }, text: '+10% health' },
  { id: 'fall1', name: 'Death Is a Teacher', stat: 'falls', goal: 1, reward: { hp: 0.10 }, text: '+10% health' },
  { id: 'blade50', name: 'Well Honed', stat: 'bladeLvl', goal: 50, reward: { dmg: 0.05 }, text: '+5% damage' },
  { id: 'heal10k', name: 'Mender\'s Debt', stat: 'healed', goal: 10000, reward: { hp: 0.10 }, text: '+10% health' },
  { id: 'away', name: 'Patient Blade', stat: 'awayReturns', goal: 1, reward: { gold: 0.05 }, text: '+5% gold' },
  { id: 'vow1', name: 'Ash on the Tongue', stat: 'vows', goal: 1, reward: { dmg: 0.10 }, text: '+10% damage' },
  { id: 'chapter', name: 'Lowgate Burns', stat: 'chapters', goal: 1, reward: { dmg: 0.10, gold: 0.10 }, text: '+10% damage and gold' },
];

// Enemy roster by stage band. kind = sprite template, tint = palette set.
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
    ['', 'Tap or hold on an enemy to strike. Sable fights on her own when you look away.'],
  ]},
  boss5: { title: 'The Gutter King', lines: [
    ['Gutter King', 'Every crumb in Lowgate is mine. Every coin. Every rat. You are on my floor, little knife.'],
    ['Sable', 'It\'s a sewer. Nobody wants your floor.'],
  ]},
  orrin: { title: 'A man in the stocks', lines: [
    ['Orrin', 'You there. Yes, the one with the stabbing face. The Synod locked me up for "unlicensed mercy". I set bones, I pull teeth, I tell terrible jokes.'],
    ['Orrin', 'Pay my fine with that ugly sigil and I\'ll keep you alive. Mostly.'],
    ['', 'Spend 1 Sigil in the Party tab to free Brother Orrin.'],
  ]},
  orrinJoined: { title: 'Brother Orrin joins', lines: [
    ['Orrin', 'Free! Let us go and get killed with dignity.'],
    ['Sable', 'Try not to sing.'],
    ['Orrin', 'I make no promises I cannot keep.'],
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
    ['', 'The Vow tab is open. Taking the Vow sends you back to stage 1 with Embers that boost damage and gold. Skills, levels, Sigils and Orrin stay.'],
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
  'Hold your thumb on the enemy to strike over and over.',
  'Gold buys strength. Experience buys skills. Both matter.',
  'You lose nothing when the party falls: you step back a stage and keep your loot.',
  'Close the app any time. The fight goes on while you are away.',
  'Back up your save in Settings now and then. One tap.',
];
