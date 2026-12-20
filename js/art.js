// Pixel art drawn by code. Sprites are text grids with palette letters, facing right, feet at the bottom row.
// Templates use role letters (A B S E M) that each enemy tint maps to real colours.
import { HERO_KINDS, HBOX, buildHero, heroPalette } from './heroart.js';

export const PAL = {
  k: '#0c0a0f', // outline
  d: '#1a1720', // deep shadow
  g: '#2a2631', // charcoal
  s: '#433e4c', // slate
  l: '#6c6575', // stone light
  b: '#cfc4ab', // bone
  w: '#efe6cf', // pale
  r: '#7c1a1d', // blood dark
  R: '#b8322a', // blood
  o: '#b88a2e', // brass
  O: '#ecc96a', // pale gold
  c: '#1f2433', // sable cloak
  C: '#353d54', // cloak light
  n: '#a9836a', // skin
  N: '#76584a', // skin shade
  e: '#f4d27a', // glow
  u: '#4a3a2c', // brown
  U: '#6e5640', // brown light
  m: '#8d93a0', // steel
  M: '#c9ced8', // steel light
  v: '#343f2b', // scavenger cloth
  V: '#56643f', // scavenger cloth light
};


// Tint sets for templates. A main cloth, B dark cloth, S skin, E eyes, M weapon/metal, H highlight.
export const SPRITE_KINDS = () => Object.keys(SPR);
export const ACCESSORIES = () => Object.keys(ACCESSORY);
export const TINTS = {
  rat:      { A: '#4b4048', B: '#2f2830', S: '#9b6f6a', E: '#d84a3a', M: '#cfc4ab', H: '#6a5d66' },
  ratking:  { A: '#5a4a3e', B: '#33291f', S: '#a57a6e', E: '#ff5a3a', M: '#efe6cf', H: '#7a6656' },
  cutpurse: { A: '#5a4634', B: '#3a2c22', S: '#a9836a', E: '#efe6cf', M: '#8d93a0', H: '#7a614a' },
  drowned:  { A: '#2f5552', B: '#1d3634', S: '#7fa39a', E: '#bfe8d8', M: '#5f7f6a', H: '#467a74' },
  leech:    { A: '#6a4a62', B: '#3e2a3a', S: '#a8323a', E: '#ffd86a', M: '#e0453a', H: '#8a6280' }, // 1.16: lighter, it vanished in the canal
  husk:     { A: '#5c5852', B: '#3a3733', S: '#8f877a', E: '#f08a3a', M: '#6c6575', H: '#7d776e' },
  wretch:   { A: '#3e3a2a', B: '#26231a', S: '#8a7a5a', E: '#f4d27a', M: '#b88a2e', H: '#5b553e' },
  crow:     { A: '#23222c', B: '#121118', S: '#3c3b4a', E: '#e0453a', M: '#b88a2e', H: '#3d3c4c' },
  noose:    { A: '#4a3f36', B: '#2c241f', S: '#7f8c86', E: '#cfe0d8', M: '#a88d5a', H: '#665a4e' },
  zealot:   { A: '#c9c0aa', B: '#8f8673', S: '#a9836a', E: '#b8322a', M: '#b8322a', H: '#e6decb' },
  tithe:    { A: '#5a1c22', B: '#38101a', S: '#a9836a', E: '#ecc96a', M: '#ecc96a', H: '#7c2a30' },
  mire:     { A: '#2c4a40', B: '#172b25', S: '#93b0a2', E: '#d6fff0', M: '#4f7a6a', H: '#3f6a5c' },
  warden:   { A: '#4a4650', B: '#2a2730', S: '#9a9086', E: '#ff9a3a', M: '#ecc96a', H: '#69636f' },
  hangman:  { A: '#2b2622', B: '#161210', S: '#8a7f78', E: '#e0453a', M: '#8d93a0', H: '#473f38' },
  bishop:   { A: '#e8e0cc', B: '#a89f88', S: '#c8a58a', E: '#ffdc70', M: '#ecc96a', H: '#ffffff' },
};

