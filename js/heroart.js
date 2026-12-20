// High-detail hero art, drawn by code from shapes at 6 pixels per scene unit (36x the pixels of the
// old 20x24 grids). Shapes write palette letters into a grid, so every skin still works as a colour map.
// Then a pixel pass adds moonlight from the upper left, dithered shadow, contact lines and a dark outline.
// Each hero has four poses: idle, windup, smear (the fast swing) and hit.

export const HR = 6;                 // pixels per scene unit
export const HBOX = { w: 30, h: 28, ax: 10 }; // sprite box in scene units; ax = body centre, feet on the bottom row

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const GLOWS = new Set(['e', 'W', 'Y']); // letters that shine: no shading, no outline darkening

// Letters the old grids did not have. T = trim / embroidery, G = gem or emblem, J = second trim,
// W = swing smear, Y = smear core, X = deco (skin-specific pattern), Z = deco shade.
const HERO_DEFAULTS = {
  sable: { T: '#4b5470', G: '#b8322a', J: '#2a2f40', X: '#5a6480', Z: '#141826' },
  orrin: { T: '#8a6a48', G: '#b88a2e', J: '#3a2c20', X: '#a07a52', Z: '#2a2018' },
  wren: { T: '#7a8a5a', G: '#e8c86a', J: '#26301c', X: '#8a9a64', Z: '#1c2414' },
};

class Grid {
  constructor(w, h) {
    this.w = w; this.h = h; this.W = w * HR; this.H = h * HR;
    this.L = new Array(this.W * this.H).fill(null); // letter
    this.id = new Int16Array(this.W * this.H).fill(-1); // shape layer
    this.flat = []; this.n = 0; this.dx = 0; this.dy = 0;
  }
  // Shift every following shape (for lean and recoil).
  at(dx, dy) { this.dx = dx; this.dy = dy; return this; }
  _put(test, x0, y0, x1, y1, L, flat) {
    const id = this.n++; this.flat[id] = !!flat || GLOWS.has(L);
    const i0 = Math.max(0, Math.floor((x0 + this.dx) * HR)), i1 = Math.min(this.W - 1, Math.ceil((x1 + this.dx) * HR));
    const j0 = Math.max(0, Math.floor((y0 + this.dy) * HR)), j1 = Math.min(this.H - 1, Math.ceil((y1 + this.dy) * HR));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const ux = (i + 0.5) / HR - this.dx, uy = (j + 0.5) / HR - this.dy;
      if (test(ux, uy)) { const k = j * this.W + i; this.L[k] = L; this.id[k] = id; }
    }
    return this;
  }
  ellipse(cx, cy, rx, ry, L, flat) {
    return this._put((x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, cx - rx, cy - ry, cx + rx, cy + ry, L, flat);
  }
  rect(x, y, w, h, L, flat) { return this._put(() => true, x, y, x + w, y + h - 1 / HR, L, flat); }
  poly(pts, L, flat) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const [px, py] of pts) { x0 = Math.min(x0, px); y0 = Math.min(y0, py); x1 = Math.max(x1, px); y1 = Math.max(y1, py); }
    const test = (x, y) => {
      let inside = false;
      for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
        const [xa, ya] = pts[a], [xb, yb] = pts[b];
        if ((ya > y) !== (yb > y) && x < (xb - xa) * (y - ya) / (yb - ya) + xa) inside = !inside;
      }
      return inside;
    };
    return this._put(test, x0, y0, x1, y1, L, flat);
  }
  // A thick line with round ends (limbs, blades, shafts).
  line(xa, ya, xb, yb, wid, L, flat) {
    const r = wid / 2, vx = xb - xa, vy = yb - ya, len2 = vx * vx + vy * vy || 1e-6;
    const test = (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - xa) * vx + (y - ya) * vy) / len2));
      return (x - xa - vx * t) ** 2 + (y - ya - vy * t) ** 2 <= r * r;
    };
    return this._put(test, Math.min(xa, xb) - r, Math.min(ya, yb) - r, Math.max(xa, xb) + r, Math.max(ya, yb) + r, L, flat);
  }
  // A crescent: the swing smear. Points on the outer arc from a0 to a1 (radians), thinning at both ends.
  arc(cx, cy, r, a0, a1, thick, L) {
    const pts = [], N = 18;
    for (let i = 0; i <= N; i++) { const a = a0 + (a1 - a0) * i / N; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    for (let i = N; i >= 0; i--) {
      const a = a0 + (a1 - a0) * i / N, t = Math.sin(Math.PI * i / N) * thick;
      pts.push([cx + Math.cos(a) * (r - t), cy + Math.sin(a) * (r - t)]);
    }
    return this.poly(pts, L, true);
  }
}

