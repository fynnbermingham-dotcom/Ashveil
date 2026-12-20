// Backgrounds, painted by code once per zone at twice the scene resolution, then reused every frame.
// Each theme is data: colours plus which pieces of scenery to paint (far layer, landmark, near row, ground, weather).
import { makeCanvas } from './art.js';

export const W = 180, H = 112, GROUND = 99;

const LOWGATE = { sky: ['#0b0e16', '#121725', '#1b2132', '#242b3e'], moon: '#c9c4b0', far: '#191e2b', mid: '#0f121a', win: '#d9a24a', ground: ['#2b2933', '#211f28', '#18161d'], fx: 'rain', fog: '#8c96aa', tower: true };
export const THEMES = {
  lowgate: LOWGATE,
  canal: { sky: ['#08110f', '#0e1b18', '#152822', '#1d352e'], moon: '#b9d6c6', far: '#13211e', mid: '#0b1412', win: '#8fd0a8', ground: ['#24322e', '#1a2421', '#121a18'], fx: 'rain', fog: '#88b0a0', water: true, bridge: true },
  cinder: { sky: ['#120908', '#22110c', '#351a10', '#4a2414'], moon: '#e08a4a', far: '#20110d', mid: '#130a08', win: '#ff9a3a', ground: ['#302622', '#251d1a', '#1a1412'], fx: 'embers', fog: '#c07a50', stacks: true },
  gallows: { sky: ['#0f080a', '#1a0d11', '#261318', '#331a20'], moon: '#b8322a', far: '#190e11', mid: '#0e080a', win: '#c0503a', ground: ['#2a2426', '#1f1a1c', '#161214'], fx: 'ash', fog: '#a07070', gallows: true },
  synod: { sky: ['#110f17', '#1c1925', '#2a2635', '#3a3547'], moon: '#efe6cf', far: '#221e2d', mid: '#15121b', win: '#ecc96a', ground: ['#3a3640', '#2c2832', '#1f1c24'], fx: 'ash', fog: '#d8ccb8', cathedral: true },
  endless: { sky: ['#070406', '#10070a', '#1b0a0f', '#270d14'], moon: '#7c1a1d', far: '#140809', mid: '#0a0405', win: '#b8322a', ground: ['#221a1c', '#191315', '#100c0d'], fx: 'ash', fog: '#7a3a3a', gallows: true, stacks: true },
  // Chapter 2: the harbour
  docks: { near: 'quay', sky: ['#0a0f16', '#111a24', '#1a2633', '#263545'], moon: '#d0d8dc', far: '#16202b', mid: '#0e141b', win: '#e0b060', ground: ['#3a3028', '#2e2620', '#221c17'], groundKind: 'planks', fx: 'rain', fog: '#9aa8b8', water: true, ships: true },
  marsh: { sky: ['#0a1110', '#101c1a', '#182a26', '#223a34'], moon: '#d6e8dc', far: '#142420', mid: '#0b1513', win: '#a8e0c0', ground: ['#2a3430', '#202a26', '#161e1b'], fx: 'rain', fog: '#a0c4b4', water: true, chapel: true },
  hulks: { near: 'quay', sky: ['#0e0f08', '#1a1b0e', '#282a14', '#383a1c'], moon: '#d8dc90', far: '#1c1e10', mid: '#10110a', win: '#c8e070', ground: ['#34301e', '#282518', '#1d1b12'], groundKind: 'planks', fx: 'spores', fog: '#a8b070', water: true, ships: true, wrecked: true },
  foundry: { sky: ['#120a06', '#24120a', '#3a1c0e', '#542a12'], moon: '#ffb060', far: '#22120a', mid: '#140a06', win: '#ffb040', ground: ['#342820', '#281f19', '#1c1612'], fx: 'embers', fog: '#d08a50', stacks: true, tower: true },
  fort: { near: 'quay', sky: ['#080c14', '#0e1520', '#16202e', '#1f2c3e'], moon: '#c8d0e0', far: '#141c28', mid: '#0c1118', win: '#ffd080', ground: ['#30323a', '#25272e', '#1b1c22'], fx: 'rain', fog: '#8a9ab0', water: true, fortWall: true, lighthouse: true },
  // Chapter 3: outside the walls
  road: { sky: ['#140c18', '#2a1624', '#4a2228', '#6e3a2a'], moon: '#f0b080', far: '#2a1a22', mid: '#120c10', win: '#f0a050', ground: ['#3a2e24', '#2e241c', '#221a14'], groundKind: 'dirt', fx: 'leaves', fog: '#b08070', hills: true, near: 'trees', sparse: true },
  forest: { sky: ['#060a08', '#0c140f', '#131f17', '#1a2a1f'], moon: '#c0d0b0', far: '#0f1a13', mid: '#08100b', win: '#c0e080', ground: ['#28261c', '#1f1d16', '#161410'], groundKind: 'dirt', fx: 'leaves', fog: '#7a9a80', forest: true, near: 'trees', hanging: true },
  village: { sky: ['#0a0a14', '#12121f', '#1c1c2e', '#28283e'], moon: '#d8d0b8', far: '#16162a', mid: '#0e0e18', win: '#ffd070', ground: ['#30281e', '#261f18', '#1c1712'], groundKind: 'dirt', fx: 'dust', fog: '#a8a0c0', tower: true, hills: true },
  bogland: { sky: ['#0a0e0c', '#121a16', '#1a2620', '#24342a'], moon: '#c8d8a8', far: '#121c16', mid: '#0a100d', win: '#ecc96a', ground: ['#2a2c20', '#212319', '#181a12'], groundKind: 'dirt', fx: 'rain', fog: '#90a890', water: true, forest: true, near: 'trees', sparse: true },
  granges: { sky: ['#140806', '#2a0e08', '#44160a', '#62200c'], moon: '#ff8040', far: '#260e08', mid: '#140806', win: '#ff8a3a', ground: ['#342418', '#281c13', '#1c140e'], groundKind: 'dirt', fx: 'embers', fog: '#c06a40', hills: true, stacks: true, burnt: true },
  abbeywall: { sky: ['#0e0e14', '#18181f', '#24242e', '#32323e'], moon: '#e0dccc', far: '#1c1c26', mid: '#101016', win: '#ecc96a', ground: ['#34302a', '#29261f', '#1e1c17'], groundKind: 'dirt', fx: 'ash', fog: '#b8b4a8', fortWall: true, cathedral: true },
  abbey: { sky: ['#0c0c12', '#16151e', '#22202c', '#302d3c'], moon: '#f0e8d0', far: '#1e1c28', mid: '#0f0e15', win: '#f4d890', ground: ['#3a3640', '#2c2832', '#1f1c24'], groundKind: 'flags', fx: 'ash', fog: '#d0c8b0', cathedral: true, near: 'crypt', open: true },
  // Chapter 4: the rich city on the hill
  highspire: { sky: ['#080a14', '#0f1322', '#171d33', '#212a46'], moon: '#e8ecf4', far: '#151a2c', mid: '#0d1019', win: '#ffd890', ground: ['#3a3a44', '#2e2e37', '#222229'], groundKind: 'flags', fx: 'snow', fog: '#b8c4e0', spires: true, rich: true },
  velvet: { sky: ['#0e0814', '#1a0e24', '#2a1638', '#3c1f4c'], moon: '#f0d8f0', far: '#1e1028', mid: '#100a16', win: '#ffc0e0', ground: ['#3a3040', '#2e2634', '#221c27'], groundKind: 'flags', fx: 'petals', fog: '#c8a0d0', spires: true, rich: true },
  gardens: { sky: ['#060c10', '#0c161c', '#14222a', '#1e3038'], moon: '#d8f0e8', far: '#10201e', mid: '#081210', win: '#ffd0e0', ground: ['#30342e', '#252923', '#1b1e19'], groundKind: 'flags', fx: 'petals', fog: '#a0c8b8', gardens: true, near: 'hedges' },
  clockspire: { sky: ['#06080f', '#0c101c', '#141a2c', '#1e263e'], moon: '#e0e8f8', far: '#121828', mid: '#0a0d16', win: '#ffe0a0', ground: ['#383a44', '#2c2e37', '#212229'], groundKind: 'flags', fx: 'snow', fog: '#b0bcd8', clock: true, rich: true },
  senate: { sky: ['#0c0a08', '#18140e', '#262016', '#362e20'], moon: '#f4e8c8', far: '#1e1a12', mid: '#100d09', win: '#ffd870', ground: ['#3e3a30', '#322e26', '#25221c'], groundKind: 'flags', fx: 'snow', fog: '#d8ccb0', dome: true, rich: true },
  // Chapter 5: under the city
  ossuary: { cave: true, sky: ['#060506', '#0c0a0c', '#141114', '#1c181c'], moon: '#cfc4ab', far: '#141114', mid: '#0c0a0c', win: '#e8b060', ground: ['#2e2a28', '#24211f', '#1a1817'], groundKind: 'flags', fx: 'dust', fog: '#8a8070', arches: true, near: 'crypt', skulls: true },
  kilns: { cave: true, sky: ['#0a0403', '#160806', '#240e08', '#34140a'], moon: '#ff8040', far: '#1c0a06', mid: '#0e0604', win: '#ff9a3a', ground: ['#302420', '#261c19', '#1b1412'], groundKind: 'flags', fx: 'embers', fog: '#b0603a', stacks: true, near: 'crypt' },
  library: { cave: true, sky: ['#04060a', '#080c14', '#0e1420', '#141c2c'], moon: '#a0c8e8', far: '#0c121c', mid: '#070a10', win: '#8fd0ff', ground: ['#262a30', '#1e2126', '#16181c'], groundKind: 'flags', fx: 'dust', fog: '#7a9ab8', water: true, near: 'shelves' },
  saints: { cave: true, sky: ['#0a0908', '#14120f', '#201d18', '#2e2a22'], moon: '#efe6cf', far: '#1a1814', mid: '#0e0d0b', win: '#ffe0a0', ground: ['#3a3630', '#2e2b26', '#22201c'], groundKind: 'flags', fx: 'dust', fog: '#c8bca0', arches: true, near: 'crypt', skulls: true, statues: true },
  tomb: { cave: true, sky: ['#04050a', '#080a12', '#0e111c', '#141828'], moon: '#a0b0e0', far: '#0c0e18', mid: '#06070c', win: '#a0c0ff', ground: ['#24262e', '#1c1e24', '#15161b'], groundKind: 'flags', fx: 'dust', fog: '#7080b0', arches: true, near: 'crypt' },
  palegate: { cave: true, sky: ['#0c0c10', '#16161c', '#22222a', '#30303a'], moon: '#f4f0f8', far: '#1c1c24', mid: '#0e0e12', win: '#f0f0ff', ground: ['#3a3a42', '#2e2e35', '#222228'], groundKind: 'flags', fx: 'ash', fog: '#d0d0e0', gate: true, near: 'crypt' },
  // Chapter 6: the cathedral inside the earth
  ashcathedral: { near: 'crypt', cave: true, sky: ['#0c0a0a', '#181414', '#261f1f', '#362c2c'], moon: '#efe6cf', far: '#1e1818', mid: '#100c0c', win: '#ffd070', ground: ['#3c3634', '#2f2a28', '#221e1d'], groundKind: 'flags', fx: 'ash', fog: '#d0c0b0', pillars: true, cathedral: true },
  lanternheart: { near: 'pews', cave: true, sky: ['#0e0a04', '#1c1408', '#2c200c', '#3e2e12'], moon: '#ffe0a0', far: '#20180a', mid: '#100c06', win: '#ffd070', ground: ['#3e3628', '#302a20', '#231f18'], groundKind: 'flags', fx: 'embers', fog: '#e0c080', pillars: true, bigLantern: true },
  nave: { cave: true, sky: ['#0a0810', '#14101e', '#1e182e', '#2a2240'], moon: '#e0d8ff', far: '#18142a', mid: '#0c0a14', win: '#d8c8ff', ground: ['#36323e', '#2a2731', '#1f1d24'], groundKind: 'flags', fx: 'dust', fog: '#b0a0d8', pillars: true, near: 'pews' },
  embervault: { near: 'crypt', cave: true, sky: ['#0c0402', '#1a0804', '#2a0e06', '#3c1408'], moon: '#ff7a2a', far: '#1e0a04', mid: '#0e0502', win: '#ffb040', ground: ['#3a241a', '#2c1c15', '#20150f'], groundKind: 'flags', fx: 'embers', fog: '#c0603a', stacks: true, pillars: true },
  throne: { near: 'pews', cave: true, sky: ['#0e0c10', '#1a161e', '#28222e', '#3a3242'], moon: '#ffffff', far: '#201a26', mid: '#100d13', win: '#ff4a3a', ground: ['#3e3a42', '#312d35', '#242128'], groundKind: 'flags', fx: 'ash', fog: '#e0d0e0', pillars: true, throneSeat: true },
};

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => BAYER[(((y % 4) + 4) % 4) * 4 + (((x % 4) + 4) % 4)];
function seeded(seed) { return () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296); }
const K = 2, BW = W * K, BH = H * K, BG = GROUND * K;
function hex(c) { const n = parseInt(c.slice(1, 7), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function mix(a, b, t) { return a.map((v, i) => Math.round(v + (b[i] - v) * t)); }
const css = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
// soft dithered glow disc
function glow(x, cx, cy, rad, col, a, k = 0.6) {
  for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) {
    const dd = Math.hypot(dx, dy);
    if (dd < rad && bay(cx + dx, cy + dy) < (rad - dd) * k * 16 / rad) { x.fillStyle = css(col, a); x.fillRect(cx + dx, cy + dy, 1, 1); }
  }
}

// Returns { img, lamps }: lamps are light points the renderer makes flicker.
export function buildBackground(th, key = '') {
  const c = makeCanvas(BW, BH), x = c.getContext('2d');
  const r = seeded(hashStr(key || th.sky.join('')));
  const sky = th.sky.map(hex), moon = hex(th.moon), win = hex(th.win), far = hex(th.far), mid = hex(th.mid);
  const lamps = [];
  if (th.cave) caveVault(x, th, r, sky, moon);
  else openSky(x, th, r, sky, moon);
  // far layer
  if (th.cave) caveFar(x, th, r, far, win);
  else if (th.hills) hills(x, th, r, far, sky);
  else if (th.forest) farForest(x, r, far, sky);
  else if (th.ships) sea(x, th, r, far, sky, moon);
  else farTown(x, th, r, far, sky, win);
  if (th.forest && th.hills) farForest(x, r, far, sky);
  landmarks(x, th, far, r, win, lamps);
  // near row
  const near = th.near || 'houses';
  if (near === 'houses') {
    let px = -10;
    while (px < BW) {
      const w = 34 + Math.floor(r() * 30), top = 128 + Math.floor(r() * 22);
      house(x, px, top, w, mid, win, r, th);
      if (r() < 0.55) lamps.push([px + Math.floor(w * (0.3 + r() * 0.4)), top + 14 + Math.floor(r() * 8)]);
      px += w + 2 + Math.floor(r() * 8);
    }
  } else if (near === 'trees') trees(x, th, r, mid, lamps, win);
  else if (near === 'crypt') crypt(x, th, r, mid, win, lamps);
  else if (near === 'shelves') shelves(x, th, r, mid, win, lamps);
  else if (near === 'hedges') hedges(x, th, r, mid, win, lamps);
  else if (near === 'pews') pews(x, th, r, mid, win, lamps);
  else if (near === 'quay') quay(x, th, r, mid, win, lamps);
  for (const [lx, ly] of lamps) lantern(x, lx, ly, win);
  // ground
  ground(x, th, r, win);
  // light shafts from the moon or from cracks in the vault
  if (th.cave || th.rich || th.cathedral) shafts(x, th, moon, r);
  // vignette
  const v = x.getImageData(0, 0, BW, BH), vd = v.data;
  for (let y = 0; y < BH; y++) for (let px2 = 0; px2 < BW; px2++) {
    const dx = (px2 - BW / 2) / (BW / 2), dy = (y - BH / 2) / (BH / 2), dd = dx * dx * 0.8 + dy * dy * 0.5;
    if (dd > 0.5) { const k = (y * BW + px2) * 4, f = 1 - Math.min(0.45, (dd - 0.5) * 0.7); vd[k] *= f; vd[k + 1] *= f; vd[k + 2] *= f; }
  }
  x.putImageData(v, 0, 0);
  return { img: c, lamps: lamps.map(([lx, ly]) => [lx / K, ly / K]) };
}

function openSky(x, th, r, sky, moon) {
  const img = x.createImageData(BW, BH), d = img.data;
  for (let y = 0; y < BG; y++) {
    const f = Math.min(sky.length - 1.001, (y / (BG - 20)) * (sky.length - 1)), i = Math.floor(f), t = f - i;
    for (let px = 0; px < BW; px++) {
      let col = (t * 16 > bay(px, y)) ? sky[i + 1] : sky[i];
      const cl = Math.sin(px * 0.018 + Math.sin(y * 0.09) * 2 + y * 0.004) * 0.5 + Math.sin(px * 0.041 - y * 0.05) * 0.5;
      const band = Math.max(0, 1 - Math.abs(y - 46) / 34) * Math.max(0, cl);
      if (band * 16 > bay(px + 2, y + 1) * 1.3) col = mix(col, moon, 0.13);
      const k = (y * BW + px) * 4; d[k] = col[0]; d[k + 1] = col[1]; d[k + 2] = col[2]; d[k + 3] = 255;
    }
  }
  x.putImageData(img, 0, 0);
  for (let i = 0; i < 70; i++) { x.fillStyle = i % 7 ? css(mix(sky[0], moon, 0.35)) : css(moon, 0.9); x.fillRect(Math.floor(r() * BW), Math.floor(r() * 90), 1, 1); }
  const mx = 292, my = 40, mr = 17;
  for (let dy = -34; dy <= 34; dy++) for (let dx = -34; dx <= 34; dx++) {
    const dd = Math.hypot(dx, dy), px = mx + dx, py = my + dy;
    if (dd < mr) {
      const lit = 1 - Math.max(0, (dx + dy) / (mr * 2.4));
      const crater = (Math.hypot(dx + 6, dy + 3) < 4.5 || Math.hypot(dx - 5, dy - 6) < 3.2 || Math.hypot(dx - 2, dy + 9) < 2.4) ? 0.82 : 1;
      x.fillStyle = css(mix([0, 0, 0], moon, Math.min(1, (0.72 + 0.28 * lit) * crater)));
      x.fillRect(px, py, 1, 1);
    } else if (dd < 34 && bay(px, py) < (34 - dd) * 0.5) { x.fillStyle = css(moon, 0.14); x.fillRect(px, py, 1, 1); }
  }
}

// Underground: a rough rock vault with hanging stone, darker at the top, lit from below.
function caveVault(x, th, r, sky, moon) {
  const img = x.createImageData(BW, BH), d = img.data;
  const rev = sky.slice();
  for (let y = 0; y < BG; y++) {
    const f = Math.min(rev.length - 1.001, (y / (BG - 10)) * (rev.length - 1)), i = Math.floor(f), t = f - i;
    for (let px = 0; px < BW; px++) {
      let col = (t * 16 > bay(px, y)) ? rev[i + 1] : rev[i];
      const n = Math.sin(px * 0.07 + Math.sin(y * 0.11) * 3) * Math.sin(y * 0.09 + px * 0.013) + Math.sin(px * 0.23 + y * 0.31) * 0.3;
      if (n > 0.55 && bay(px, y) < 9) col = mix(col, [0, 0, 0], 0.35);
      else if (n < -0.7 && bay(px + 1, y) < 5) col = mix(col, moon, 0.06);
      const k = (y * BW + px) * 4; d[k] = col[0]; d[k + 1] = col[1]; d[k + 2] = col[2]; d[k + 3] = 255;
    }
  }
  x.putImageData(img, 0, 0);
  // hanging stone
  const dark = mix(sky[0], [0, 0, 0], 0.4);
  for (let px = 0; px < BW;) {
    const w = 6 + Math.floor(r() * 14), h = 6 + Math.floor(r() * 30);
    for (let k = 0; k < h; k++) { const ww = Math.max(1, Math.round(w * (1 - k / h))); x.fillStyle = css(dark); x.fillRect(px + Math.round((w - ww) / 2), k, ww, 1); }
    x.fillStyle = css(mix(sky[1], moon, 0.12)); x.fillRect(px + 1, 0, 1, Math.floor(h * 0.6));
    px += w + Math.floor(r() * 10);
  }
  // glints of damp
  for (let i = 0; i < 40; i++) { x.fillStyle = css(moon, 0.25 + r() * 0.3); x.fillRect(Math.floor(r() * BW), Math.floor(r() * 70), 1, 1); }
}

function caveFar(x, th, r, far, win) {
  // distant galleries: rows of arches cut into the rock with faint light behind
  const haze = css(far);
  for (let row = 0; row < 2; row++) {
    const top = 96 + row * 34, h = 40 - row * 4, aw = 18 + row * 6;
    x.fillStyle = css(mix(far, [0, 0, 0], row * 0.25));
    x.fillRect(0, top, BW, BG - top);
    for (let ax = (row * 11) % aw; ax < BW; ax += aw + 6) {
      x.fillStyle = css(mix(far, win, row ? 0.06 : 0.12));
      x.fillRect(ax + 3, top + 8, aw - 6, h - 8);
      for (let k = 0; k < (aw - 6) / 2; k++) x.fillRect(ax + 3 + k, top + 8 - Math.round(Math.sqrt(k * (aw - 6 - k)) * 0.6), aw - 6 - 2 * k, 1);
      if (r() < 0.25) { x.fillStyle = css(win, 0.3); x.fillRect(ax + aw / 2 - 1, top + h - 8, 2, 3); }
    }
  }
  x.fillStyle = haze;
}

function farTown(x, th, r, far, sky, win) {
  const farHaze = mix(far, sky[sky.length - 1], 0.25);
  x.fillStyle = css(farHaze);
  let px = -8;
  while (px < BW) {
    const w = 16 + Math.floor(r() * 26), top = (th.rich ? 84 : 100) + Math.floor(r() * 36);
    x.fillRect(px, top, w, BG - top);
    if (r() < 0.5) for (let k = 0; k < w / 2; k++) x.fillRect(px + k, top - k * 0.8, w - 2 * k, 1);
    if (r() < (th.rich ? 0.6 : 0.3)) { const sx = px + Math.floor(w / 2); x.fillRect(sx - 1, top - 44, 2, 44); x.fillRect(sx - 3, top - 24, 6, 24); x.fillRect(sx, top - 52, 1, 8); }
    for (let wy = top + 8; wy < BG - 14; wy += 9) for (let wx = px + 4; wx < px + w - 4; wx += 7)
      if (r() < (th.rich ? 0.2 : 0.1)) { x.fillStyle = css(win, 0.45); x.fillRect(wx, wy, 2, 3); x.fillStyle = css(farHaze); }
    px += w + Math.floor(r() * 4);
  }
}

// open water to the horizon, with the moon's road on it
function sea(x, th, r, far, sky, moon) {
  const hz = 128;
  x.fillStyle = css(mix(far, sky[sky.length - 1], 0.4)); // far shore
  for (let px = 0; px < BW; px++) { const y = hz - 3 - Math.round(Math.abs(Math.sin(px * 0.02)) * 5 + Math.sin(px * 0.11) * 1.5); x.fillRect(px, y, 1, hz - y); }
  const deep = mix(sky[0], [0, 0, 0], 0.2), lite = mix(sky[2], moon, 0.15);
  for (let y = hz; y < BG; y++) for (let px = 0; px < BW; px++) {
    const t = (y - hz) / (BG - hz);
    let col = bay(px, y) < t * 10 ? deep : mix(deep, sky[1], 0.5);
    if (Math.sin(px * 0.3 + y * 1.7) > 0.93 - t * 0.1) col = lite;
    if (Math.abs(px - 292) < 6 + t * 20 && Math.sin(px * 0.8 + y * 2.3) > 0.2 && bay(px, y) < 10) col = mix(moon, deep, 0.35 + t * 0.4);
    x.fillStyle = css(col); x.fillRect(px, y, 1, 1);
  }
}

function hills(x, th, r, far, sky) {
  for (let layer = 0; layer < 2; layer++) {
    const col = mix(far, sky[sky.length - 1], layer ? 0.05 : 0.35), base = 120 + layer * 26, amp = 14 - layer * 4;
    x.fillStyle = css(col);
    const ph = r() * 6;
    for (let px = 0; px < BW; px++) {
      const y = Math.round(base + Math.sin(px * 0.013 + ph) * amp + Math.sin(px * 0.041 + ph * 2) * amp * 0.3);
      x.fillRect(px, y, 1, BG - y);
    }
    // a few lone trees on the ridge
    for (let i = 0; i < 6; i++) { const tx = Math.floor(r() * BW), ty = Math.round(base + Math.sin(tx * 0.013 + ph) * amp + Math.sin(tx * 0.041 + ph * 2) * amp * 0.3); tree(x, tx, ty, 10 + Math.floor(r() * 10), col, r); }
  }
}

function farForest(x, r, far, sky) {
  for (let layer = 0; layer < 2; layer++) {
    const col = mix(far, sky[sky.length - 1], layer ? 0.05 : 0.3);
    for (let i = 0; i < 26; i++) {
      const tx = Math.floor(r() * BW), base = 150 + layer * 20, h = 36 + Math.floor(r() * 40);
      x.fillStyle = css(col);
      for (let k = 0; k < h; k++) { const w = Math.round((k / h) * (10 + layer * 4)) + 1; x.fillRect(tx - (w >> 1), base - h + k, w, 1); }
      x.fillRect(tx - 1, base, 3, BG - base);
    }
  }
}

// a bare, crooked tree
function tree(x, tx, ty, h, col, r) {
  x.fillStyle = css(col);
  let cx = tx;
  for (let k = 0; k < h; k++) { x.fillRect(Math.round(cx), ty - k, k < h * 0.3 ? 3 : 2, 1); cx += (r() - 0.5) * 0.6; }
  for (let b = 0; b < 4; b++) {
    let bx = cx, by = ty - h * (0.45 + b * 0.13); const dir = b % 2 ? 1 : -1, len = 4 + Math.floor(r() * 6);
    for (let k = 0; k < len; k++) { x.fillRect(Math.round(bx), Math.round(by), 1, 1); bx += dir; by -= 0.6 + r() * 0.4; }
  }
}

function house(x, px, top, w, mid, win, r, th) {
  const wall = mix(mid, [40, 36, 44], 0.15), dark = mix(mid, [0, 0, 0], 0.4), beam = mix(mid, [0, 0, 0], 0.55);
  x.fillStyle = css(wall); x.fillRect(px, top, w, BG - top);
  // brick courses on the lower half, timber frame above
  const split = top + Math.floor((BG - top) * 0.45);
  x.fillStyle = css(dark, 0.6);
  for (let y = split; y < BG; y += 4) { x.fillRect(px, y, w, 1); for (let bx = px + ((y / 4) % 2) * 4; bx < px + w; bx += 8) x.fillRect(bx, y, 1, 4); }
  x.fillStyle = css(beam);
  x.fillRect(px, split, w, 2); x.fillRect(px, top, 2, BG - top); x.fillRect(px + w - 2, top, 2, BG - top);
  for (let bx = px + 10; bx < px + w - 6; bx += 14) { x.fillRect(bx, top, 2, split - top); }
  if (r() < 0.6) for (let bx = px + 10; bx < px + w - 16; bx += 14) for (let k = 0; k < 12 && top + k < split; k++) x.fillRect(bx + k, top + k, 1, 1);
  // roof with tile rows and overhang
  const roofH = 10 + Math.floor(r() * 8);
  for (let k = 0; k < roofH; k++) {
    const inset = Math.floor(k * 1.4);
    x.fillStyle = css(k % 3 === 0 ? mix(beam, [0, 0, 0], 0.3) : beam);
    x.fillRect(px - 3 + inset, top - k, w + 6 - inset * 2, 1);
  }
  if (r() < 0.6) { const cx = px + 6 + Math.floor(r() * (w - 14)); x.fillStyle = css(dark); x.fillRect(cx, top - roofH - 8, 6, roofH + 8); x.fillStyle = css(beam); x.fillRect(cx - 1, top - roofH - 9, 8, 2); }
  // windows: frames, mullions, some lit
  for (let wy = top + 6; wy < split - 8; wy += 16) for (let wx = px + 5; wx < px + w - 9; wx += 14) {
    if (r() < 0.3) continue;
    const lit = r() < 0.35;
    x.fillStyle = css(beam); x.fillRect(wx - 1, wy - 1, 8, 11);
    x.fillStyle = lit ? css(win, 0.85) : css(mix(mid, [10, 10, 16], 0.6)); x.fillRect(wx, wy, 6, 9);
    x.fillStyle = css(beam); x.fillRect(wx + 3, wy, 1, 9); x.fillRect(wx, wy + 4, 6, 1);
    if (lit) { x.fillStyle = css(win, 0.12); x.fillRect(wx - 3, wy - 3, 12, 15); }
    else if (r() < 0.4) { x.fillStyle = css(dark); x.fillRect(wx - 4, wy, 3, 9); x.fillRect(wx + 7, wy, 3, 9); }
  }
  // a door
  if (r() < 0.5) { const dx = px + 6 + Math.floor(r() * (w - 18)); x.fillStyle = css(beam); x.fillRect(dx - 1, BG - 22, 12, 22); x.fillStyle = css(mix(beam, [60, 40, 30], 0.3)); x.fillRect(dx, BG - 21, 10, 21); x.fillStyle = css(win, 0.7); x.fillRect(dx + 8, BG - 11, 1, 1); }
  // Synod banner: bone cloth with a red eye
  if (r() < 0.22) {
    const bx = px + Math.floor(w / 2) - 5, by = top + 4;
    x.fillStyle = '#b9b09a'; x.fillRect(bx, by, 10, 22); for (let k = 0; k < 4; k++) x.fillRect(bx + k, by + 22 + k, 10 - 2 * k, 1);
    x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(bx + 7, by, 3, 22);
    x.fillStyle = '#8a1c1c'; x.fillRect(bx + 2, by + 9, 6, 3); x.fillRect(bx + 3, by + 8, 4, 5); x.fillStyle = '#1a0f10'; x.fillRect(bx + 4, by + 10, 2, 1);
  } else if (r() < 0.2) { // hanging shop sign
    const sx = px + w - 4, sy = split - 14;
    x.fillStyle = css(beam); x.fillRect(sx, sy, 12, 2); x.fillRect(sx + 3, sy + 2, 1, 3); x.fillRect(sx + 10, sy + 2, 1, 3);
    x.fillStyle = css(mix(beam, [90, 60, 40], 0.4)); x.fillRect(sx + 1, sy + 5, 12, 8); x.fillStyle = css(win, 0.5); x.fillRect(sx + 4, sy + 8, 6, 2);
  }
}

function lantern(x, lx, ly, win) {
  for (let dy = -16; dy <= 16; dy++) for (let dx = -16; dx <= 16; dx++) {
    const dd = Math.hypot(dx, dy);
    if (dd < 16 && bay(lx + dx, ly + dy) < (16 - dd) * 0.7) { x.fillStyle = css(win, 0.16); x.fillRect(lx + dx, ly + dy, 1, 1); }
  }
  x.fillStyle = '#0c0a0f'; x.fillRect(lx - 6, ly - 8, 7, 1); x.fillRect(lx, ly - 8, 1, 4);
  x.fillRect(lx - 3, ly - 4, 7, 1); x.fillRect(lx - 3, ly + 4, 7, 2); x.fillRect(lx - 3, ly - 3, 1, 7); x.fillRect(lx + 3, ly - 3, 1, 7);
  x.fillStyle = css(win); x.fillRect(lx - 2, ly - 3, 5, 7); x.fillStyle = 'rgba(255,255,230,0.8)'; x.fillRect(lx, ly - 1, 1, 3);
}

function landmarks(x, th, far, r, win, lamps) {
  x.fillStyle = css(far);
  if (th.tower) { // the Synod's ash-lantern tower
    const tx = 192;
    x.fillRect(tx, 52, 18, BG - 52); x.fillRect(tx - 4, 68, 26, 5); x.fillRect(tx - 2, 44, 22, 8);
    for (let k = 0; k < 12; k++) x.fillRect(tx + k * 0.6, 44 - k, 18 - k * 1.2, 1);
    for (let wy = 80; wy < BG - 30; wy += 18) { x.fillStyle = 'rgba(220,170,90,0.35)'; x.fillRect(tx + 8, wy, 2, 5); x.fillStyle = css(far); }
    for (let dy = -20; dy <= 20; dy++) for (let dx = -20; dx <= 20; dx++) {
      const dd = Math.hypot(dx, dy);
      if (dd < 20 && bay(tx + 9 + dx, 48 + dy) < (20 - dd) * 0.55) { x.fillStyle = 'rgba(232,184,96,0.2)'; x.fillRect(tx + 9 + dx, 48 + dy, 1, 1); }
    }
    x.fillStyle = '#e8b860'; x.fillRect(tx + 6, 46, 6, 4); x.fillStyle = '#fff0c0'; x.fillRect(tx + 8, 47, 2, 2);
  }
  if (th.bridge) {
    for (let px = 40; px < 240; px++) { const yy = 116 + Math.round(Math.pow((px - 140) / 100, 2) * 24); x.fillRect(px, yy, 1, 7); if (px % 6 === 0) x.fillRect(px, yy - 4, 1, 4); }
    x.fillRect(44, 140, 12, BG - 140); x.fillRect(224, 140, 12, BG - 140); x.fillRect(132, 116, 16, BG - 116);
    x.fillStyle = css(hex(th.sky[2])); x.fillRect(176, 100, 12, 28);
  }
  if (th.stacks) {
    [[80, 48, 10], [104, 68, 8], [236, 36, 12]].forEach(([sx, top, w]) => {
      x.fillStyle = css(far); x.fillRect(sx, top, w, BG - top); x.fillRect(sx - 2, top, w + 4, 3);
      for (let y = top + 6; y < BG; y += 6) { x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(sx, y, w, 1); }
      x.fillStyle = 'rgba(255,122,42,0.7)'; x.fillRect(sx, top - 1, w, 1);
      for (let k = 1; k < 14; k++) { x.fillStyle = `rgba(138,122,112,${0.16 - k * 0.009})`; x.fillRect(sx + Math.round(Math.sin(k * 0.8) * 4), top - 3 - k * 4, w - 1 + k, 4); }
    });
  }
  if (th.gallows) {
    x.fillStyle = css(far);
    x.fillRect(150, 88, 120, 6); // platform hill
    x.fillRect(168, 100, 4, BG - 100); x.fillRect(168, 100, 40, 4); x.fillRect(172, 108, 8, 2); x.fillRect(174, 106, 2, 6);
    x.fillStyle = '#3a2f2a'; x.fillRect(202, 104, 1, 18); x.fillStyle = css(far); x.fillRect(198, 122, 9, 12); x.fillRect(199, 118, 7, 4);
    x.fillRect(230, 104, 3, BG - 104); x.fillRect(222, 104, 26, 3);
    for (let i = 0; i < 6; i++) { x.fillRect(120 + i * 30, 168 - (i % 2) * 4, 2, 10); x.fillRect(116 + i * 30, 172 - (i % 2) * 4, 10, 2); } // grave crosses
  }
  if (th.cathedral) {
    x.fillStyle = css(far);
    x.fillRect(128, 60, 104, BG - 60);
    for (let k = 0; k < 52; k++) x.fillRect(128 + k, 60 - k * 0.6, 104 - 2 * k, 1);
    x.fillRect(120, 28, 16, BG - 28); x.fillRect(224, 28, 16, BG - 28);
    for (let k = 0; k < 8; k++) { x.fillRect(120 + k, 28 - k * 3, 16 - 2 * k, 3); x.fillRect(224 + k, 28 - k * 3, 16 - 2 * k, 3); }
    for (let k = 0; k < 4; k++) { x.fillStyle = 'rgba(236,201,106,0.3)'; x.fillRect(126, 50 + k * 26, 4, 10); x.fillRect(230, 50 + k * 26, 4, 10); }
    x.fillStyle = 'rgba(236,201,106,0.6)';
    for (let a = 0; a < 24; a++) x.fillRect(180 + Math.round(Math.cos(a / 24 * 6.283) * 11), 92 + Math.round(Math.sin(a / 24 * 6.283) * 11), 1, 1);
    for (let a = 0; a < 8; a++) { const ang = a / 8 * 6.283; for (let t = 2; t < 10; t++) x.fillRect(180 + Math.round(Math.cos(ang) * t), 92 + Math.round(Math.sin(ang) * t), 1, 1); }
    x.fillStyle = 'rgba(184,50,42,0.6)'; x.fillRect(178, 90, 5, 5);
    x.fillStyle = css(far); x.fillRect(170, BG - 40, 20, 40); x.fillStyle = 'rgba(236,201,106,0.25)'; x.fillRect(173, BG - 36, 14, 36);
  }
  if (th.ships) { // masts and furled sails along the waterline
    for (let i = 0; i < 4; i++) {
      const sx = 10 + i * 92 + Math.floor(r() * 20), wl = 136 + (i % 2) * 10, len = 56 + Math.floor(r() * 20);
      const hull = mix(far, [0, 0, 0], 0.55);
      x.fillStyle = css(hull);
      for (let k = 0; k < 12; k++) x.fillRect(sx + k, wl + k * 0.6, len - k * 2, 1); // hull
      x.fillRect(sx - 6, wl - 4, 10, 5); x.fillRect(sx + len - 6, wl - 2, 8, 3);
      const masts = th.wrecked ? 1 : 2;
      for (let m = 0; m < masts; m++) {
        const mx = sx + 18 + m * 26, mh = th.wrecked ? 40 : 70 + Math.floor(r() * 16), lean = th.wrecked ? 0.35 : 0;
        for (let k = 0; k < mh; k++) x.fillRect(Math.round(mx + k * lean), wl - k, 2, 1);
        if (!th.wrecked) for (let yard = 0; yard < 3; yard++) {
          const yy = wl - mh + 10 + yard * 20, yw = 22 - yard * 3;
          x.fillRect(mx - yw / 2, yy, yw, 2);
          x.fillStyle = css(mix(hull, [200, 190, 170], 0.18)); x.fillRect(mx - yw / 2 + 2, yy + 2, yw - 4, 3); x.fillStyle = css(hull);
        }
        for (let k = 0; k < 30; k++) x.fillRect(Math.round(mx + k * 0.9), wl - mh + Math.round(k * 2.2), 1, 1); // rigging
      }
      if (r() < 0.7) { x.fillStyle = css(win, 0.8); x.fillRect(sx + len - 10, wl + 2, 2, 2); lamps.push([sx + len - 9, wl + 3]); }
    }
  }
  if (th.chapel) { // a salt-white chapel on stilts out in the marsh
    const cx = 210; x.fillStyle = css(far);
    x.fillRect(cx, 112, 50, 40); for (let k = 0; k < 26; k++) x.fillRect(cx + k, 112 - k * 0.8, 50 - 2 * k, 1);
    x.fillRect(cx + 21, 70, 8, 30); for (let k = 0; k < 6; k++) x.fillRect(cx + 21 + k * 0.7, 70 - k * 2, 8 - k * 1.4, 2);
    for (let k = 0; k < 5; k++) x.fillRect(cx + 4 + k * 11, 152, 2, 30);
    x.fillStyle = css(win, 0.5); x.fillRect(cx + 23, 82, 4, 6); x.fillRect(cx + 10, 124, 4, 7); x.fillRect(cx + 36, 124, 4, 7);
  }
  if (th.fortWall) { // crenellated wall with a gatehouse
    x.fillStyle = css(far);
    x.fillRect(0, 128, BW, BG - 128);
    for (let px = 0; px < BW; px += 12) x.fillRect(px, 122, 7, 6);
    x.fillRect(150, 96, 60, 40); for (let px = 150; px < 210; px += 10) x.fillRect(px, 90, 6, 6);
    x.fillStyle = css(mix(far, [0, 0, 0], 0.4)); x.fillRect(168, 118, 24, 30); for (let k = 0; k < 12; k++) x.fillRect(168 + k, 118 - Math.round(Math.sqrt(k * (24 - k)) * 0.7), 24 - 2 * k, 1);
    x.fillStyle = css(win, 0.45); x.fillRect(160, 106, 3, 5); x.fillRect(197, 106, 3, 5);
  }
  if (th.lighthouse) {
    const lx = 300; x.fillStyle = css(far);
    for (let k = 0; k < 90; k++) x.fillRect(lx - 7 + k * 0.05, 60 + k, 14 - k * 0.1 + k * 0.12, 1);
    x.fillRect(lx - 9, 52, 18, 8); x.fillRect(lx - 5, 44, 10, 8);
    for (let a = 0; a < 70; a++) { x.fillStyle = `rgba(255,230,160,${0.16 - a * 0.002})`; x.fillRect(lx - 8 - a * 2, 47 - Math.round(a * 0.35), a * 2 < 40 ? 2 : 3, 2 + Math.floor(a / 6)); }
    glow(x, lx, 48, 14, [255, 230, 160], 0.3);
    x.fillStyle = '#fff0c0'; x.fillRect(lx - 2, 46, 4, 4);
  }
  if (th.hanging) { // ropes swinging from the branches overhead
    for (let i = 0; i < 5; i++) { const hx = 40 + i * 70 + Math.floor(r() * 20), len = 20 + Math.floor(r() * 26); x.fillStyle = '#2a2420'; x.fillRect(hx, 0, 1, len); x.fillRect(hx - 2, len, 5, 1); x.fillRect(hx - 2, len, 1, 5); x.fillRect(hx + 2, len, 1, 5); x.fillRect(hx - 1, len + 5, 3, 1); }
    x.fillStyle = css(mix(far, [0, 0, 0], 0.5)); for (let px = 0; px < BW; px++) { const yy = Math.round(4 + Math.sin(px * 0.05) * 4 + Math.sin(px * 0.17) * 2); x.fillRect(px, 0, 1, yy); }
  }
  if (th.burnt) { // fire glow on the horizon
    for (let px = 0; px < BW; px++) for (let y = 150; y < 175; y++) if (bay(px, y) < (y - 150) * 0.5 * (0.6 + 0.4 * Math.sin(px * 0.05))) { x.fillStyle = 'rgba(255,110,40,0.18)'; x.fillRect(px, y, 1, 1); }
  }
  if (th.spires) { // the noble towers of Highspire, gold-tipped
    for (let i = 0; i < 5; i++) {
      const sx = 40 + i * 70 + Math.floor(r() * 20), top = 30 + Math.floor(r() * 30), w = 10 + Math.floor(r() * 6);
      x.fillStyle = css(far); x.fillRect(sx, top + 20, w, BG - top - 20);
      for (let k = 0; k < 24; k++) x.fillRect(sx + k * w / 48, top + 20 - k, w - k * w / 24, 1);
      x.fillStyle = css(win, 0.9); x.fillRect(sx + w / 2 - 1, top - 6, 2, 3);
      for (let wy = top + 30; wy < 150; wy += 14) if (r() < 0.5) { x.fillStyle = css(win, 0.5); x.fillRect(sx + w / 2 - 1, wy, 2, 4); }
      x.fillStyle = css(far);
    }
    for (let px = 0; px < BW; px += 2) { x.fillStyle = 'rgba(255,255,255,0.05)'; x.fillRect(px, 180 + Math.round(Math.sin(px * 0.1) * 2), 2, 1); }
  }
  if (th.clock) { // the great clock spire
    const cx = 190; x.fillStyle = css(far);
    x.fillRect(cx - 18, 40, 36, BG - 40); for (let k = 0; k < 20; k++) x.fillRect(cx - 18 + k, 40 - k * 1.4, 36 - 2 * k, 2);
    const fy = 72;
    for (let dy = -14; dy <= 14; dy++) for (let dx = -14; dx <= 14; dx++) { const dd = Math.hypot(dx, dy); if (dd < 14) { x.fillStyle = dd > 12.5 ? css(mix(far, [0, 0, 0], 0.4)) : 'rgba(240,220,160,0.55)'; x.fillRect(cx + dx, fy + dy, 1, 1); } }
    x.fillStyle = '#1a1410'; for (let k = 0; k < 10; k++) x.fillRect(cx, fy - k, 1, 1); for (let k = 0; k < 7; k++) x.fillRect(cx + k, fy, 1, 1);
    for (let a = 0; a < 12; a++) x.fillRect(cx + Math.round(Math.cos(a / 12 * 6.283) * 11), fy + Math.round(Math.sin(a / 12 * 6.283) * 11), 1, 1);
    glow(x, cx, fy, 26, [240, 220, 160], 0.12);
  }
  if (th.dome) { // the Senate's dome
    const cx = 180; x.fillStyle = css(far);
    x.fillRect(cx - 70, 110, 140, BG - 110);
    for (let k = 0; k < 40; k++) { const w = Math.round(Math.sqrt(1 - Math.pow(k / 40, 2)) * 56); x.fillRect(cx - w, 110 - k, w * 2, 1); }
    x.fillRect(cx - 2, 60, 4, 12);
    for (let i = 0; i < 9; i++) { x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(cx - 64 + i * 16, 118, 6, 60); x.fillStyle = 'rgba(255,230,160,0.12)'; x.fillRect(cx - 63 + i * 16, 118, 1, 60); }
    x.fillStyle = css(win, 0.8); x.fillRect(cx - 2, 56, 4, 4);
  }
  if (th.gardens) { // terraces and arches of the hanging gardens
    for (let i = 0; i < 4; i++) {
      const gx = 20 + i * 90, gy = 110 + (i % 2) * 14;
      x.fillStyle = css(far); x.fillRect(gx, gy, 70, BG - gy);
      x.fillStyle = css(mix(far, [40, 90, 50], 0.35));
      for (let k = 0; k < 70; k += 3) x.fillRect(gx + k, gy - 2 - Math.floor(r() * 4), 3, 6);
      for (let k = 0; k < 6; k++) { x.fillRect(gx + 4 + k * 12, gy + 4, 2, 10 + Math.floor(r() * 18)); }
      x.fillStyle = 'rgba(255,170,200,0.5)'; for (let k = 0; k < 8; k++) x.fillRect(gx + Math.floor(r() * 70), gy - 3 + Math.floor(r() * 6), 1, 1);
    }
  }
  if (th.statues) { // saints carved in the rock
    for (let i = 0; i < 3; i++) {
      const sx = 60 + i * 120; x.fillStyle = css(mix(far, [255, 240, 210], 0.08));
      x.fillRect(sx - 8, 150, 16, 30); x.fillRect(sx - 5, 130, 10, 20); x.fillRect(sx - 4, 122, 8, 8);
      x.fillRect(sx - 12, 180, 24, 6); x.fillStyle = 'rgba(255,224,160,0.4)'; for (let a = 0; a < 16; a++) x.fillRect(sx + Math.round(Math.cos(a / 16 * 6.283) * 7), 124 + Math.round(Math.sin(a / 16 * 6.283) * 7), 1, 1);
    }
  }
  if (th.gate) { // the Pale Gate: a vast pale archway
    const cx = 200; x.fillStyle = css(mix(far, [255, 255, 255], 0.1));
    x.fillRect(cx - 60, 50, 22, BG - 50); x.fillRect(cx + 38, 50, 22, BG - 50);
    for (let k = 0; k < 50; k++) { const w = Math.round(Math.sqrt(Math.max(0, 1 - Math.pow((k - 49) / 50, 2))) * 60); x.fillRect(cx - w, 50 + 50 - k - 50, 2, 1); }
    for (let a = 0; a <= 60; a++) { const ang = Math.PI * a / 60; x.fillRect(cx - Math.round(Math.cos(ang) * 50) - 2, 54 - Math.round(Math.sin(ang) * 40), 5, 5); }
    for (let px = cx - 38; px < cx + 38; px++) for (let y = 60; y < BG; y++) if (bay(px, y) < 3) { x.fillStyle = 'rgba(240,240,255,0.12)'; x.fillRect(px, y, 1, 1); }
  }
  if (th.pillars) { // giant columns of the cathedral under the earth
    for (let i = 0; i < 4; i++) {
      const px = 20 + i * 100, w = 22;
      x.fillStyle = css(mix(far, [0, 0, 0], 0.2)); x.fillRect(px, 0, w, BG);
      x.fillStyle = css(mix(far, [255, 240, 220], 0.08)); x.fillRect(px + 2, 0, 2, BG); x.fillRect(px + 9, 0, 1, BG);
      x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(px + w - 5, 0, 5, BG);
      x.fillStyle = css(mix(far, [0, 0, 0], 0.35)); x.fillRect(px - 4, BG - 12, w + 8, 12); x.fillRect(px - 3, 30, w + 6, 6);
    }
  }
  if (th.bigLantern) { // the first lantern, still burning
    const cx = 200, cy = 70;
    glow(x, cx, cy, 60, [255, 210, 120], 0.12, 0.8); glow(x, cx, cy, 30, [255, 230, 160], 0.2);
    x.fillStyle = '#1a140c'; x.fillRect(cx - 1, 0, 2, cy - 20); x.fillRect(cx - 16, cy - 20, 32, 4); x.fillRect(cx - 14, cy + 20, 28, 5);
    x.fillRect(cx - 14, cy - 16, 3, 36); x.fillRect(cx + 11, cy - 16, 3, 36);
    x.fillStyle = '#ffd070'; x.fillRect(cx - 11, cy - 16, 22, 36); x.fillStyle = '#fff4d0'; x.fillRect(cx - 4, cy - 6, 8, 16);
    x.fillStyle = '#1a140c'; x.fillRect(cx - 1, cy - 16, 2, 36); x.fillRect(cx - 11, cy + 2, 22, 2);
  }
  if (th.throneSeat) { // the empty throne with its red eye
    const cx = 200; x.fillStyle = css(mix(far, [255, 255, 255], 0.12));
    x.fillRect(cx - 30, 150, 60, 30); for (let k = 0; k < 4; k++) x.fillRect(cx - 40 - k * 6, 172 + k * 6, 80 + k * 12, 6);
    x.fillRect(cx - 22, 70, 44, 80); for (let k = 0; k < 16; k++) x.fillRect(cx - 22 + k, 70 - k * 2, 44 - 2 * k, 2);
    x.fillStyle = css(mix(far, [0, 0, 0], 0.4)); x.fillRect(cx - 14, 100, 28, 50);
    glow(x, cx, 82, 20, [255, 60, 50], 0.25); x.fillStyle = '#ff4a3a'; x.fillRect(cx - 5, 80, 10, 4); x.fillStyle = '#1a0808'; x.fillRect(cx - 1, 80, 2, 4);
  }
}

// ---------- near rows ----------
function trees(x, th, r, mid, lamps, win) {
  const col = mix(mid, [58, 50, 40], 0.35), dark = mix(mid, [0, 0, 0], 0.5);
  let px = -6;
  while (px < BW) {
    const w = 8 + Math.floor(r() * 8), h = 70 + Math.floor(r() * 60);
    // trunk with bark lines and roots
    x.fillStyle = css(col); x.fillRect(px, BG - h, w, h);
    for (let k = 0; k < 6; k++) x.fillRect(px - k, BG - 6 + k, w + 2 * k, 1);
    x.fillStyle = css(dark); for (let y = BG - h; y < BG; y += 3) if (r() < 0.6) x.fillRect(px + 1 + Math.floor(r() * (w - 2)), y, 1, 2 + Math.floor(r() * 4));
    x.fillStyle = css(mix(col, [255, 255, 255], 0.08)); x.fillRect(px + 1, BG - h, 1, h);
    // branches
    x.fillStyle = css(col);
    for (let b = 0; b < 5; b++) {
      let bx = px + w / 2, by = BG - h + b * 10; const dir = b % 2 ? 1 : -1, len = 14 + Math.floor(r() * 20);
      for (let k = 0; k < len; k++) { x.fillRect(Math.round(bx), Math.round(by), k < 6 ? 2 : 1, 1); bx += dir * (0.9 + r() * 0.3); by -= 0.5 + r() * 0.6; }
    }
    if (th.sparse && r() < 0.5) { lamps.push([px + w + 6, BG - 40 - Math.floor(r() * 20)]); }
    px += w + (th.sparse ? 40 : 16) + Math.floor(r() * 30);
  }
  // low fence
  x.fillStyle = css(dark);
  for (let fx = 0; fx < BW; fx += 9) { x.fillRect(fx, BG - 18 + (fx % 3), 2, 18); }
  x.fillRect(0, BG - 14, BW, 1); x.fillRect(0, BG - 8, BW, 1);
}

function crypt(x, th, r, mid, win, lamps) {
  const wall = mix(mid, [60, 56, 52], 0.18), dark = mix(mid, [0, 0, 0], 0.5), lite = mix(wall, [255, 245, 220], 0.1);
  const top = 120;
  x.fillStyle = css(wall); x.fillRect(0, top, BW, BG - top);
  // ashlar courses
  x.fillStyle = css(dark, 0.6);
  for (let y = top; y < BG; y += 8) { x.fillRect(0, y, BW, 1); for (let bx = ((y / 8) % 2) * 9; bx < BW; bx += 18) x.fillRect(bx, y, 1, 8); }
  x.fillStyle = css(lite); x.fillRect(0, top, BW, 2);
  // niches with skulls, or shelves of urns, between pillars
  for (let nx = 6; nx < BW - 20; nx += 44) {
    x.fillStyle = css(dark); x.fillRect(nx + 6, top + 18, 24, 34);
    for (let k = 0; k < 12; k++) x.fillRect(nx + 6 + k, top + 18 - Math.round(Math.sqrt(k * (24 - k)) * 0.5), 24 - 2 * k, 1);
    if (th.skulls) for (let row = 0; row < 3; row++) for (let sx = 0; sx < 3; sx++) {
      const kx = nx + 9 + sx * 7, ky = top + 26 + row * 9;
      x.fillStyle = '#b8ad94'; x.fillRect(kx, ky, 5, 4); x.fillRect(kx + 1, ky + 4, 3, 1);
      x.fillStyle = '#1a1614'; x.fillRect(kx + 1, ky + 1, 1, 1); x.fillRect(kx + 3, ky + 1, 1, 1);
    } else { x.fillStyle = css(win, 0.35); x.fillRect(nx + 16, top + 34, 4, 6); lamps.push([nx + 18, top + 30]); }
    // pillar
    x.fillStyle = css(mix(wall, [0, 0, 0], 0.2)); x.fillRect(nx + 36, top - 4, 8, BG - top + 4);
    x.fillStyle = css(lite); x.fillRect(nx + 37, top - 4, 1, BG - top + 4); x.fillRect(nx + 34, top - 6, 12, 2);
  }
  if (r() < 2) lamps.push([60 + Math.floor(r() * 240), top + 10]);
}

function shelves(x, th, r, mid, win, lamps) {
  const wood = mix(mid, [70, 50, 30], 0.35), dark = mix(mid, [0, 0, 0], 0.5);
  const top = 110;
  x.fillStyle = css(wood); x.fillRect(0, top, BW, BG - top);
  for (let y = top + 4; y < BG - 6; y += 16) {
    x.fillStyle = css(dark); x.fillRect(0, y, BW, 14);
    for (let bx = 0; bx < BW;) {
      const bw = 2 + Math.floor(r() * 3), bh = 8 + Math.floor(r() * 5);
      const hue = [[90, 30, 30], [40, 60, 90], [70, 60, 30], [40, 70, 50], [80, 70, 60]][Math.floor(r() * 5)];
      x.fillStyle = css(mix(hue, mid, 0.35)); x.fillRect(bx, y + 14 - bh, bw, bh);
      x.fillStyle = 'rgba(255,230,160,0.25)'; x.fillRect(bx, y + 16 - bh, bw, 1);
      bx += bw + (r() < 0.1 ? 6 : 0);
    }
    x.fillStyle = css(wood); x.fillRect(0, y + 14, BW, 2);
  }
  for (let px = 0; px < BW; px += 60) { x.fillStyle = css(mix(wood, [0, 0, 0], 0.3)); x.fillRect(px, top, 4, BG - top); }
  for (let i = 0; i < 4; i++) lamps.push([30 + i * 90 + Math.floor(r() * 20), top + 6]);
}

function hedges(x, th, r, mid, win, lamps) {
  const leaf = mix(mid, [30, 70, 40], 0.4), dark = mix(leaf, [0, 0, 0], 0.4), lite = mix(leaf, [180, 230, 170], 0.15);
  for (let px = -10; px < BW; px += 50) {
    const w = 40, top = 140 + Math.floor(r() * 10);
    x.fillStyle = css(leaf); x.fillRect(px, top, w, BG - top);
    for (let k = 0; k < 8; k++) x.fillRect(px + k, top - Math.round(Math.sqrt(k * (16 - k))), w - 2 * k, 1);
    for (let i = 0; i < 60; i++) { const lx = px + Math.floor(r() * w), ly = top + Math.floor(r() * (BG - top)); x.fillStyle = css(r() < 0.5 ? dark : lite); x.fillRect(lx, ly, 2, 1); }
    if (r() < 0.5) { x.fillStyle = 'rgba(255,150,190,0.8)'; for (let i = 0; i < 6; i++) x.fillRect(px + Math.floor(r() * w), top + Math.floor(r() * 20), 2, 2); }
    // topiary ball on a stem
    if (r() < 0.5) { const tx = px + w + 5; x.fillStyle = css(dark); x.fillRect(tx, BG - 40, 2, 40); x.fillStyle = css(leaf); for (let dy = -9; dy <= 9; dy++) { const ww = Math.round(Math.sqrt(81 - dy * dy)); x.fillRect(tx + 1 - ww, BG - 50 + dy, ww * 2, 1); } }
  }
  for (let i = 0; i < 3; i++) lamps.push([40 + i * 120, 128]);
}

function pews(x, th, r, mid, win, lamps) {
  const wood = mix(mid, [60, 40, 30], 0.35), dark = mix(wood, [0, 0, 0], 0.5);
  for (let row = 0; row < 2; row++) {
    const y = 160 + row * 16;
    for (let px = -4 + row * 6; px < BW; px += 46) {
      x.fillStyle = css(dark); x.fillRect(px, y - 10, 40, 4); x.fillRect(px, y, 40, 5); x.fillRect(px + 2, y + 5, 2, BG - y - 5); x.fillRect(px + 36, y + 5, 2, BG - y - 5);
      x.fillStyle = css(wood); x.fillRect(px, y - 10, 40, 1); x.fillRect(px, y, 40, 1);
      // sleeping bishops: pale hooded heads above the backrests
      for (let h = 0; h < 3; h++) if (r() < 0.6) { const hx = px + 6 + h * 12; x.fillStyle = '#c8c0b0'; x.fillRect(hx, y - 16, 6, 6); x.fillRect(hx + 1, y - 18, 4, 2); x.fillStyle = '#6a6458'; x.fillRect(hx + 2, y - 13, 2, 1); }
    }
  }
  for (let i = 0; i < 4; i++) lamps.push([20 + i * 100, 130]);
}

// a harbour edge: low sea wall, crates, barrels, bollards and coiled rope, so the ships behind stay visible
function quay(x, th, r, mid, win, lamps) {
  const wood = mix(mid, [90, 64, 40], 0.4), wdark = mix(wood, [0, 0, 0], 0.45), wlite = mix(wood, [255, 230, 190], 0.15);
  const stone = mix(mid, [70, 70, 76], 0.3);
  x.fillStyle = css(stone); x.fillRect(0, BG - 20, BW, 20);
  x.fillStyle = css(mix(stone, [0, 0, 0], 0.35)); for (let y = BG - 20; y < BG; y += 5) { x.fillRect(0, y, BW, 1); for (let bx = ((y / 5) % 2) * 6; bx < BW; bx += 12) x.fillRect(bx, y, 1, 5); }
  x.fillStyle = css(mix(stone, [255, 255, 255], 0.1)); x.fillRect(0, BG - 20, BW, 1);
  let px = 4;
  while (px < BW - 10) {
    const pick = r();
    if (pick < 0.35) { // stacked crates
      const n = 1 + Math.floor(r() * 3);
      for (let k = 0; k < n; k++) {
        const cw = 16, cy = BG - 20 - (k + 1) * 14, cx = px + (k % 2) * 4;
        x.fillStyle = css(wood); x.fillRect(cx, cy, cw, 14); x.fillStyle = css(wdark); x.fillRect(cx, cy, cw, 1); x.fillRect(cx, cy + 13, cw, 1); x.fillRect(cx, cy, 1, 14); x.fillRect(cx + cw - 1, cy, 1, 14);
        for (let d = 0; d < 12; d++) x.fillRect(cx + 2 + d, cy + 1 + d, 1, 1);
        x.fillStyle = css(wlite); x.fillRect(cx + 1, cy + 1, cw - 2, 1);
      }
      px += 24 + Math.floor(r() * 10);
    } else if (pick < 0.6) { // barrels
      for (let k = 0; k < 2; k++) {
        const bx = px + k * 11, by = BG - 34;
        x.fillStyle = css(wood); x.fillRect(bx, by, 10, 14); x.fillRect(bx - 1, by + 2, 12, 10);
        x.fillStyle = css(wdark); x.fillRect(bx - 1, by + 3, 12, 1); x.fillRect(bx - 1, by + 10, 12, 1);
        x.fillStyle = css(wlite); x.fillRect(bx + 2, by + 1, 1, 12);
      }
      px += 30;
    } else if (pick < 0.8) { // bollard with rope
      x.fillStyle = '#1a1a1e'; x.fillRect(px, BG - 30, 7, 10); x.fillRect(px - 1, BG - 32, 9, 3);
      x.fillStyle = 'rgba(255,255,255,0.15)'; x.fillRect(px + 1, BG - 30, 1, 10);
      x.fillStyle = '#7a6440'; for (let k = 0; k < 14; k++) x.fillRect(px + 7 + k, BG - 26 + Math.round(Math.sin(k / 14 * Math.PI) * 4), 1, 1);
      px += 28;
    } else { // lamp post
      x.fillStyle = '#141216'; x.fillRect(px + 2, BG - 60, 2, 40); x.fillRect(px - 1, BG - 22, 8, 2);
      lamps.push([px + 3, BG - 64]);
      px += 30;
    }
  }
}

// ---------- ground ----------
function ground(x, th, r, win) {
  const kind = th.groundKind || 'cobbles';
  const [g1, g2, g3] = th.ground.map(hex);
  x.fillStyle = css(g3); x.fillRect(0, BG - 6, BW, BH - BG + 6);
  x.fillStyle = css(mix(g1, [255, 255, 255], 0.08)); x.fillRect(0, BG - 6, BW, 2);
  x.fillStyle = css(mix(g3, [0, 0, 0], 0.4)); x.fillRect(0, BG - 4, BW, 2);
  if (th.water && !th.cave) { x.fillStyle = css(mix(hex(th.sky[0]), [0, 0, 0], 0.3)); x.fillRect(0, BG - 4, BW, 4); x.fillStyle = css(mix(hex(th.moon), hex(th.sky[2]), 0.7)); for (let i = 0; i < 36; i++) x.fillRect(Math.floor(r() * BW), BG - 3 + Math.floor(r() * 3), 4 + Math.floor(r() * 8), 1); }
  if (kind === 'cobbles') {
    for (let row = 0, y = BG; y < BH; row++, y += 7) {
      let sx = (row % 2) * -7;
      while (sx < BW) {
        const w = 10 + Math.floor(r() * 7), base = r() < 0.5 ? g1 : g2;
        x.fillStyle = css(base); x.fillRect(sx + 1, y + 1, w - 1, 6);
        x.fillStyle = css(mix(base, [255, 255, 255], 0.12)); x.fillRect(sx + 2, y + 1, w - 4, 1); x.fillRect(sx + 1, y + 2, 1, 3);
        x.fillStyle = css(mix(base, [0, 0, 0], 0.3)); x.fillRect(sx + 2, y + 6, w - 2, 1);
        if (r() < 0.08) { x.fillStyle = 'rgba(80,110,60,0.55)'; x.fillRect(sx, y + 5, 3, 2); }
        sx += w;
      }
    }
  } else if (kind === 'planks') {
    for (let y = BG, row = 0; y < BH; y += 6, row++) {
      let sx = -(row * 13) % 40;
      while (sx < BW) {
        const w = 30 + Math.floor(r() * 30), base = r() < 0.5 ? g1 : g2;
        x.fillStyle = css(base); x.fillRect(sx, y, w - 1, 5);
        x.fillStyle = css(mix(base, [255, 255, 255], 0.1)); x.fillRect(sx, y, w - 1, 1);
        x.fillStyle = css(mix(base, [0, 0, 0], 0.35)); x.fillRect(sx, y + 5, w, 1); x.fillRect(sx + w - 1, y, 1, 5);
        x.fillStyle = css(mix(base, [0, 0, 0], 0.2)); for (let k = 0; k < 3; k++) x.fillRect(sx + 4 + Math.floor(r() * (w - 8)), y + 2, 4 + Math.floor(r() * 6), 1);
        x.fillStyle = 'rgba(200,190,170,0.4)'; x.fillRect(sx + 2, y + 2, 1, 1); x.fillRect(sx + w - 4, y + 2, 1, 1);
        sx += w;
      }
    }
  } else if (kind === 'dirt') {
    for (let y = BG; y < BH; y++) for (let px = 0; px < BW; px++) {
      const n = Math.sin(px * 0.11 + y * 0.7) + Math.sin(px * 0.031 - y * 0.2);
      x.fillStyle = css(n > 0.6 ? g1 : n < -0.8 ? g3 : g2); x.fillRect(px, y, 1, 1);
    }
    for (let i = 0; i < 2; i++) { const ry = BG + 8 + i * 10; x.fillStyle = css(mix(g3, [0, 0, 0], 0.3)); for (let px = 0; px < BW; px++) x.fillRect(px, ry + Math.round(Math.sin(px * 0.03 + i) * 1.5), 1, 2); }
    for (let i = 0; i < 70; i++) { const px = Math.floor(r() * BW), py = BG + Math.floor(r() * (BH - BG)); x.fillStyle = css(mix(g1, [255, 255, 255], 0.15)); x.fillRect(px, py, 2, 1); x.fillStyle = css(mix(g3, [0, 0, 0], 0.3)); x.fillRect(px, py + 1, 2, 1); }
    for (let i = 0; i < 24; i++) { const px = Math.floor(r() * BW); x.fillStyle = 'rgba(90,110,60,0.6)'; x.fillRect(px, BG - 2, 1, 3); x.fillRect(px + 2, BG - 3, 1, 4); }
  } else { // flags: big worn flagstones
    for (let row = 0, y = BG; y < BH; row++, y += 12) {
      let sx = (row % 2) * -14;
      while (sx < BW) {
        const w = 24 + Math.floor(r() * 10), base = r() < 0.5 ? g1 : g2;
        x.fillStyle = css(base); x.fillRect(sx + 1, y + 1, w - 1, 11);
        x.fillStyle = css(mix(base, [255, 255, 255], 0.1)); x.fillRect(sx + 1, y + 1, w - 2, 1);
        x.fillStyle = css(mix(base, [0, 0, 0], 0.3)); x.fillRect(sx + 1, y + 11, w - 1, 1);
        if (r() < 0.3) { x.fillStyle = css(mix(base, [0, 0, 0], 0.35)); let cx = sx + 4 + Math.floor(r() * (w - 8)), cy = y + 2; for (let k = 0; k < 7; k++) { x.fillRect(cx, cy, 1, 1); cx += r() < 0.5 ? 1 : -1; cy++; } }
        sx += w;
      }
    }
  }
  // puddles with a streak of light
  const n = th.cave ? 1 : 3;
  for (let i = 0; i < n; i++) {
    const pxp = 20 + Math.floor(r() * (BW - 60)), py = BG + 8 + Math.floor(r() * 12), pw = 16 + Math.floor(r() * 16);
    x.fillStyle = 'rgba(10,12,20,0.75)'; x.fillRect(pxp, py, pw, 3); x.fillRect(pxp + 2, py - 1, pw - 4, 5);
    x.fillStyle = css(win, 0.5); x.fillRect(pxp + Math.floor(pw / 3), py + 1, 4, 1);
  }
}

// dithered light shafts slanting down from the upper left
function shafts(x, th, moon, r) {
  for (let s = 0; s < 3; s++) {
    const x0 = 40 + s * 110 + Math.floor(r() * 30), w = 14 + Math.floor(r() * 10);
    for (let y = 0; y < BG; y++) {
      const off = Math.round(y * 0.45), fade = 1 - y / BG;
      for (let k = 0; k < w; k++) if (bay(x0 + off + k, y) < 2.4 * fade) { x.fillStyle = css(moon, 0.16); x.fillRect(x0 + off + k, y, 1, 1); }
    }
  }
}

export function buildFog(color) {
  // 3 px per unit (1.16): drawn 2W x 24 units, so the dither is finer on the sharper canvas
  const F = 3, c = makeCanvas(W * 2 * F, 24 * F), x = c.getContext('2d');
  const r = seeded(7);
  x.fillStyle = color;
  for (let y = 0; y < 24 * F; y++) for (let px = 0; px < W * 2 * F; px++) {
    const n = Math.sin(px / F * 0.05 + Math.sin(px / F * 0.013) * 3) * 0.5 + 0.5;
    const v = n * (1 - Math.abs(y / F - 12) / 12);
    if (BAYER[(y % 4) * 4 + (px % 4)] < v * 7 && r() < 0.9) x.fillRect(px, y, 1, 1);
  }
  return c;
}