const T2 = {
  dockhand: '#4d5560 #2e343c #8f8a80 #f08a3a #8d93a0 #69717c',
  wharfrat: '#55504a #36322e #a07a6a #e0c050 #cfc4ab #736c64',
  acolyte: '#cfd6d0 #8a9a94 #9ab0a8 #2f8a8a #5f7f6a #eef4ee',
  saltleech: '#c8c8b8 #8a8a7a #7c1a1d #2f6a6a #b8322a #e6e6d8',
  pressgang: '#3a3f55 #22263a #a9836a #efe6cf #6c6575 #505878',
  hound: '#4a4038 #2a231e #cfc4ab #e0453a #8d93a0 #66584c',
  sleeper: '#8a8a5a #56562e #a0a070 #dcf08a #6d8a3f #aaaa78',
  bilgecrow: '#2c3324 #171c12 #4a5638 #c8e070 #6d8a3f #46523a',
  glass: '#3a4a5a #222c38 #8aa0b0 #8fe0ff #9ad0e0 #5a7088',
  tallow: '#c8b890 #8a7a58 #e0d0a8 #f08a3a #b88a2e #e8dcbc',
  rope: '#6a5a40 #403420 #a9836a #efe6cf #a88d5a #8a7858',
  tarhound: '#4a4248 #2a2428 #8a7a6a #ffb040 #6c6672 #6a6068',
  chainwarden: '#6c7280 #3a3f4a #8a6a4a #ffb060 #c9ced8 #9aa0ac',
  gull: '#c8ccd0 #7a8088 #e8ecf0 #202020 #ecc96a #f0f2f4',
  pilgrim: '#7a6a58 #4a3e32 #a9836a #b9b0a0 #6e5640 #968470',
  roadhound: '#6a5a48 #3e3428 #cfc4ab #f4d27a #8d93a0 #86745e',
  hanged: '#5a6a68 #34403e #8fa09a #e8fff4 #6c6575 #7a8c88',
  carrion: '#2a2026 #140e12 #5a3a3a #ff6040 #a08070 #44363c',
  sleepwalker: '#8a7a9a #54486a #b8a8a0 #c0b0ff #6c6575 #a898b8',
  lanternhound: '#3e3a2a #24201a #8a7a5a #ffd070 #ecc96a #5b553e',
  belldrowned: '#3a5a58 #203634 #8ab0a8 #ecc96a #b88a2e #4e7470',
  marshleech: '#3a4a28 #222c16 #7c1a1d #f0e060 #6d8a3f #56683c',
  reaper: '#2e2a28 #181614 #7a6a60 #ff7030 #c9ced8 #4a4440',
  cinderhound: '#3a2420 #201210 #a05030 #ffb040 #ff7a2a #5a3428',
  sentinel: '#8a8a90 #54545c #a9836a #4a90e0 #c9ced8 #b0b0b8',
  psalmcrow: '#e0dcd0 #a09a8a #f4f0e6 #b8322a #ecc96a #faf8f0',
  novice: '#8a8680 #5a5650 #a9836a #4a4650 #6c6575 #aaa69e',
  censer: '#e0d8c0 #a09878 #a9836a #b8e0ff #ecc96a #f4eedc',
  pikeman: '#7a7480 #4a4650 #a9836a #e0453a #c9ced8 #a09aa8',
  pampered: '#e8e0d0 #b0a890 #f4ecdc #3a2a6a #ecc96a #faf6ee',
  reveller: '#6a2a6a #401840 #e8e0cc #ecc96a #ecc96a #8a4a8a',
  footpad: '#2a3a4a #16222e #a9836a #efe6cf #c9ced8 #3e5266',
  clerk: '#3a3a40 #222226 #c8b8a0 #ecc96a #ecc96a #54545c',
  collector: '#4a3a2a #2a2018 #a9836a #e0453a #8d93a0 #6a5640',
  gardener: '#3a5a2a #203616 #a9836a #e0453a #8d93a0 #567a3e',
  topiary: '#2f5a2a #183616 #5a8a3a #ff70a0 #8ab04a #4a7a3e',
  bellringer: '#5a4a3a #362a20 #a9836a #ecc96a #b88a2e #7a6650',
  gargoyle: '#6a6870 #3e3c44 #8a8890 #ff5040 #4a4850 #8a8890',
  duellist: '#d0c8b8 #8a8270 #a9836a #2a2a2a #c9ced8 #ece6da',
  kennel: '#5a3a28 #341f14 #cfc4ab #ffd070 #8d93a0 #7a5440',
  senateguard: '#e0d8c0 #9a9278 #a9836a #b8322a #ecc96a #f4eedc',
  proxy: '#4a2a5a #2a1636 #c8b8a0 #ecc96a #ecc96a #6a4a7a',
  bonepicker: '#5a5248 #34302a #cfc4ab #ff9a3a #cfc4ab #766c60',
  cryptrat: '#7a7468 #4a463e #cfc4ab #a0e0ff #efe6cf #969080',
  stoker: '#3a2a24 #201410 #a06040 #ffb040 #6c6575 #5a4034',
  embershade: '#5a2a1a #361208 #ff7a2a #fff0a0 #ffb040 #8a3a20',
  mourner: '#5a5a74 #34344a #d0d0e0 #c0d8ff #8a8496 #7a7a98',
  blindleech: '#d8c8c0 #9a8a84 #b8322a #f4e8e4 #e07070 #ece0da',
  ink: '#2e3a66 #161c3a #6a74a8 #8fe0ff #4a5a9a #4e5c94',
  librarian: '#4a3a2a #2a2018 #c8b8a0 #8fe0ff #ecc96a #6a5640',
  reliquary: '#cfc4ab #8f8673 #e8e0cc #ff9a3a #ecc96a #efe6cf',
  bonehound: '#cfc4ab #8f8673 #efe6cf #ff4a3a #cfc4ab #e6decb',
  hollowbro: '#1f2433 #12141e #5a5048 #a0c0ff #8d93a0 #353d54',
  gravecrow: '#1a1a20 #0a0a0e #3a3a44 #a0e0ff #8d93a0 #2e2e38',
  templar: '#e8e4dc #a8a49a #c8b8a0 #ecc96a #ecc96a #ffffff',
  gatehound: '#d8d4cc #9a968e #efe6cf #ecc96a #c9ced8 #f0ece4',
  chorister: '#e0dcd4 #a09a90 #f0ece4 #202020 #ecc96a #faf8f4',
  thronezealot: '#e8e0cc #a89f88 #c8a58a #ff3a2a #b8322a #ffffff',
  lsaint: '#d8c8a0 #9a8a64 #f0e0c0 #fff0a0 #ffd070 #eee0bc',
  heartshade: '#8a2a34 #5a1220 #e0453a #ffd0c0 #ff6a5a #b8404a',
  sleeperknight: '#a8a4b8 #6a667a #c8c4d8 #e0e0ff #c9ced8 #c4c0d4',
  palehound: '#e0dce8 #a09cb0 #f4f0fa #b0a0ff #c9ced8 #f0ecf8',
  sevensworn: '#3a3440 #1e1a24 #a9836a #ff3a2a #ecc96a #56505e',
  ashcrow: '#6a6670 #3e3a44 #8a8690 #ff8a3a #b88a2e #8a8690',
  vaultwarden: '#5a3a28 #341f14 #ff7a2a #fff0a0 #ecc96a #7a5440',
  emberleech: '#6a2a14 #3a1408 #ff7a2a #fff0a0 #ffb040 #8a3a1e',
  elect: '#f0ece4 #b0aca0 #c8a58a #ecc96a #ecc96a #ffffff',
  hand: '#e8e4f0 #a8a4b8 #f8f4ff #ff3a2a #ecc96a #ffffff',
  throneguard: '#ece4cc #ac9f80 #c8a58a #ff3a2a #ecc96a #fffaf0',
  dreameater: '#4e3e78 #2a2048 #9a8ad0 #f0e8ff #b0a0e8 #6e5ca8',
  brine: '#2f4a52 #1a2c32 #a9836a #e0c050 #ecc96a #45666e',
  deacon: '#3a5a5a #1e3434 #8ab0a8 #d6fff0 #ecc96a #507a78',
  captain: '#2a3450 #161c30 #a9836a #ecc96a #ecc96a #3e4a6e',
  bilgesaint: '#5a6a2a #34401a #b8322a #fff080 #ecc96a #7a8a3e',
  wick: '#5a4a2a #362a14 #c8a878 #ff9a3a #ecc96a #7a6640',
  knot: '#5a4a3a #362a20 #a9836a #e0453a #a88d5a #7a6650',
  admiral: '#1e2a48 #0e1428 #a9836a #ecc96a #ecc96a #34406a',
  reeve: '#5a5040 #363024 #a9836a #f4d27a #8d93a0 #7a705a',
  widow: '#2a2a30 #141418 #a8a8b0 #e8fff4 #6c6575 #3e3e48',
  mayor: '#6a3a2a #401e14 #c8a58a #ecc96a #ecc96a #8a5440',
  bellwether: '#cfc4ab #8f8673 #e8e0cc #ff4a3a #ecc96a #efe6cf',
  scythe: '#4a3e32 #2a2018 #8a7a68 #ff7030 #c9ced8 #66584a',
  agathe: '#2a2a2a #141414 #c8b8a0 #4a90e0 #c9ced8 #444444',
  abbot: '#d8d4c8 #9a968a #e8e4d8 #b0a0ff #ecc96a #f4f0e4',
  ironjaw: '#5a5a64 #34343c #a9836a #ff5040 #8d93a0 #7a7a86',
  corvina: '#2a1a2a #140a14 #e8d8cc #ff5a8a #ecc96a #4a2e4a',
  usury: '#3a2a1a #1e140c #b8a080 #ecc96a #ecc96a #5a4430',
  hours: '#3a5a3a #1e341e #d8e8d0 #ff90c0 #ecc96a #567a56',
  clockwright: '#b88a2e #7a5a1a #ecc96a #8fe0ff #ecc96a #d8aa4e',
  aldous: '#e0e4ec #9aa0ac #c8a58a #2a5ae0 #ecc96a #ffffff',
  chancellor: '#5a1a2a #360a14 #c8a58a #ecc96a #ecc96a #7c2a3e',
  ossuarist: '#8a8070 #5a5244 #cfc4ab #ff9a3a #cfc4ab #a89e8c',
  kilnmother: '#5a2a1a #361208 #c88a6a #ffd070 #ff7a2a #7a3e2a',
  choir: '#e8e4dc #a8a49a #f4f0e8 #2a2a3a #ecc96a #ffffff',
  archivist: '#2a3a4a #16222e #c8b8a0 #8fe0ff #ecc96a #3e5266',
  colossus: '#cfc4ab #8f8673 #efe6cf #ff4a3a #ecc96a #efe6cf',
  ilse: '#1f2433 #0e1018 #a9836a #e0453a #c9ced8 #353d54',
  morrow: '#e8e0cc #a89f88 #c8b8a0 #ecc96a #ecc96a #ffffff',
  seraphine: '#f4f0e8 #b4b0a4 #d8b8a0 #b8322a #ecc96a #ffffff',
  lamplighter: '#4a4650 #2a2730 #9a9086 #fff0a0 #ffd070 #69636f',
  hask: '#2a1a1a #140a0a #a9836a #ff3a2a #8d93a0 #4a2e2e',
  ume: '#e8e4f0 #a8a4b8 #f8f4ff #6a5aff #c9ced8 #ffffff',
  emberbeast: '#5a1a0a #300a04 #ff7a2a #fff0a0 #ffb040 #8a2e14',
  dray: '#5a1c22 #38101a #c8a58a #ecc96a #ecc96a #7c2a30',
  hierarch: '#f4f0fa #b0acbe #ffffff #ff3a2a #ecc96a #ffffff',
};
for (const [k, v] of Object.entries(T2)) { const c = v.split(' '); TINTS[k] = { A: c[0], B: c[1], S: c[2], E: c[3], M: c[4], H: c[5] }; }