// Point at distance d from (x, y) along angle a (degrees, 0 = right, 90 = down).
const P = (x, y, d, a) => [x + Math.cos(a * Math.PI / 180) * d, y + Math.sin(a * Math.PI / 180) * d];

// ---------------------------------------------------------------- Sable: hooded knife-hand
function drawSable(g, pose, f) {
  const lean = pose === 'hit' ? 1.2 : pose === 'smear' ? 0.8 : pose === 'windup' ? -0.7 : 0;
  // trailing scarf and cape behind everything
  g.at(lean * 0.5, 0);
  const flow = pose === 'smear' || pose === 'hit' ? 1.6 : 0;
  g.poly([[7.6, 9.4], [4.4, 10.2 + flow * 0.3], [1.0 - flow, 12.4 - flow * 0.6], [0.4 - flow, 13.6 - flow * 0.4], [3.0, 13.0], [5.6, 11.8], [8.0, 10.8]], 'r');
  g.poly([[1.6 - flow, 12.6 - flow * 0.5], [0.2 - flow, 14.6], [1.8 - flow * 0.5, 14.0]], 'R');
  g.poly([[6.6, 10.2], [3.6, 15.0], [2.0, 21.0], [3.0, 24.2], [6.2, 23.4], [7.6, 16.0]], 'C');
  // back leg + boot
  g.at(lean * 0.3, 0);
  g.line(9.0, 19.0, 6.6, 26.2, 2.4, 'c');
  g.poly([[5.0, 25.6], [8.0, 25.4], [8.6, 27.9], [4.4, 27.9]], 'd');
  // back arm with the reverse-grip knife
  g.at(lean, 0);
  const bh = pose === 'windup' ? [6.0, 14.0] : pose === 'hit' ? [9.0, 15.6] : [8.0, 15.0];
  g.line(9.0, 11.0, bh[0], bh[1], 1.7, 'c');
  g.line(bh[0] - 0.6, bh[1] + 0.2, bh[0] - 2.6, bh[1] + 2.0, 0.6, 'M');
  g.ellipse(bh[0], bh[1], 0.75, 0.75, 'n');
  // front leg + boot
  g.at(lean * 0.3, 0);
  const fx = pose === 'hit' ? 15.6 : 14.2;
  g.line(11.2, 19.0, fx - 0.6, 25.8, 2.5, 'c');
  g.poly([[fx - 2.0, 25.4], [fx + 1.2, 25.6], [fx + 2.0, 27.9], [fx - 2.2, 27.9]], 'd');
  g.line(fx - 1.8, 26.0, fx + 1.0, 26.1, 0.35, 'J');
  // long coat
  g.at(lean, 0);
  g.poly([[7.0, 9.6], [12.6, 9.6], [13.6, 13.8], [14.4, 19.6], [12.8, 22.2], [11.0, 21.2], [9.2, 22.6], [6.0, 22.0], [5.0, 17.2], [5.8, 12.4]], 'c');
  g.poly([[11.8, 10.4], [13.2, 14.0], [13.9, 19.4], [12.8, 21.4], [11.8, 17.0]], 'C'); // lit front panel
  g.line(5.8, 21.9, 9.4, 22.5, 0.4, 'T'); g.line(11.6, 20.8, 13.4, 22.0, 0.4, 'T');
  g.line(9.2, 12.2, 9.8, 21.6, 0.3, 'J'); // centre seam
  // belt, buckle, throwing knives
  g.poly([[5.4, 14.6], [13.8, 14.2], [13.9, 15.4], [5.5, 15.8]], 'u');
  g.rect(10.0, 14.3, 1.2, 1.3, 'o');
  g.line(6.0, 13.4, 8.4, 17.4, 0.7, 'u'); g.line(5.7, 12.9, 6.1, 13.5, 0.5, 'm'); // sheathed knife
  // chest emblem (skin gem)
  g.ellipse(11.6, 12.4, 0.55, 0.65, 'G');
  // scarf around neck and mask over the lower face
  g.poly([[7.6, 9.0], [12.8, 8.8], [12.6, 10.6], [7.8, 10.8]], 'R');
  g.line(8.4, 10.2, 12.2, 10.0, 0.3, 'r');
  // hood
  g.ellipse(10.2, 6.4, 3.3, 3.5, 'C');
  g.poly([[7.4, 4.4], [5.0, 8.8], [7.8, 8.6]], 'C');
  g.poly([[8.6, 3.2], [11.0, 2.9], [12.6, 4.0], [10.4, 3.9]], 'c');
  g.ellipse(11.6, 7.0, 1.8, 2.2, 'd'); // shadowed face
  g.ellipse(12.3, 7.7, 0.8, 0.6, 'n');
  g.poly([[9.8, 8.0], [13.4, 7.7], [13.2, 9.2], [9.8, 9.4]], 'R'); // mask
  g.rect(12.0, 6.6, 0.67, 0.34, 'e'); // the eye in the dark
  if (f.has('veil')) g.poly([[9.4, 3.4], [13.6, 5.0], [13.6, 9.6], [12.6, 10.0], [12.2, 6.0], [9.4, 4.4]], 'X'); // Red Widow veil
  if (f.has('feathers')) for (let i = 0; i < 4; i++) g.line(7.6 - i * 0.6, 4.0 + i * 0.9, 4.6 - i * 0.8, 2.6 + i * 1.2, 0.6, i % 2 ? 'X' : 'T');
  if (f.has('drips')) for (let i = 0; i < 4; i++) g.line(6.0 + i * 2.2, 22.4 + (i % 2), 6.0 + i * 2.2, 24.0 + (i % 2) * 1.2, 0.4, 'X');
  if (f.has('goldmask')) { g.poly([[10.2, 5.6], [13.4, 5.4], [13.6, 7.4], [12.2, 8.4], [10.4, 7.6]], 'X'); g.rect(12.0, 6.4, 0.67, 0.34, 'e'); }
  // front arm, hand and knife by pose
  const sh = [11.8, 10.8];
  let hand, blade, bl = 4.2;
  if (pose === 'windup') { hand = [8.4, 12.0]; blade = 200; }
  else if (pose === 'smear') { hand = [17.0, 11.6]; blade = -8; bl = 4.8; }
  else if (pose === 'hit') { hand = [18.2, 12.6]; blade = 4; bl = 5.0; }
  else { hand = [14.8, 13.6]; blade = -32; }
  if (pose === 'smear') { g.arc(12.0, 13.0, 10.8, -1.25, 0.55, 2.4, 'W'); g.arc(12.0, 13.0, 10.4, -1.0, 0.35, 0.9, 'Y'); }
  g.line(sh[0], sh[1], hand[0], hand[1], 1.8, 'c');
  g.line((sh[0] + hand[0]) / 2, (sh[1] + hand[1]) / 2, hand[0], hand[1], 1.5, 'C');
  const tip = P(hand[0], hand[1], bl, blade), back = P(hand[0], hand[1], 0.9, blade + 180);
  g.line(back[0], back[1], hand[0], hand[1], 0.7, 'o');
  const gd1 = P(hand[0], hand[1], 0.9, blade - 90), gd2 = P(hand[0], hand[1], 0.9, blade + 90);
  g.line(gd1[0], gd1[1], gd2[0], gd2[1], 0.45, 'o');
  g.line(hand[0], hand[1], tip[0], tip[1], 0.75, 'M');
  const edge = P(hand[0], hand[1], bl * 0.85, blade);
  g.line(hand[0], hand[1], edge[0], edge[1], 0.28, 'm');
  g.ellipse(hand[0], hand[1], 0.8, 0.8, 'n');
  if (f.has('halo')) haloAndCracks(g, 10.2, 1.6, [[8.4, 12], [10.4, 15], [8.8, 18], [11.2, 20.6]]);
}

