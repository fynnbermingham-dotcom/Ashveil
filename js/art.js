// Pixel art drawn by code. Sprites are text grids with palette letters, facing right, feet at the bottom row.
// Templates use role letters (A B S E M) that each enemy tint maps to real colours.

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
export const TINTS = {
  rat:      { A: '#4b4048', B: '#2f2830', S: '#9b6f6a', E: '#d84a3a', M: '#cfc4ab', H: '#6a5d66' },
  ratking:  { A: '#5a4a3e', B: '#33291f', S: '#a57a6e', E: '#ff5a3a', M: '#efe6cf', H: '#7a6656' },
  cutpurse: { A: '#5a4634', B: '#3a2c22', S: '#a9836a', E: '#efe6cf', M: '#8d93a0', H: '#7a614a' },
  drowned:  { A: '#2f5552', B: '#1d3634', S: '#7fa39a', E: '#bfe8d8', M: '#5f7f6a', H: '#467a74' },
  leech:    { A: '#3b2a38', B: '#22171f', S: '#7c1a1d', E: '#e8c86a', M: '#b8322a', H: '#5a3f55' },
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
};

const ACCESSORY = {
  crown: { x: 9, y: -1, rows: ['k.k.k', 'OkOkO', 'OOOOO', 'kkkkk'] },
  veil: { x: 5, y: 0, rows: ['..kkkkk..', '.kbbbbbk.', 'kbbkkkbbk', 'kb.....bk', 'kb.....bk', 'kb.....bk', '.k.....k.'] },
  noose: { x: 8, y: 8, rows: ['..kk', '.kOk', 'kOk.', 'kOk.', '.kOk', '..kO', '...k'] },
  mitre: { x: 6, y: -4, rows: ['...kk...', '..kOOk..', '.kwOOwk.', '.kwOOwk.', 'kwwOOwwk', 'kwwOOwwk', 'kkkkkkkk'] },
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

function scaled(src, f) {
  const c = makeCanvas(src.width * f, src.height * f), x = c.getContext('2d');
  x.imageSmoothingEnabled = false;
  x.drawImage(src, 0, 0, c.width, c.height);
  return c;
}

const cache = new Map();
// Returns { img, flash, w, h } for a hero, enemy kind+tint, or boss (scaled 2x with accessory).
export function sprite(kind, tint, extra, skinMap) {
  const key = kind + '|' + (tint || '') + '|' + (extra ? JSON.stringify(extra) : '') + '|' + (skinMap ? JSON.stringify(skinMap) : '');
  if (cache.has(key)) return cache.get(key);
  const pal = skinMap || (tint ? TINTS[tint] : {});
  let rows = SPR[kind].slice();
  let img;
  if (extra && (extra.crown || extra.veil || extra.noose || extra.mitre)) {
    const acc = ACCESSORY[extra.crown ? 'crown' : extra.veil ? 'veil' : extra.noose ? 'noose' : 'mitre'];
    const top = Math.max(0, -acc.y);
    const w = rows[0].length, h = rows.length + top;
    const base = grid(rows, pal);
    const c = makeCanvas(w, h), x = c.getContext('2d');
    x.drawImage(base, 0, top);
    x.drawImage(grid(acc.rows, pal), acc.x, acc.y + top);
    img = c;
  } else img = grid(rows, pal);
  if (extra) img = scaled(img, 2);
  const out = { img, flash: silhouette(img, '#ffffff'), shadow: silhouette(img, '#000000'), w: img.width, h: img.height };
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