const SPR = {
  wren: [
    '....................',
    '.......kkkkk........',
    '......kVVVVVk.......',
    '.....kVVVVVVVk......',
    '.....kVvkkkkVk......',
    '.....kVknnnnkk......',
    '.....kVknekek.......',
    '.....kvkNnnNk.......',
    '....kkokkkkkk.......',
    '....koooooook.......',
    '...kVVooVVVVk.......',
    '...kVVVVVVVVkkkkkkk.',
    '...kVvVVVkuUUUUUUMk.',
    '...kVvVVknnkkkuk.kk.',
    '...kVvVVVkkk.kuk....',
    '...kVvVVVVVk..kk....',
    '...kvvVVVVVVk.......',
    '...kvVVVvVVVk.......',
    '..kvvVVVvVVVVk......',
    '..kvVVVkkVVVVk......',
    '...kuuk...kuuk......',
    '...kNNk...kNNk......',
    '...kNNkk..kNNkk.....',
    '..kkkkkk.kkkkkk.....',
  ],
  sable: [
    '.........kkk........',
    '........kCCCk.......',
    '.......kCCCCCk......',
    '......kCCCCCCCk.....',
    '......kCCcccCCk.....',
    '.....kCCckkkkCk.....',
    '.....kCckdNnnkk.....',
    '.....kCckdnenk......',
    '....kCCckkNnnk......',
    '....kCcccckkkk......',
    '...kCcccRRRRRk......',
    '...kCccRrrRRrk.kk...',
    '..kCcccckcccckkMMk..',
    '..kCccccknnkckMMk...',
    '..kCccccknnkkMMk....',
    '..kCcccccckkkkk.....',
    '..kCccccccrcck......',
    '..kCcccccrcccck.....',
    '..kCcccccrccccck....',
    '...kcccckkcccccck...',
    '....kcck..kccckk....',
    '....kddk...kddk.....',
    '....kddkk..kddkk....',
    '...kkkkkk.kkkkkk....',
  ],
  orrin: [
    '....................',
    '......kkkkkk........',
    '.....knnwwnnk.......',
    '....knnnnnnnnk......',
    '....knnnnnkenk......',
    '....knnnnnnnnk......',
    '....kNbbbbbbbk......',
    '....kbbbwbbbbk...kk.',
    '...kuubbbbbbuuk.kbbk',
    '..kuUUkbbbbkUUukbwbk',
    '..kuUUUkkkkUUUuukbbk',
    '.kuUUUUUUUUUUnnkkkk.',
    '.kuUUUUUUUUUknnk.kk.',
    '.kuUUoUUUUUUkkkkkbk.',
    '.kuUUoUUUUUUUuk.kbk.',
    '.kuUUoooooooUuk.kbk.',
    '.kuUUUUUUUUUUuk.kbk.',
    '.kuUUUUUUUUUUuk.kk..',
    '.kuuUUUUUUUUuuk.....',
    '..kuuuUUUUuuuk......',
    '..kuuuuuuuuuuk......',
    '...kuuk..kuuk.......',
    '...kNNkk.kNNkk......',
    '..kkkkkk.kkkkkk.....',
  ],
  thug: [
    '....................',
    '.......kkkkk........',
    '......kAAAAAk.......',
    '.....kAAAAAAAk......',
    '.....kAABkkkAk......',
    '.....kABkSSSkk......',
    '.....kABkESEk.......',
    '.....kAAkSSSk.......',
    '....kAAAAkkkk.......',
    '....kAABAAAAAk......',
    '...kAABBAAAAAk.k....',
    '...kAABAAAAAAkkMk...',
    '...kABAAAkSSkkMk....',
    '...kABAAAkSSkMk.....',
    '...kAAAAAkkkMk......',
    '...kAABAAAAAkk......',
    '...kABBAAAAAAk......',
    '...kABAAABAAAk......',
    '..kAABAAABAAAAk.....',
    '..kABAAAkkAAAAk.....',
    '...kAAk...kAAk......',
    '...kBBk...kBBk......',
    '...kBBkk..kBBkk.....',
    '..kkkkkk.kkkkkk.....',
  ],
  lantern: [
    '....................',
    '.......kkkkk........',
    '......kAAAAAk.......',
    '.....kAAAAAAAk......',
    '.....kAABkkkAk......',
    '.....kABkSSSkk......',
    '.....kABkESEk.......',
    '.....kAAkSSSk.......',
    '....kAAAAkkkk.......',
    '....kAABAAAAAk......',
    '...kAABBAAAAAk......',
    '...kAABAAAAAAkk.....',
    '...kABAAAkSSkSk.....',
    '...kABAAAkSSkSk.....',
    '...kAAAAAkkkkMk.....',
    '...kAABAAAAAkMMk....',
    '...kABBAAAAAkMEMk...',
    '...kABAAABAAkMEEMk..',
    '..kAABAAABAAkMEEMk..',
    '..kABAAAkkAAAkMMk...',
    '...kAAk...kAAkkk....',
    '...kBBk...kBBk......',
    '...kBBkk..kBBkk.....',
    '..kkkkkk.kkkkkk.....',
  ],
  rat: [
    '................',
    '................',
    '..........kk.k..',
    '.........kAAkAk.',
    '.....kkkkAAAAAk.',
    '...kkAAAAAAAEAk.',
    '..kAAAHHAAAAAAk.',
    '.kAAAHHAAAAAASSk',
    'kBkAAAAAAAAAkkk.',
    'kBkkBAAAAAABk...',
    '.kB.kBkkkkBk....',
    '..k.kkk..kkk....',
  ],
  leech: [
    '................',
    '................',
    '................',
    '.........kkkk...',
    '......kkkAAAAk..',
    '....kkAAAHHAAAk.',
    '...kAAAHHAAAAEk.',
    '..kAAAAAAAAAkSSk',
    '.kBAAAAAAAAAkSk.',
    'kBBBAAAAAAAAAkk.',
    'kkBBBBBBBBBBBk..',
    '.kkkkkkkkkkkk...',
  ],
  crow: [
    '................',
    '........kkk.....',
    '.......kAAAk....',
    '......kAAEAAkk..',
    '......kAAAAAMMk.',
    '..kk..kAAAAkkk..',
    '.kHHkkAAAAAk....',
    'kHHHHAAAAAAAk...',
    'kHHHAAAAAAAAk...',
    '.kHHAAAAAABk....',
    '..kkAAAAABk.....',
    '....kBBBBk......',
    '.....kMkMk......',
    '....kMkkMk......',
  ],
  knight: [
    '....................',
    '.......kkkkk........',
    '......kHAAAAk.......',
    '.....kHAAAAAAk......',
    '.....kAAAAAAAk......',
    '.....kAkkkkkAk......',
    '.....kAEkkEkAk......',
    '.....kAAAAAAAk......',
    '....kkBAAAAABkk.....',
    '...kHAAkkkkkAAHk....',
    '...kAASSSSSSAAAk.k..',
    '...kABSSSSSSBAAkkMk.',
    '...kABSSEESSBkkkMk..',
    '...kABSSSSSSBkAMk...',
    '...kAkSSSSSSkkMk....',
    '...kAkSSSSSSkMk.....',
    '...kkkSSSSSSkk......',
    '....kBSSSSSSBk......',
    '....kBSSSSSSBk......',
    '....kBBkkkkBBk......',
    '....kAAk..kAAk......',
    '....kABk..kABk......',
    '...kkABkk.kABkk.....',
    '..kkkkkkk.kkkkkk....',
  ],
  wraith: [
    '....................',
    '.......kkkkk........',
    '......kAAAAAk.......',
    '.....kAAAAAAAk......',
    '....kAABkkkkAk......',
    '....kABkkkkkkk......',
    '....kABkEkEkk.......',
    '....kABkkkkkk.......',
    '...kAAABkkkkAk......',
    '...kAABAAAAAAAk.....',
    '..kAABAAAAAAAAAk....',
    '..kABAAAAAkSSkAkk...',
    '.kAABAAAAAkSSkkMMk..',
    '.kABAAAAAAAkkkMMk...',
    '.kABAAAAHAAAAAkk....',
    '.kABAAAAHAAAAAk.....',
    '..kBAAAAHAAAAAk.....',
    '..kBAAAABBAAAAk.....',
    '..kBBAAAkBAAABk.....',
    '...kBAAk.kBAABk.....',
    '...kBBk..kBBk.k.....',
    '....kk....kk........',
    '....................',
    '....................',
  ],
  hound: [
    '....................',
    '................kk..',
    '...............kAAk.',
    '..............kAAAAk',
    '.k...........kAAEAAk',
    'kAk..kkkkkkkkAAAAASk',
    'kAAkkAAAAAAAAAAAkSSk',
    '.kAAAAHHHAAAAAAAkkk.',
    '..kAAHHAAAAAAAAAk...',
    '..kAAAAAAAAAAABAk...',
    '..kBAAkkkkkkkABAk...',
    '..kBAk.......kBAk...',
    '..kBBk.......kBBk...',
    '..kkkk.......kkkk...',
  ],
};