// ---------------------------------------------------------------- Orrin: defrocked brute monk
function drawOrrin(g, pose, f) {
  const lean = pose === 'hit' ? 1.0 : pose === 'smear' ? 0.6 : pose === 'windup' ? -0.8 : 0;
  const shovel = f.has('shovel');
  // weapon behind the body when raised back
  const sh = [13.0, 10.6];
  let hand, ang;
  if (pose === 'windup') { hand = [10.6, 4.6]; ang = 215; }
  else if (pose === 'smear') { hand = [17.2, 9.4]; ang = 10; }
  else if (pose === 'hit') { hand = [17.0, 13.0]; ang = 38; }
  else { hand = [15.0, 13.2]; ang = -70; }
  const head = P(hand[0], hand[1], 8.0, ang), butt = P(hand[0], hand[1], 1.6, ang + 180);
  const club = (front) => {
    if (!front) return;
    g.at(lean, 0);
    g.line(butt[0], butt[1], head[0], head[1], 1.1, shovel ? 'u' : 'b');
    if (shovel) {
      const a = P(head[0], head[1], 1.6, ang - 90), b = P(head[0], head[1], 1.6, ang + 90), c = P(head[0], head[1], 3.0, ang);
      const d = P(c[0], c[1], 1.4, ang - 90), e = P(c[0], c[1], 1.4, ang + 90);
      g.poly([a, b, e, d], 'm'); g.line(a[0], a[1], b[0], b[1], 0.4, 'M');
    } else {
      g.ellipse(head[0], head[1], 1.9, 1.9, 'b');
      const k1 = P(head[0], head[1], 1.2, ang + 120), k2 = P(head[0], head[1], 1.2, ang - 110);
      g.ellipse(k1[0], k1[1], 0.8, 0.8, 'w'); g.ellipse(k2[0], k2[1], 0.7, 0.7, 'w');
      for (const da of [0, 60, 120, 180, 240, 300]) { const n = P(head[0], head[1], 1.9, ang + da); g.ellipse(n[0], n[1], 0.32, 0.32, 'm'); }
      const wrap = P(hand[0], hand[1], 1.6, ang);
      g.line(hand[0], hand[1], wrap[0], wrap[1], 1.3, 'u');
    }
  };
  if (pose === 'windup') club(true);
  if (pose === 'smear') { g.arc(10.0, 13.0, 12.6, -2.1, 0.75, 3.2, 'W'); g.arc(10.0, 13.0, 12.0, -1.8, 0.5, 1.2, 'Y'); }
  // back leg
  g.at(lean * 0.3, 0);
  g.line(8.2, 21.0, 6.8, 26.0, 2.2, 'N');
  g.poly([[4.8, 25.6], [8.4, 25.6], [8.8, 27.9], [4.2, 27.9]], 'u');
  // back arm resting on the belly
  g.at(lean, 0);
  g.line(5.4, 11.4, 6.2, 16.4, 2.4, 'U');
  g.ellipse(7.2, 16.6, 1.0, 0.9, 'n');
  // front leg
  g.at(lean * 0.3, 0);
  g.line(11.6, 21.0, 13.0, 26.0, 2.3, 'N');
  g.poly([[11.4, 25.6], [15.0, 25.6], [15.8, 27.9], [11.0, 27.9]], 'u');
  g.line(11.6, 26.2, 15.0, 26.2, 0.35, 'J');
  // robe
  g.at(lean, 0);
  g.ellipse(9.6, 15.6, 6.4, 6.6, 'U');
  g.poly([[3.8, 16.0], [15.4, 16.0], [16.0, 23.4], [12.6, 24.4], [9.6, 23.6], [6.4, 24.4], [3.2, 23.2]], 'U');
  g.poly([[3.6, 17.0], [6.0, 17.0], [6.6, 24.2], [3.2, 23.2]], 'u');
  g.poly([[12.6, 17.0], [15.2, 16.4], [16.0, 23.4], [13.2, 24.2]], 'u');
  g.line(3.4, 23.2, 16.0, 23.4, 0.5, 'T');
  if (f.has('robeband')) { g.poly([[8.6, 10.0], [10.8, 10.0], [11.0, 23.8], [8.4, 23.8]], 'X'); g.line(9.7, 12, 9.7, 22.6, 0.4, 'T'); g.line(8.6, 14.0, 10.8, 14.0, 0.4, 'T'); }
  // rope belt, hanging ends, holy pendant
  g.poly([[3.6, 15.8], [15.6, 15.2], [15.6, 16.4], [3.6, 17.0]], 'o');
  g.line(13.6, 16.2, 14.2, 20.0, 0.5, 'o'); g.line(14.4, 16.0, 15.4, 19.4, 0.5, 'o');
  g.ellipse(14.2, 20.2, 0.5, 0.5, 'o');
  g.line(9.0, 9.6, 10.6, 12.8, 0.25, 'u'); g.line(12.6, 9.6, 11.0, 12.8, 0.25, 'u');
  g.rect(10.4, 12.6, 0.8, 1.8, 'G'); g.rect(9.9, 13.1, 1.8, 0.6, 'G');
  // cowl, head, ear, beard
  g.ellipse(9.6, 9.6, 4.8, 1.8, 'u');
  g.ellipse(10.0, 5.8, 3.5, 3.4, 'n');
  g.ellipse(7.4, 6.4, 0.8, 1.0, 'N');
  g.line(10.4, 4.6, 12.8, 4.4, 0.45, 'N'); // brow
  g.rect(11.8, 5.2, 0.8, 0.5, 'k'); g.rect(12.0, 5.2, 0.35, 0.3, 'e');
  g.ellipse(13.2, 6.6, 0.8, 0.9, 'N'); // nose
  g.poly([[7.6, 6.8], [13.6, 7.0], [13.8, 9.4], [12.6, 12.0], [10.4, 13.2], [8.2, 11.8], [7.2, 9.0]], 'b');
  for (let i = 0; i < 3; i++) g.line(9.2 + i * 1.4, 9.4, 9.5 + i * 1.2, 11.4 - Math.abs(i - 1) * 0.6, 0.22, 'w');
  g.ellipse(12.2, 8.0, 0.8, 0.28, 'N'); // mouth in the beard
  if (f.has('mitre')) { g.poly([[7.6, 3.6], [12.4, 3.6], [12.0, -0.4], [10.0, -1.8], [8.0, -0.4]], 'X'); g.line(10.0, -1.4, 10.0, 3.4, 0.5, 'T'); g.line(8.0, 1.2, 12.0, 1.2, 0.5, 'T'); g.ellipse(10.0, 0.8, 0.5, 0.5, 'G'); }
  if (f.has('beak')) { g.poly([[11.4, 5.6], [17.4, 8.2], [11.8, 8.6]], 'X'); g.line(12.0, 6.4, 16.0, 8.0, 0.3, 'Z'); g.ellipse(12.2, 5.4, 0.9, 0.9, 'G'); g.ellipse(12.2, 5.4, 0.45, 0.45, 'e'); }
  if (f.has('lantern')) { g.line(4.4, 17.0, 3.4, 19.4, 0.3, 'm'); g.rect(2.4, 19.4, 2.0, 2.4, 'm'); g.rect(2.8, 19.8, 1.2, 1.6, 'G'); }
  // front arm and weapon
  g.at(lean, 0);
  g.line(sh[0], sh[1], hand[0], hand[1], 2.5, 'U');
  g.line((sh[0] + hand[0]) / 2, (sh[1] + hand[1]) / 2, hand[0], hand[1], 1.8, 'n');
  if (pose !== 'windup') club(true);
  g.ellipse(hand[0], hand[1], 1.1, 1.1, 'n');
  if (f.has('halo')) haloAndCracks(g, 10.0, 0.6, [[6.4, 14], [8.6, 17], [6.0, 20], [9.0, 22.6]]);
}