const ACCESSORY = {
  crown: { x: 9, y: -1, rows: ['k.k.k', 'OkOkO', 'OOOOO', 'kkkkk'] },
  veil: { x: 5, y: 0, rows: ['..kkkkk..', '.kbbbbbk.', 'kbbkkkbbk', 'kb.....bk', 'kb.....bk', 'kb.....bk', '.k.....k.'] },
  noose: { x: 8, y: 8, rows: ['..kk', '.kOk', 'kOk.', 'kOk.', '.kOk', '..kO', '...k'] },
  mitre: { x: 6, y: -4, rows: ['...kk...', '..kOOk..', '.kwOOwk.', '.kwOOwk.', 'kwwOOwwk', 'kwwOOwwk', 'kkkkkkkk'] },
  horns: { x: 3, y: -3, rows: ['kk.......kk', 'kbk.....kbk', '.kbk...kbk.', '..kbkkkbk..'] },
  halo: { x: 4, y: -4, rows: ['..kkkkkkk..', '.kOOOOOOOk.', 'kOk.....kOk', '.kOOOOOOOk.', '..kkkkkkk..'] },
  plume: { x: 9, y: -5, rows: ['..kk', '.kRRk', 'kRRk.', 'kRk..', 'kRk..', '.k...'] },
};

function grid(rows, pal) {
  const h = rows.length, w = rows[0].length;
  const c = makeCanvas(w, h), x = c.getContext('2d');
  for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) {
    const ch = rows[y][i];
    if (ch === '.' || ch === ' ') continue;
    const col = pal[ch] || PAL[ch];
    if (!col) continue;
    x.fillStyle = col; x.fillRect(i, y, 1, 1);
  }
  return c;
}

export function makeCanvas(w, h) {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
  const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
}

function silhouette(src, color) {
  const c = makeCanvas(src.width, src.height), x = c.getContext('2d');
  x.drawImage(src, 0, 0);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = color; x.fillRect(0, 0, c.width, c.height);
  return c;
}

// Scale2x (EPX): doubles a pixel sprite and rounds its diagonals, so curves read smoother
// and there are twice as many pixels to shade.
function scale2x(src) {
  const w = src.width, h = src.height;
  const si = src.getContext('2d').getImageData(0, 0, w, h).data;
  const c = makeCanvas(w * 2, h * 2), x = c.getContext('2d');
  const out = x.createImageData(w * 2, h * 2), o = out.data;
  const px = (i, j) => (i < 0 || j < 0 || i >= w || j >= h) ? -1 : ((si[(j * w + i) * 4 + 3] ? 1 : 0) * 0x1000000 + (si[(j * w + i) * 4] << 16 | si[(j * w + i) * 4 + 1] << 8 | si[(j * w + i) * 4 + 2]));
  const put = (i, j, v) => { const k = (j * w * 2 + i) * 4; if (v < 0x1000000) { o[k + 3] = 0; return; } o[k] = (v >> 16) & 255; o[k + 1] = (v >> 8) & 255; o[k + 2] = v & 255; o[k + 3] = 255; };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const P = px(i, j), A = px(i, j - 1), B = px(i + 1, j), C = px(i - 1, j), D = px(i, j + 1);
    let e0 = P, e1 = P, e2 = P, e3 = P;
    if (C === A && C !== D && A !== B) e0 = A;
    if (A === B && A !== C && B !== D) e1 = B;
    if (D === C && D !== B && C !== A) e2 = C;
    if (B === D && B !== A && D !== C) e3 = D;
    put(i * 2, j * 2, e0); put(i * 2 + 1, j * 2, e1); put(i * 2, j * 2 + 1, e2); put(i * 2 + 1, j * 2 + 1, e3);
  }
  x.putImageData(out, 0, 0);
  return c;
}