// ---------------------------------------------------------------- Wren: scavenger with a crossbow
function drawWren(g, pose, f) {
  const recoil = pose === 'smear' ? -0.6 : pose === 'hit' ? -0.9 : 0;
  const tilt = pose === 'windup' ? -2 : pose === 'hit' ? -12 : pose === 'smear' ? -5 : 4;
  // satchel strap behind
  g.at(recoil, 0);
  g.poly([[5.6, 10.6], [4.0, 13.2], [3.4, 20.6], [5.0, 20.8], [6.4, 14.0]], 'v');
  if (f.has('tail')) g.poly([[4.2, 21.0], [1.6, 22.4], [0.6, 25.0], [1.4, 25.4], [2.4, 23.4], [4.8, 22.2]], 'X');
  // back leg (kneeling when aiming)
  g.line(8.6, 19.6, 6.0, 24.0, 2.3, 'u');
  g.line(6.0, 24.0, 5.0, 26.6, 2.0, 'u');
  g.poly([[3.2, 26.0], [6.6, 26.0], [6.8, 27.9], [2.8, 27.9]], 'N');
  // back arm under the stock
  g.line(8.0, 11.6, 10.6, 14.6, 1.6, 'V');
  // front leg
  g.line(10.4, 19.6, 13.0, 23.0, 2.4, 'u');
  g.line(13.0, 23.0, 13.4, 26.4, 2.1, 'u');
  g.poly([[11.8, 26.0], [15.2, 26.0], [15.8, 27.9], [11.4, 27.9]], 'N');
  g.line(11.8, 26.2, 15.0, 26.2, 0.35, 'J');
  // coat with patches
  g.poly([[6.2, 9.6], [11.6, 9.6], [12.8, 13.6], [13.0, 19.0], [11.4, 21.0], [8.0, 21.4], [4.6, 20.6], [4.2, 16.0], [5.2, 12.0]], 'V');
  g.poly([[4.4, 16.4], [6.4, 16.2], [6.6, 20.8], [4.6, 20.6]], 'v');
  g.line(4.6, 20.6, 11.4, 21.0, 0.45, 'T');
  g.rect(9.4, 17.2, 2.0, 1.8, 'v'); g.line(9.4, 17.4, 11.4, 17.4, 0.25, 'T'); // patch
  if (f.has('patches')) { g.rect(5.0, 12.0, 1.8, 2.0, 'X'); g.rect(10.0, 11.0, 1.6, 1.4, 'Z'); g.line(5.0, 12.2, 6.8, 13.8, 0.25, 'T'); }
  if (f.has('coins')) for (let i = 0; i < 5; i++) g.ellipse(5.4 + i * 1.5, 20.0 - (i % 2) * 0.4, 0.55, 0.55, 'X');
  // belt, coin purse, bolts in the quiver
  g.poly([[4.6, 15.2], [12.8, 14.8], [12.9, 16.0], [4.7, 16.4]], 'o');
  g.ellipse(6.0, 17.6, 1.4, 1.5, 'u'); g.ellipse(6.0, 17.2, 0.5, 0.4, 'O');
  for (let i = 0; i < 3; i++) g.line(4.0 + i * 0.7, 9.8 - i * 0.3, 3.4 + i * 0.7, 14.0, 0.35, 'm');
  // scarf and hood
  g.poly([[6.0, 8.6], [11.6, 8.4], [11.4, 10.4], [6.2, 10.6]], 'v');
  g.ellipse(9.0, 5.8, 3.3, 3.4, 'V');
  g.poly([[6.0, 4.4], [4.4, 8.6], [6.8, 8.4]], 'V');
  g.ellipse(10.4, 6.6, 1.9, 2.0, 'd');
  g.ellipse(10.8, 7.2, 1.3, 1.2, 'n');
  g.ellipse(11.0, 8.2, 0.9, 0.35, 'N');
  // goggles: the lens takes the skin's gem colour
  g.line(7.6, 5.6, 12.2, 5.4, 0.5, 'u');
  g.ellipse(11.2, 6.0, 0.85, 0.75, 'k');
  g.ellipse(11.2, 6.0, 0.6, 0.5, pose === 'windup' ? 'e' : 'G');
  if (f.has('crown')) { g.poly([[6.6, 3.0], [11.4, 3.0], [11.6, 1.0], [10.6, 2.0], [9.0, 0.4], [7.6, 2.0], [6.4, 1.0]], 'X'); g.ellipse(9.0, 2.2, 0.4, 0.4, 'G'); }
  if (f.has('ears')) { g.ellipse(7.0, 2.6, 0.9, 1.3, 'X'); g.ellipse(9.8, 2.4, 0.9, 1.3, 'X'); }
  // crossbow
  g.at(recoil, 0);
  const grip = [11.6, 13.4];
  const front = P(grip[0], grip[1], 6.2, tilt), stockEnd = P(grip[0], grip[1], 3.0, tilt + 180);
  g.line(stockEnd[0], stockEnd[1], front[0], front[1], 1.0, 'u');
  g.line(grip[0], grip[1], front[0], front[1], 0.4, 'U');
  const limbA = P(front[0], front[1], 2.8, tilt - 105), limbB = P(front[0], front[1], 2.8, tilt + 105);
  const draw = pose === 'smear' || pose === 'hit' ? 0.4 : 2.2;
  const nock = P(front[0], front[1], draw, tilt + 180);
  g.line(nock[0], nock[1], limbA[0], limbA[1], 0.22, 'w'); g.line(nock[0], nock[1], limbB[0], limbB[1], 0.22, 'w');
  g.line(front[0], front[1], limbA[0], limbA[1], 0.7, 'm'); g.line(front[0], front[1], limbB[0], limbB[1], 0.7, 'm');
  g.ellipse(front[0], front[1], 0.6, 0.6, 'M');
  if (pose !== 'smear' && pose !== 'hit') { const bt = P(nock[0], nock[1], 6.0, tilt); g.line(nock[0], nock[1], bt[0], bt[1], 0.35, 'M'); g.ellipse(bt[0], bt[1], 0.35, 0.35, 'M'); }
  if (pose === 'smear') for (let i = 0; i < 3; i++) { const a = P(front[0] + 1, front[1] + (i - 1) * 0.9, 1.2, tilt), b = P(a[0], a[1], 7.0 - i * 1.6, tilt); g.line(a[0], a[1], b[0], b[1], 0.35, i === 1 ? 'Y' : 'W'); }
  // hands
  g.line(9.4, 11.2, grip[0], grip[1] + 0.2, 1.6, 'V');
  g.ellipse(grip[0], grip[1], 0.75, 0.75, 'n');
  const fh = P(grip[0], grip[1], 2.6, tilt);
  g.ellipse(fh[0], fh[1] + 0.3, 0.7, 0.7, 'n');
  if (f.has('halo')) haloAndCracks(g, 9.0, 1.0, [[6.0, 12], [8.0, 15], [6.4, 18], [9.0, 20.4]]);
}