// Light from the moon (upper left): rim light on edges that face it, shadow on the far side,
// and a fine dithered weave on large areas so cloth doesn't look flat.
function shade(src) {
  const w = src.width, h = src.height, x = src.getContext('2d');
  const img = x.getImageData(0, 0, w, h), d = img.data, orig = new Uint8ClampedArray(d);
  const solid = (i, j) => i >= 0 && j >= 0 && i < w && j < h && orig[(j * w + i) * 4 + 3] > 0 && !(orig[(j * w + i) * 4] < 20 && orig[(j * w + i) * 4 + 1] < 20 && orig[(j * w + i) * 4 + 2] < 24);
  const same = (i, j, k) => i >= 0 && j >= 0 && i < w && j < h && orig[(j * w + i) * 4] === orig[k] && orig[(j * w + i) * 4 + 1] === orig[k + 1] && orig[(j * w + i) * 4 + 2] === orig[k + 2];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = (j * w + i) * 4;
    if (!orig[k + 3] || !solid(i, j)) continue;
    let f = 1;
    const litA = !solid(i - 1, j) || !solid(i, j - 1), litB = !solid(i - 2, j - 1) || !solid(i - 1, j - 2);
    const darkA = !solid(i + 1, j) || !solid(i, j + 1), darkB = !solid(i + 2, j + 1) || !solid(i + 1, j + 2);
    if (litA) f = 1.28; else if (litB) f = 1.12;
    else if (darkA) f = 0.72; else if (darkB) f = 0.86;
    else if (same(i - 1, j, k) && same(i + 1, j, k) && same(i, j - 1, k) && same(i, j + 1, k) && ((i + j * 3) % 6 === 0)) f = 0.9;
    d[k] = Math.min(255, orig[k] * f + (f > 1 ? 8 : 0)); d[k + 1] = Math.min(255, orig[k + 1] * f + (f > 1 ? 8 : 0)); d[k + 2] = Math.min(255, orig[k + 2] * f + (f > 1 ? 12 : 0));
  }
  x.putImageData(img, 0, 0);
  return src;
}