// Hollow Saint: a cracked halo above the head and burning seams down the body.
function haloAndCracks(g, cx, cy, crack) {
  g.arc(cx, cy + 2.2, 3.4, -2.9, -0.24, 0.7, 'Y');
  for (let i = 0; i < crack.length - 1; i++) g.line(crack[i][0], crack[i][1], crack[i + 1][0], crack[i + 1][1], 0.35, 'Y');
}

const DRAW = { sable: drawSable, orrin: drawOrrin, wren: drawWren };
export const HERO_KINDS = Object.keys(DRAW);

function hex(c) { const n = parseInt(c.slice(1, 7), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
const SHADOW = [34, 24, 58], LIGHT = [232, 240, 255]; // shadows lean to violet, moonlight to cold white

// Build one pose. pal: letter -> colour (base palette with the skin's map applied).
export function buildHero(kind, pose, pal, feats, makeCanvas) {
  const g = new Grid(HBOX.w, HBOX.h);
  DRAW[kind](g, pose, new Set(feats || []));
  const { W, H, L, id } = g;
  const inside = (i, j, s) => i >= 0 && j >= 0 && i < W && j < H && id[j * W + i] === s;
  const filled = (i, j) => i >= 0 && j >= 0 && i < W && j < H && L[j * W + i] !== null;
  const c = makeCanvas(W, H), x = c.getContext('2d'), img = x.createImageData(W, H), d = img.data;
  const N = Math.round(HR * 0.9);
  const glowCol = {};
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i, ch = L[k];
    if (ch === null) continue;
    const base = hex(pal[ch] || '#ff00ff');
    let col = base;
    if (!g.flat[id[k]]) {
      // distance to the edge of this shape toward the moon (upper left) and away from it
      let tu = N, td = N;
      for (let t = 1; t < N; t++) if (!inside(i - t, j - t, id[k])) { tu = t; break; }
      for (let t = 1; t < N; t++) if (!inside(i + t, j + t, id[k])) { td = t; break; }
      let v = (tu < N ? (N - tu) / N : 0) * 1.1 - (td < N ? (N - td) / N : 0) * 1.4;
      // a thin dark line where this shape tucks behind a shape in front of it
      for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
        const ii = i + a, jj = j + b;
        if (ii >= 0 && jj >= 0 && ii < W && jj < H && id[jj * W + ii] > id[k] && L[jj * W + ii] !== ch && !g.flat[id[jj * W + ii]]) { v = Math.min(v, -1.6); break; }
      }
      const lv = Math.max(-2, Math.min(2, Math.round(v * 1.6 + (BAYER[(j % 4) * 4 + (i % 4)] / 16 - 0.5) * 0.9)));
      if (lv < 0) { const t = lv === -1 ? 0.32 : 0.55; col = base.map((q, n) => Math.round(q * (1 - t) + SHADOW[n] * t * 0.5)); }
      else if (lv > 0) { const t = lv === 1 ? 0.16 : 0.34; col = base.map((q, n) => Math.round(q + (LIGHT[n] - q) * t)); }
    }
    d[k * 4] = col[0]; d[k * 4 + 1] = col[1]; d[k * 4 + 2] = col[2]; d[k * 4 + 3] = 255;
    if (GLOWS.has(ch)) glowCol[ch] = base;
  }
  // dark outline, two pixels thick (a third of a scene unit), around the whole figure
  const out = hex(pal.k || '#0c0a0f');
  const mark = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    if (filled(i, j)) continue;
    let near = false;
    for (let b = -2; b <= 2 && !near; b++) for (let a = -2; a <= 2; a++) { if (Math.abs(a) + Math.abs(b) > 2) continue; if (filled(i + a, j + b)) { near = true; break; } }
    if (near) mark[j * W + i] = 1;
  }
  for (let k = 0; k < W * H; k++) if (mark[k]) { d[k * 4] = out[0]; d[k * 4 + 1] = out[1]; d[k * 4 + 2] = out[2]; d[k * 4 + 3] = 255; }
  x.putImageData(img, 0, 0);
  return c;
}

export function heroPalette(kind, base, map) {
  return { ...base, ...HERO_DEFAULTS[kind], W: '#e8f0ff', Y: '#ffffff', ...(map || {}) };
}