// Small extra details per enemy look, drawn into the 1x sprite before it is enlarged.
const DETAILS = {
  cutpurse: [{ x: 7, y: 15, rows: ['kkk', 'kOk', 'kok'] }, { x: 4, y: 11, rows: ['R'] }],
  drowned: [{ x: 5, y: 9, rows: ['H', '.', 'H', 'H'] }, { x: 11, y: 17, rows: ['H', 'H', '.', 'H'] }, { x: 6, y: 20, rows: ['E'] }],
  husk: [{ x: 6, y: 10, rows: ['E.', '.E', 'E.'] }, { x: 9, y: 15, rows: ['.E', 'E.', '.E'] }],
  wretch: [{ x: 5, y: 9, rows: ['b'] }, { x: 7, y: 12, rows: ['k', 'b'] }],
  noose: [{ x: 8, y: 8, rows: ['MMMM', '...M', '...M'] }],
  zealot: [{ x: 4, y: 9, rows: ['R...', '.R..', '..R.', '...R', '....R'] }, { x: 5, y: 15, rows: ['kkk', 'krk', 'kkk'] }],
  tithe: [{ x: 4, y: 9, rows: ['O.O.O.O', '.O.O.O.'] }, { x: 7, y: 16, rows: ['M'] }],
  rat: [{ x: 12, y: 3, rows: ['S'] }],
  ratking: [{ x: 4, y: 6, rows: ['O..O', '.OO.'] }],
  mire: [{ x: 5, y: 10, rows: ['H.', '.H', 'H.', '.H', 'H.'] }],
  warden: [{ x: 6, y: 9, rows: ['M....', '.M...', '..M..'] }],
  hangman: [{ x: 5, y: 11, rows: ['kkkk', 'kBBk'] }],
  bishop: [{ x: 6, y: 9, rows: ['.R.', 'RRR', '.R.', '.R.'] }, { x: 4, y: 15, rows: ['O.O.O.O.O'] }],
  crow: [{ x: 9, y: 4, rows: ['E'] }],
  leech: [{ x: 4, y: 7, rows: ['H..H..H'] }],
};
// Details every enemy of a body type gets: rivets and a sword-belt for knights, a collar for hounds, rags for wraiths.
const KIND_DETAILS = {
  knight: [{ x: 5, y: 9, rows: ['H.....H'] }, { x: 6, y: 16, rows: ['MkkkkM'] }, { x: 7, y: 3, rows: ['H'] }],
  hound: [{ x: 13, y: 6, rows: ['kMk', '.M.'] }, { x: 6, y: 7, rows: ['B.B.B'] }],
  wraith: [{ x: 3, y: 17, rows: ['H....H', '.H..H.'] }, { x: 6, y: 10, rows: ['H', '.', 'H'] }],
  thug: [{ x: 4, y: 18, rows: ['B'] }],
};
const HERO_DETAILS = {
  sable: [{ x: 8, y: 19, rows: ['O'] }, { x: 13, y: 18, rows: ['m'] }],
  orrin: [{ x: 6, y: 12, rows: ['bbb'] }, { x: 3, y: 16, rows: ['o'] }],
  wren: [{ x: 6, y: 15, rows: ['kk', 'ku'] }, { x: 12, y: 9, rows: ['O'] }],
};

function scaled(src, f) {
  const c = makeCanvas(src.width * f, src.height * f), x = c.getContext('2d');
  x.imageSmoothingEnabled = false;
  x.drawImage(src, 0, 0, c.width, c.height);
  return c;
}

const cache = new Map();
// Returns { img, flash, w, h }. img is drawn at 2x (bosses 4x) detail; w and h are its size in scene units.
// Heroes are drawn from shapes in heroart.js at 6 px per unit and have poses (idle, windup, smear, hit).
export function sprite(kind, tint, extra, skinMap, pose = 'idle') {
  const key = kind + '|' + (tint || '') + '|' + (extra ? JSON.stringify(extra) : '') + '|' + (skinMap ? JSON.stringify(skinMap) : '') + '|' + pose;
  if (cache.has(key)) return cache.get(key);
  if (HERO_KINDS.includes(kind)) {
    const { _f, ...map } = skinMap || {};
    const img = buildHero(kind, pose, heroPalette(kind, PAL, map), _f, makeCanvas);
    const out = { img, flash: silhouette(img, '#ffffff'), w: HBOX.w, h: HBOX.h, ax: HBOX.ax };
    cache.set(key, out);
    return out;
  }
  const pal = skinMap || (tint ? TINTS[tint] : {});
  const rows = SPR[kind];
  const isBoss = !!extra;
  const accName = extra && (extra.acc || (extra.crown ? 'crown' : extra.veil ? 'veil' : extra.noose ? 'noose' : extra.mitre ? 'mitre' : null));
  const acc0 = accName ? ACCESSORY[accName] : null;
  const acc = acc0 && extra.accAt ? { ...acc0, x: extra.accAt[0], y: extra.accAt[1] } : acc0;
  const top = acc ? Math.max(0, -acc.y) : 0;
  const bw = Math.max(rows[0].length, acc ? acc.x + acc.rows[0].length + 1 : 0), bh = rows.length + top;
  let base = makeCanvas(bw, bh);
  const bx = base.getContext('2d');
  bx.drawImage(grid(rows, pal), 0, top);
  const det = (HERO_DETAILS[kind] || KIND_DETAILS[kind] || []).concat(DETAILS[tint] || []);
  for (const dd of det) bx.drawImage(grid(dd.rows, pal), dd.x, dd.y + top);
  if (acc) bx.drawImage(grid(acc.rows, pal), acc.x, acc.y + top);
  let img = shade(scale2x(base));
  if (isBoss) img = shade(scale2x(scale2x(base)));
  const w = isBoss ? bw * 2 : bw, h = isBoss ? bh * 2 : bh;
  const out = { img, flash: silhouette(img, '#ffffff'), w, h };
  cache.set(key, out);
  return out;
}

// ---------- tiny pixel font (3x5) for damage numbers ----------
const FONT = {
  '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111',
  '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001010010010',
  '8': '111101111101111', '9': '111101111001111', '.': '000000000000010', 'K': '101110100110101',
  'M': '101111111101101', 'B': '110101110101110', 'T': '111010010010010', 'Q': '010101101110011',
  'a': '000011101101011', 'i': '010000010010010', 'x': '000101010101000', '!': '010010010000010',
  '+': '000010111010000', 'S': '011100010001110', 'm': '000110111101101', 'l': '010010010010010',
  'o': '000010101101010', 'k': '100101110101101', 'e': '000010111100011', 'd': '001001011101011',
  'g': '000011101011110', 'v': '000101101101010', 'u': '000101101101011', 'n': '000110101101101',
  'r': '000011100100100', 'c': '000011100100011', 't': '010111010010001', 's': '000011110001110',
  'h': '100100110101101', 'p': '000110101110100', 'y': '000101101011110', 'b': '100100110101110',
  'f': '011100110100100', 'w': '000101101111101', 'C': '011100100100011', 'R': '110101110101101',
  'I': '111010010010111', 'D': '110101101101110', 'E': '111100110100111', 'F': '111100110100100',
  'L': '100100100100111', 'P': '110101110100100', 'V': '101101101101010', 'U': '101101101101111',
  'A': '010101111101101', 'O': '010101101101010', 'G': '011100101101011', 'N': '101111111111101',
  'H': '101101111101101', 'W': '101101111111101', 'Y': '101101010010010', ' ': '000000000000000',
};
export function textWidth(str) { return str.length * 4 - 1; }
export function drawText(ctx, str, x, y, color, outline = '#0c0a0f') {
  x = Math.round(x); y = Math.round(y);
  for (let pass = 0; pass < 2; pass++) {
    ctx.fillStyle = pass === 0 ? outline : color;
    for (let n = 0; n < str.length; n++) {
      const g = FONT[str[n]] || FONT[' '];
      for (let i = 0; i < 15; i++) if (g[i] === '1') {
        const px = x + n * 4 + (i % 3), py = y + Math.floor(i / 3);
        if (pass === 0) ctx.fillRect(px - 1, py - 1, 3, 3);
        else ctx.fillRect(px, py, 1, 1);
      }
    }
  }
}
