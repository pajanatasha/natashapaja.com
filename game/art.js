// Save the lagoon: the drawings. Same hand as the doodles on the homepage: one ink line, flat colours.
// Anything the flamingo can touch has an ink outline; the landscape behind it never does.
// Living things wear a cream edge, like stickers, so they read as "catch me" at a glance.

export const INK = '#16161A';
const C = {
  paper: '#FAF8F3', sand: '#F6E3C0', pink: '#F4A7C6', rose: '#E889AF', yellow: '#F6C343', blue: '#8FB4F2', deep: '#7BA3E8',
  lilac: '#C9A7F2', green: '#7FCB9A', leaf: '#2E9E6B', brown: '#B97A4B', orange: '#F08A3E',
  concrete: ['#D9D4CA', '#CFCAD6', '#E2D8C6'], dark: '#A9A294', pit: '#8E8798', shade: 'rgba(22,22,26,.09)'
};
const TAU = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seeded = s => () => { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; };

/* ---------- Living things, on the same 48 x 48 grid as the homepage doodles: [path, fill, line colour, line width] ---------- */
const DOODLES = {
  // These three are the homepage's own flower, tree and flamingo
  flower: [['M24 30v14M24 38c-4-1-7-4-8-8 4 0 7 3 8 8z', C.leaf], ['M18 10a6 6 0 1 0 12 0a6 6 0 1 0 -12 0', C.pink], ['M27 17a6 6 0 1 0 12 0a6 6 0 1 0 -12 0', C.pink], ['M23 27a6 6 0 1 0 12 0a6 6 0 1 0 -12 0', C.pink], ['M13 27a6 6 0 1 0 12 0a6 6 0 1 0 -12 0', C.pink], ['M9 17a6 6 0 1 0 12 0a6 6 0 1 0 -12 0', C.pink], ['M19 19a5 5 0 1 0 10 0a5 5 0 1 0 -10 0', C.yellow]],
  tree: [['M21 44c1-6 .8-12-.6-18h7c-1.2 6-1.4 12-.2 18z', C.brown], ['M24 4c-6 0-10 4.5-9.6 9.6C9.6 14.6 7 18.6 8.3 23c1.2 4.2 5.6 6.4 9.7 5.4 1.8 2.7 5 3.6 8 2.6 2.4 1.9 6.3 1.8 8.8-.4 4.3-.2 7.4-4 6.6-8.4-.5-3-2.8-5.2-5.6-5.8.4-5.6-4.6-10.4-11.8-10.4z', C.green], ['M18 17c1.5-2 4-3 6.5-2.6M29 22c1.6 1 2.4 2.6 2.4 4.2']],
  flamingo: [['M22 35v12M22 41l6-3-2 7'], ['M29 13c-7 3-7 7-2 10 4 3 3 6-1 7', null, INK, 9], ['M29 13c-7 3-7 7-2 10 4 3 3 6-1 7', null, C.pink, 4], ['M10 28c5-6 20-6 26 0-2 7-14 9-22 6-5-2-7-4-4-6z', C.pink], ['M16 30c6 2 12 1 16-2'], ['M25 9a5 5 0 1 0 10 0a5 5 0 1 0 -10 0', C.pink], ['M34.5 7.5c5.5-.5 6.5 3.5 3.5 7.5-1-2-2.5-3-4.5-3.5z', '#fff'], ['M38.6 12.5l-.6 2.5-1-1.3z', INK], ['M29.8 8.5a.7 .7 0 1 0 1.4 0a.7 .7 0 1 0 -1.4 0', INK]],
  lily: [['M2 37c.5-5 10-8 22.500-7.800C37 29.400 46 32.500 46 37.300c0 4.500-9.500 7.200-22 7-12-.2-22.500-2.800-22-7.300z', C.green], ['M24 36C15 38 7 34 4 27c7-2 15 1 20 9zM24 36c9 2 17-2 20-9-7-2-15 1-20 9z', C.pink], ['M24 36c-8-3-13-11-12-20 7 3 12 11 12 20zM24 36c8-3 13-11 12-20-7 3-12 11-12 20z', '#fff'], ['M24 37c-6-7-6-18 .3-26 6 8 5.700 19-.3 26z', C.pink], ['M20.500 35.500c2 1.600 5 1.600 7 0', C.yellow]],
  reeds: [['M15 46C16 32 15 22 12 12M26 46c-1-15 0-26 2-38M36 46c0-9 1-15 4-22'], ['M9.500 5.500c2.300-1.500 4.500-.5 5 2l1.500 9c.3 2.500-3.800 3.300-4.500.8L8.700 8.500c-.3-1.200 0-2.300.8-3z', C.brown], ['M27.500 1.500c2.500-.8 4.500.6 4.300 3l-1.200 9.700c-.5 2.500-4.500 2-4.500-.5l.4-9.700c.1-1.200.3-2.100 1-2.500z', C.brown], ['M39.800 17.500c2.200-.6 3.900.8 3.500 3l-1.500 6.700c-.7 2-3.900 1.400-3.700-.8l.7-6.900c.1-1 .3-1.700 1-2z', C.brown], ['M19 46C17 38 11 32 4 29c1 8 6 14 15 17zM29 46c0-9 4-16 10-20 2 8-1 16-10 20z', C.green]],
  butterfly: [['M23 22C19 9 8 5 4 10c-3 5 2 14 19 14zM25 22C29 9 40 5 44 10c3 5-2 14-19 14z', C.lilac], ['M23 25C12 25 7 31 10 37c3 5 12 2 13-10zM25 25c11 0 16 6 13 12-3 5-12 2-13-10z', C.yellow], ['M24 18c1.600 5 1.600 12 0 18-1.600-6-1.600-13 0-18z', INK], ['M23.500 17c-1-4-3-6-5.500-7M24.500 17c1-4 3-6 5.500-7'], ['M11 13.500c2 0 3.500 1 4.500 2.500M37 13.500c-2 0-3.500 1-4.500 2.500', null, '#fff', 2]],
  fish: [['M12 24C5 18 3 14 2.500 11c5 .5 9 3 13 8M12 25c-6 5-8 9-8.500 13 5-1 9-4 12-9', C.yellow], ['M10 24.500C17 12 34 11 45 24 35 37 17 37 10 24.500z', C.orange], ['M24 15.500c4 5.500 4 12 .5 18'], ['M30 24c-2-2.500-5-2.500-6.500-.8 1.500 2.300 4.500 2.800 6.500.8z', C.yellow], ['M36.500 21.500a1.200 1.200 0 1 0 2.400 0a1.200 1.200 0 1 0 -2.400 0', INK]]
};
const paths = {};
for (const k in DOODLES) paths[k] = DOODLES[k].map(([d, fill, line = INK, width = 2.6]) => ({ p: new Path2D(d), fill, line, width }));

function doodle(c, name, edge = true, thin = 0) {
  c.lineJoin = c.lineCap = 'round';
  // thin: line width in this doodle's own units, so every drawing gets the pen of the flying flamingo
  const w = s => !thin ? s.width : s.width === 2.6 ? thin : s.width === 9 ? 4 + thin * 2 : s.width === 4 ? 4 : s.width * 0.8;
  if (edge) { c.strokeStyle = C.paper; for (const s of paths[name]) { c.lineWidth = w(s) + (thin ? 2.4 : 5); c.stroke(s.p); } }
  for (const s of paths[name]) {
    if (s.fill) { c.fillStyle = s.fill; c.fill(s.p); }
    c.strokeStyle = s.line; c.lineWidth = w(s); c.stroke(s.p);
  }
}

// Draws with ink around a flat colour, in world units
function ink(c, fill, make, width = 3, line = INK) {
  c.beginPath(); make(c); c.lineJoin = c.lineCap = 'round';
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (width) { c.strokeStyle = line; c.lineWidth = width; c.stroke(); }
}
// The same with a cream edge first, for animals drawn move by move
function sticker(c, draw) {
  draw((fill, make, w = 3) => ink(c, null, make, w + 4, C.paper));
  draw((fill, make, w = 3, line = INK) => ink(c, fill, make, w * 0.88, line));
}

function smallBird(c, flap) {
  sticker(c, put => {
    put(C.blue, g => { g.moveTo(-14, 3); g.quadraticCurveTo(-24, 0, -32, 3); g.lineTo(-28, 8); g.lineTo(-32, 13); g.quadraticCurveTo(-20, 15, -12, 9); });
    put(C.blue, g => { g.moveTo(-18, 6); g.bezierCurveTo(-12, -14, 14, -20, 22, -6); g.bezierCurveTo(26, 8, 4, 18, -18, 6); });
    put('#fff', g => { g.moveTo(-8, 10); g.quadraticCurveTo(6, 0, 20, 4); g.quadraticCurveTo(12, 14, -8, 10); }, 2.4);
    put(C.orange, g => { g.moveTo(23, -7); g.lineTo(34, -3); g.lineTo(23, 1); g.closePath(); });
    put(C.lilac, g => { g.moveTo(6, -2); g.quadraticCurveTo(0, -4 - 24 * flap, -18, -2 - 26 * flap); g.quadraticCurveTo(-16, 2 - 6 * flap, -8, 2); g.closePath(); });
    put(INK, g => g.arc(15, -7, 1.3, 0, TAU), 1.6);
  });
}

function pelican(c, flap) {
  sticker(c, put => {
    put('#fff', g => { g.moveTo(-6, -4); g.quadraticCurveTo(-8, -8 - 30 * flap, -30, -6 - 38 * flap); g.quadraticCurveTo(-32, 0 - 14 * flap, -22, 2); g.closePath(); });
    put(C.sand, g => { g.moveTo(-26, 6); g.lineTo(-42, 4); g.lineTo(-36, 10); g.lineTo(-41, 16); g.lineTo(-24, 13); });
    put('#fff', g => { g.moveTo(-28, 8); g.bezierCurveTo(-18, -14, 12, -12, 18, 0); g.bezierCurveTo(16, 18, -14, 22, -28, 8); });
    put('#fff', g => { g.moveTo(8, -4); g.bezierCurveTo(22, 0, 8, -20, 20, -25); g.bezierCurveTo(32, -28, 36, -14, 28, -11); g.bezierCurveTo(22, -8, 28, 2, 16, 8); });
    put(C.orange, g => { g.moveTo(30, -16); g.lineTo(62, -8); g.bezierCurveTo(56, 6, 36, 6, 27, -10); g.closePath(); });
    put(C.yellow, g => { g.moveTo(31, -21); g.lineTo(63, -9); g.lineTo(30, -13); g.closePath(); }, 2.6);
    put(INK, g => g.arc(25, -19, 1.2, 0, TAU), 1.6);
    put('#fff', g => { g.moveTo(8, 0); g.quadraticCurveTo(2, -6 - 34 * flap, -20, -4 - 44 * flap); g.quadraticCurveTo(-24, 2 - 12 * flap, -12, 6); g.closePath(); });
    put(INK, g => { g.moveTo(-12, -4 - 36 * flap); g.lineTo(-20, -4 - 44 * flap); g.lineTo(-22, -1 - 26 * flap); g.closePath(); }, 1.6);
  });
}

/* ---------- The flamingo. Drawn live so every part can react ---------- */
// p: { flap 1 up .. -1 down, fall 0..1, look 'fly' | 'hit' | 'float', t }
export function flamingo(c, p) {
  const { flap, fall, look, t } = p, hit = look === 'hit', float = look === 'float';
  const put = (fill, make, w = 3, line = INK) => ink(c, fill, make, w, line);
  const hx = float ? 24 : hit ? 20 : lerp(37, 30, fall), hy = float ? -44 + Math.sin(t * 2) * 1.5 : hit ? -30 : lerp(-25, -35, fall) + flap * 1.5;
  const wing = (x, y, s, fill, tips) => {
    const pt = (px, py) => [x + px - (1 - Math.abs(s)) * 5 * Math.sign(px), y + py * s];
    put(fill, g => {
      g.moveTo(...pt(11, 1)); g.bezierCurveTo(...pt(13, -17), ...pt(4, -36), ...pt(-16, -50));
      g.quadraticCurveTo(...pt(-14, -42), ...pt(-23, -39)); g.quadraticCurveTo(...pt(-15, -32), ...pt(-25, -27));
      g.quadraticCurveTo(...pt(-16, -20), ...pt(-24, -13)); g.quadraticCurveTo(...pt(-17, -5), ...pt(-13, 3)); g.closePath();
    });
    if (tips) put(INK, g => { g.moveTo(...pt(-3, -40)); g.lineTo(...pt(-16, -50)); g.quadraticCurveTo(...pt(-14, -42), ...pt(-23, -39)); g.quadraticCurveTo(...pt(-12, -36), ...pt(-3, -40)); }, 1.6);
  };

  if (!float) {
    // Legs trail behind; they swing up when it drops and kick out when it bumps
    const kick = hit ? Math.sin(t * 26) * 10 : 0, ly = lerp(15, -10, fall);
    for (const d of [0, 6]) put(null, g => { g.moveTo(-15 + d, 7); g.quadraticCurveTo(-32 + d, 13 + d, -47 + d, ly + d + (d ? -kick : kick)); g.lineTo(-54 + d, ly + d - 4 + (d ? -kick : kick)); });
    wing(5, -5, clamp(flap * 0.9 + 0.12, -0.85, 1), C.rose, false);
  }
  put(C.rose, g => { g.moveTo(-20, 0); g.lineTo(-33, -5); g.lineTo(-30, 1); g.lineTo(-35, 4); g.lineTo(-20, 9); });
  // Neck: ink underneath, pink on top, like the drawing on the homepage
  const neck = g => { g.moveTo(15, 1); g.bezierCurveTo(37, 5, hx - 21, hy + 17, hx - 2, hy + 1); };
  put(null, neck, 14.500); put(null, neck, 8.500, C.pink);
  put(C.pink, g => { g.moveTo(-26, 0); g.bezierCurveTo(-14, -16, 14, -15, 27, -1); g.bezierCurveTo(22, 14, -3, 18, -18, 12); g.bezierCurveTo(-27, 8, -31, 4, -26, 0); });

  c.save(); c.translate(hx, hy); c.rotate(float ? 0.1 : hit ? -0.5 : lerp(0.05, 0.42, fall) - flap * 0.05); c.scale(1.72, 1.72);
  const w = 3 / 1.72;
  put(C.pink, g => g.arc(0, 0, 5, 0, TAU), w);
  put('#fff', g => { g.moveTo(4.5, -1.5); g.bezierCurveTo(10, -2, 11, 2, 8, 6); g.bezierCurveTo(7, 4, 5.5, 3, 3.5, 2.5); g.closePath(); }, w);
  put(INK, g => { g.moveTo(9.3, 2.4); g.lineTo(8, 6); g.lineTo(6.6, 3.7); g.closePath(); }, w * 0.6);
  if (hit) put(null, g => { g.moveTo(-1.6, -2.4); g.lineTo(1.6, 0.8); g.moveTo(1.6, -2.4); g.lineTo(-1.6, 0.8); }, 1.15);
  else if (float) put(null, g => g.arc(0.6, -0.4, 1.7, Math.PI * 1.1, Math.PI * 1.95), 1.1);
  else if (fall > 0.55) { put('#fff', g => g.arc(0.8, -0.8, 2.1, 0, TAU), 0.9); put(INK, g => g.arc(1.3, -0.3, 0.55, 0, TAU), 0.5); }
  else if (t % 3.4 < 0.12) put(null, g => { g.moveTo(-0.8, -0.4); g.lineTo(1.8, -0.4); }, 1);
  else put(INK, g => g.arc(0.5, -0.5, 0.75, 0, TAU), 0.8);
  c.restore();

  if (float) put(null, g => { g.moveTo(-15, 0); g.bezierCurveTo(-5, 6, 8, 5, 16, -2); });
  else wing(-2, -3, hit ? 0.55 + Math.sin(t * 30) * 0.3 : flap, C.pink, true);

  if (float) for (let i = 0; i < 3; i++) {   // a small dizzy halo of petals
    const a = t * 2.6 + i * TAU / 3;
    put([C.yellow, C.lilac, C.green][i], g => g.arc(hx + Math.cos(a) * 19, hy - 17 + Math.sin(a) * 5, 3, 0, TAU), 1.8);
  }
}

/* ---------- Concrete. Every draw function starts at the roof (0, 0) and goes down past the waterline ---------- */
// The hand: a line wanders a little, corners are never square, colour does not quite meet its outline.
const trail = (g, r, pts, wob = 1) => {
  pts.forEach(([x, y], i) => {
    if (!i) return g.moveTo(x, y);
    const [px, py] = pts[i - 1], len = Math.hypot(x - px, y - py) || 1, n = Math.max(1, Math.round(len / 38)), nx = -(y - py) / len, ny = (x - px) / len;
    let off = 0;
    for (let k = 1; k <= n; k++) {
      const next = k === n ? 0 : (r() - 0.5) * 2.2 * wob, mid = (off + next) / 2 + (r() - 0.5) * 2.4 * wob, a = (k - 0.5) / n, b = k / n;
      g.quadraticCurveTo(px + (x - px) * a + nx * mid, py + (y - py) * a + ny * mid, px + (x - px) * b + nx * next, py + (y - py) * b + ny * next); off = next;
    }
  });
};
// A closed shape drawn by hand: flat colour first, slightly off, then the pen, then a second lighter pass on big shapes
const shape = (c, r, fill, pts, w = 3, wob = 1) => {
  const ring = [...pts, pts[0]], xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), big = Math.max(...xs) - Math.min(...xs) + Math.max(...ys) - Math.min(...ys) > 90;
  c.lineJoin = c.lineCap = 'round';
  if (fill) { const d = big ? 1.6 : 0.7; c.save(); c.translate(d * (r() - 0.3), d * (r() - 0.3)); c.beginPath(); trail(c, r, ring, wob); c.fillStyle = fill; c.fill(); c.restore(); }
  if (!w) return;
  c.strokeStyle = INK; c.lineWidth = w; c.beginPath(); trail(c, r, ring, wob); c.stroke();
  if (big) { c.save(); c.globalAlpha = 0.45; c.lineWidth = w * 0.4; c.beginPath(); trail(c, r, ring.map(([x, y]) => [x + (r() - 0.5) * 5, y + (r() - 0.5) * 5]), wob * 1.4); c.stroke(); c.restore(); }
};
const slab = (c, r, fill, x, y, w, h, line = 3, j = 1.6) => {
  const o = () => (r() - 0.5) * 2.6 * j;
  shape(c, r, fill, [[x + o(), y + o()], [x + w + o(), y + o()], [x + w + o(), y + h + o()], [x + o(), y + h + o()]], line * 0.88, Math.min(1, j * 0.7));
};
// Pairs of points, each one a stroke of the pen
const pen = (c, r, pts, w = 3, col = INK) => { c.lineJoin = c.lineCap = 'round'; c.strokeStyle = col; c.lineWidth = w * 0.9; for (let i = 0; i < pts.length; i += 2) { c.beginPath(); trail(c, r, [pts[i], pts[i + 1]], 0.8); c.stroke(); } };
// Shade is hatched, not filled
const hatch = (c, r, x, y, w, h, gap = 7, col = 'rgba(22,22,26,.2)') => { for (let b = y + 8; b < y + h; b += gap + r() * 3) pen(c, r, [[x + r() * 4, b + w * 0.55], [x + w - r() * 3, b]], 1.7, col); };
// Dynamic lines (cables, light on the water) stay plain, so they do not shiver
const line = (c, pts, w = 3, col = INK) => ink(c, null, g => pts.forEach(([x, y], i) => i % 2 ? g.lineTo(x, y) : g.moveTo(x, y)), w, col);
const wear = (c, r, x, y, w, h, n) => { for (let i = 0; i < n; i++) { const a = x + r() * w, b = y + r() * h; pen(c, r, [[a, b], [a + 5 + r() * 6, b + (r() - 0.5) * 2]], 1.6, 'rgba(22,22,26,.28)'); } };

// The irony on the roof: an advert for the view the building has just replaced
function billboard(c, r, x, y) {
  pen(c, r, [[x + 12, y], [x + 12, y - 12], [x + 50, y], [x + 50, y - 12]]);
  slab(c, r, '#fff', x, y - 48, 62, 36, 3, 1);
  ink(c, C.yellow, g => g.arc(x + 45, y - 34, 6, 0, TAU), 1.8);
  ink(c, C.blue, g => { g.moveTo(x + 3, y - 22); g.quadraticCurveTo(x + 18, y - 28, x + 31, y - 22); g.quadraticCurveTo(x + 46, y - 17, x + 59, y - 22); g.lineTo(x + 59, y - 15); g.lineTo(x + 3, y - 15); g.closePath(); }, 1.8);
  c.save(); c.translate(x + 8, y - 45); c.scale(0.52, 0.52); doodle(c, 'flamingo', false, 3.2); c.restore();
}

const BUILD = {
  tower(c, w, h, r) {
    const body = C.concrete[Math.floor(r() * 3)], roof = r();
    if (roof < 0.4) billboard(c, r, w / 2 - 31, 4);
    else if (roof < 0.7) { pen(c, r, [[w * 0.7, 4], [w * 0.7, -26], [w * 0.7 - 8, -18], [w * 0.7 + 8, -18], [w * 0.7 - 5, -11], [w * 0.7 + 5, -11]]); slab(c, r, C.dark, w * 0.2, -10, 24, 14); }
    else { pen(c, r, [[w * 0.3, 4], [w * 0.3, -8], [w * 0.62, 4], [w * 0.62, -8]]); slab(c, r, C.orange, w * 0.24, -28, w * 0.44, 20); }
    slab(c, r, body, 4, 4, w - 8, h);
    hatch(c, r, w - 24, 6, 18, h);
    slab(c, r, body, 0, 2, w, 10);
    const cols = w > 104 ? 4 : 3, cw = (w - 24) / cols;
    for (let y = 26; y < h - 12; y += 32) for (let i = 0; i < cols; i++) {
      const v = r(), x = 12 + i * cw + (cw - 14) / 2;
      slab(c, r, v < 0.2 ? C.yellow : v < 0.75 ? C.blue : C.pit, x, y, 14, 17, 2.2, 0.7);
      if (v > 0.93) slab(c, r, '#fff', x + 1, y + 13, 12, 7, 1.8, 0.5);           // air conditioner
      else if (v < 0.06) pen(c, r, [[x - 2, y + 21], [x + 16, y + 21]], 2);             // a lonely window sill
    }
    wear(c, r, 10, 14, w - 30, h - 40, 5);
  },
  frame(c, w, h, r) {
    for (const x of [12, w * 0.34, w * 0.62, w - 14]) pen(c, r, [[x, 6], [x + (r() - 0.5) * 5, -12 - r() * 12]], 2.6, C.brown);   // bare steel
    slab(c, r, C.pit, 6, 6, w - 12, h);
    const bays = 3, bw = (w - 12) / bays;
    for (let y = 8; y < h; y += 46) for (let i = 0; i < bays; i++) if (r() < 0.4) {
      const x = 6 + i * bw; slab(c, r, C.orange, x, y + 16, bw, 30, 2.2, 1);
      pen(c, r, [[x, y + 26], [x + bw, y + 26], [x, y + 36], [x + bw, y + 36], [x + bw * 0.35, y + 17], [x + bw * 0.35, y + 26], [x + bw * 0.7, y + 26], [x + bw * 0.7, y + 36]], 1.6);
    }
    for (let i = 0; i <= bays; i++) slab(c, r, C.concrete[0], 4 + i * (w - 16) / bays, 6, 8, h, 2.6, 1);
    for (let y = 0; y < h; y += 46) slab(c, r, C.concrete[0], 0, y + 2, w, 11);
    const lx = 6 + bw + 8; pen(c, r, [[lx, 60], [lx + 6, 104], [lx + 12, 60], [lx + 18, 104]], 2.4, C.yellow);
  },
  scaffold(c, w, h, r) {
    slab(c, r, C.concrete[2], 10, 4, w - 20, h);
    for (let y = 22; y < h; y += 44) for (let i = 0; i < 3; i++) slab(c, r, r() < 0.5 ? C.pit : C.sand, 21 + i * (w - 42) / 3, y + 6, 15, 20, 2.2, 1);
    c.save(); c.globalAlpha = 0.82; slab(c, r, C.green, 7, 50, w - 14, 88, 2.6); c.restore();                    // safety net
    for (let i = 0; i < 4; i++) pen(c, r, [[16 + i * (w - 30) / 3.4, 58 + r() * 10], [20 + i * (w - 30) / 3.4, 84 + r() * 30]], 1.8, 'rgba(22,22,26,.35)');
    for (let y = 8, k = 0; y < h; y += 44, k++) {
      pen(c, r, k % 2 ? [[4, y + 40], [w - 4, y]] : [[4, y], [w - 4, y + 40]], 5); pen(c, r, k % 2 ? [[4, y + 40], [w - 4, y]] : [[4, y], [w - 4, y + 40]], 1.8, C.yellow);
      slab(c, r, C.brown, 0, y - 4, w, 7, 2.4, 1);
    }
    for (const x of [4, w / 2, w - 4]) { pen(c, r, [[x, -10], [x, h]], 6.5); pen(c, r, [[x, -10], [x, h]], 2.4, C.yellow); }
  },
  block(c, w, h, r) {
    for (const x of [30, w * 0.55, w - 34]) { ink(c, '#fff', g => g.ellipse(x, -6, 9, 7, -0.5, 0, TAU), 2.4); pen(c, r, [[x, 0], [x + 3, 6]], 2.4); }   // satellite dishes
    slab(c, r, C.concrete[1], 4, 4, w - 8, h); hatch(c, r, w - 28, 6, 22, h);
    slab(c, r, C.concrete[0], 0, 2, w, 11);
    const n = 4, cw = (w - 20) / n;
    for (let y = 24; y < h; y += 42) for (let i = 0; i < n; i++) {
      const x = 12 + i * cw, v = r();
      slab(c, r, v < 0.25 ? C.yellow : C.blue, x + 5, y, cw - 14, 18, 2.2, 1);
      slab(c, r, v > 0.6 ? C.sand : C.concrete[0], x, y + 14, cw - 4, 13, 2.4, 1);                                   // balcony
      if (v > 0.8) { slab(c, r, C.pink, x + 6, y + 9, 7, 10, 1.6, 0.6); slab(c, r, '#fff', x + 16, y + 9, 7, 8, 1.6, 0.6); }   // washing
    }
  },
  chimney(c, w, h, r) {
    const m = w / 2;
    shape(c, r, C.concrete[0], [[m - 17, 6], [m + 17, 6], [m + 23, h], [m - 23, h]], 2.7);
    for (let y = 22, k = 0; k < 3; y += 44, k++) { const a = 17 + y / h * 6, b = 17 + (y + 22) / h * 6; shape(c, r, C.orange, [[m - a, y + r() * 3], [m + a, y - r() * 3], [m + b, y + 22], [m - b, y + 22 + r() * 3]], 2.6); }
    hatch(c, r, m + 8, 8, 9, h);
    slab(c, r, C.dark, m - 21, 2, 42, 9);
    for (let y = 170; y < h; y += 13) pen(c, r, [[m - 8, y], [m + 4, y]], 2);
    pen(c, r, [[m - 8, 164], [m - 8, h], [m + 4, 164], [m + 4, h]], 2);
    wear(c, r, m - 14, 150, 28, h - 170, 3);
  },
  crane(c, w, h, r) {
    const x = 58, m = 24, Y = C.yellow;
    pen(c, r, [[70, 6], [14, 50], [70, 6], [w - 14, 48]], 2.4);
    shape(c, r, Y, [[63, 48], [69, 4], [76, 48]], 2.7);
    slab(c, r, Y, x, 58, m, h, 3, 0.6);                                                     // mast
    for (let y = 92, k = 0; y < h; y += 24, k++) pen(c, r, k % 2 ? [[x, y], [x + m, y + 24]] : [[x + m, y], [x, y + 24]], 2.2);
    slab(c, r, Y, 6, 46, w - 14, 13, 3, 0.8);                                               // arm
    for (let i = 88, k = 0; i < w - 20; i += 13, k++) pen(c, r, k % 2 ? [[i, 47], [i + 13, 58]] : [[i, 58], [i + 13, 47]], 2);
    slab(c, r, C.dark, 8, 50, 28, 26);                                                      // counterweight
    slab(c, r, '#fff', x + 2, 60, 27, 26); slab(c, r, C.blue, x + 14, 64, 12, 11, 2, 0.6);     // cabin
    pen(c, r, [[w - 34, 59], [w - 34, 92]], 2.2);                                             // the hook
    ink(c, null, g => g.arc(w - 36, 97, 5, -Math.PI / 2, Math.PI * 0.85), 3);
  },
  excavator(c, w, h, r) {
    const Y = C.yellow;
    ink(c, C.brown, g => { g.moveTo(-4, h + 4); g.quadraticCurveTo(8, 146, 26, 138); g.quadraticCurveTo(80, 128, 140, 138); g.quadraticCurveTo(166, 150, w + 4, h + 4); g.closePath(); });
    for (let i = 0; i < 9; i++) { const a = 24 + r() * 118, b = 154 + r() * Math.max(12, h - 170); ink(c, r() < 0.5 ? C.concrete[0] : C.sand, g => g.ellipse(a, b, 4 + r() * 4, 3 + r() * 2, r(), 0, TAU), 1.8); }
    shape(c, r, Y, [[84, 98], [106, 14], [120, 10], [120, 24], [104, 104]], 2.7);   // boom
    shape(c, r, Y, [[108, 10], [120, 6], [146, 36], [136, 42]], 2.7);
    ink(c, C.dark, g => { g.moveTo(130, 34); g.lineTo(152, 32); g.quadraticCurveTo(160, 54, 142, 62); g.lineTo(138, 56); g.lineTo(134, 62); g.lineTo(130, 55); g.lineTo(125, 60); g.closePath(); });
    slab(c, r, INK, 28, 116, 88, 22); ink(c, C.dark, g => g.roundRect(26, 116, 92, 22, 11));
    for (const x of [40, 60, 82, 104]) ink(c, C.concrete[0], g => g.arc(x, 127, 5, 0, TAU), 2.2);
    slab(c, r, Y, 28, 86, 80, 28); slab(c, r, '#fff', 66, 66, 32, 38); slab(c, r, C.blue, 72, 72, 20, 16, 2.2, 0.8);
    pen(c, r, [[36, 94], [54, 94], [36, 101], [54, 101]], 2);
  }
};

const LOAD = {
  panel(c, w, h, r) { slab(c, r, C.concrete[0], 2, 2, w - 4, h - 4); slab(c, r, C.blue, 16, 16, 24, 30, 2.6, 1); slab(c, r, C.blue, w - 40, 16, 24, 30, 2.6, 1); wear(c, r, 8, 8, w - 24, h - 16, 4); },
  beams(c, w, h, r) { for (let i = 0; i < 3; i++) { slab(c, r, C.orange, 2 + i * 4, 2 + i * 11, w - 12, 10, 2.8, 0.8); pen(c, r, [[8 + i * 4, 7 + i * 11], [w - 18 + i * 4, 7 + i * 11]], 1.6); } },
  pipes(c, w, h) { for (const [x, y] of [[14, 28], [38, 28], [62, 28], [86, 28], [26, 12], [50, 12], [74, 12]]) { ink(c, C.concrete[1], g => g.arc(x + 6, y + 1, 11.500, 0, TAU)); ink(c, C.pit, g => g.arc(x + 6, y + 1, 5.500, 0, TAU), 2.4); } },
  bucket(c, w, h, r) { shape(c, r, C.dark, [[3, 5], [w - 3, 5], [w - 18, h - 14], [18, h - 14]], 2.7); slab(c, r, C.orange, 20, h - 14, w - 40, 11); slab(c, r, C.concrete[0], 0, 2, w, 9); pen(c, r, [[20, 22], [24, 38]], 2); },
  loo(c, w, h, r) { slab(c, r, C.blue, 3, 10, w - 6, h - 13); slab(c, r, '#fff', 0, 2, w, 10); slab(c, r, C.paper, 11, 20, w - 22, h - 26, 2.4, 1); ink(c, C.pink, g => { g.moveTo(24, 38); g.bezierCurveTo(16, 32, 17, 25, 24, 29); g.bezierCurveTo(31, 25, 32, 32, 24, 38); }, 1.8); pen(c, r, [[33, 45], [33, 50]], 2.4); }
};

/* ---------- The scene ---------- */
export function createArt(canvas, calm) {
  const c = canvas.getContext('2d');
  let W = 0, H = 0, water = 0, k = 1, tiles = {}, sprites = new Map(), bits = [], pops = [], shake = 0, life = 0, crowd = 0, sea = null;

  const sheet = (w, h, draw) => {
    const s = document.createElement('canvas'); s.width = Math.ceil(w * k); s.height = Math.ceil(h * k);
    const g = s.getContext('2d'); g.scale(k, k); draw(g); grain(g, s); return { s, w: s.width / k, h: s.height / k };
  };
  // Coloured pencil: small strokes of light and dark that only stay where there is already colour
  let tooth = null;
  const pencil = () => {
    const n = 320, p = document.createElement('canvas'); p.width = p.height = Math.round(n * k);
    const g = p.getContext('2d'), r = seeded(77), q = p.width / n; g.scale(q, q); g.lineCap = 'round';
    for (let i = 0; i < 2600; i++) {
      const x = r() * n, y = r() * n, l = 5 + r() * 13, a = -0.75 + (r() - 0.5) * 0.35; g.lineWidth = 0.5 + r() * 1.1;
      g.strokeStyle = r() < 0.66 ? `rgba(255,253,246,${0.08 + r() * 0.2})` : `rgba(40,34,60,${0.03 + r() * 0.06})`;
      for (const [dx, dy] of [[0, 0], [n, 0], [0, n], [-n, 0], [0, -n]]) { g.beginPath(); g.moveTo(x + dx, y + dy); g.lineTo(x + dx + Math.cos(a) * l, y + dy + Math.sin(a) * l); g.stroke(); }
    }
    return p;
  };
  const grain = (g, s) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = g.createPattern(tooth, 'repeat'); g.fillRect(0, 0, s.width, s.height); g.restore(); };
  const stamp = (sp, x, y) => c.drawImage(sp.s, x, y, sp.w, sp.h);
  const kept = (key, w, h, draw) => { if (!sprites.has(key)) sprites.set(key, sheet(w, h, draw)); return sprites.get(key); };

  // Wide strips that repeat as the world scrolls. Pencil colours and no ink here: the landscape stays behind.
  const T = 1600;
  const loop = (g, pts, fill, col, w) => {   // a closed soft shape through points
    g.beginPath(); const n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; g.moveTo(...mid(pts[n - 1], pts[0]));
    for (let i = 0; i < n; i++) g.quadraticCurveTo(...pts[i], ...mid(pts[i], pts[(i + 1) % n]));
    if (fill) { g.fillStyle = fill; g.fill(); } if (col) { g.strokeStyle = col; g.lineWidth = w; g.stroke(); }
  };
  const round = (r, x, y, a, b, n, wob) => Array.from({ length: n }, (_, i) => { const t = i / n * TAU + (r() - 0.5) * 0.25, q = 1 + (r() - 0.5) * wob; return [x + Math.cos(t) * a * q, y + Math.sin(t) * b * q]; });
  // A scribble that fills a shape from side to side, the way a child or a tired illustrator does it
  const scribble = (g, r, x, y, a, b, gap, col, w) => { g.beginPath(); let side = 1; for (let v = -b; v <= b; v += gap * (0.7 + r() * 0.6)) { const e = a * Math.sqrt(Math.max(0, 1 - v * v / (b * b))) * (0.72 + r() * 0.3); g[v === -b ? 'moveTo' : 'lineTo'](x + side * e, y + v - side * gap * 0.5); side = -side; } g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
  const makeTiles = () => {
    tooth = pencil();
    // Two rows of trees: a pale one far away, a fuller one on the shore
    const grove = (seed, count, small, big, greens, trunk, ground, edge, deep) => sheet(T, 260, g => {
      g.lineJoin = g.lineCap = 'round';
      const r = seeded(seed), trees = Array.from({ length: count }, (_, i) => ({ x: 70 + (i + r() * 0.8) / count * (T - 140), s: small + r() * (big - small), kind: r(), fill: greens[Math.floor(r() * greens.length)] })).sort((a, b) => b.s - a.s);
      for (const { x, s, kind, fill } of trees) {
        const y = 250 - s * 1.35, lean = (r() - 0.5) * s * 0.12;
        // trunk: two uneven strokes with bark between them
        g.beginPath(); trail(g, r, [[x - s * 0.08, 262], [x - s * 0.05 + lean, y]], 1.6); g.lineTo(x + s * 0.06 + lean, y); trail(g, r, [[x + s * 0.06 + lean, y], [x + s * 0.1, 262]], 1.6); g.lineTo(x - s * 0.08, 262); g.fillStyle = trunk; g.fill();
        pen(g, r, [[[x - s * 0.02, 258], [x + lean, y + s * 0.4]], [[x + s * 0.04, 252], [x + s * 0.03 + lean, y + s * 0.6]]].flat(), 1.5, edge);
        if (kind < 0.42) {   // a round crown, all bumps
          const a = s * (0.72 + r() * 0.2), b = s * (0.62 + r() * 0.14), cy = y - s * 0.28, pts = [];
          const n = 9 + Math.floor(r() * 3); for (let i = 0; i < n; i++) { const t = i / n * TAU, q = 1 + (r() - 0.5) * 0.16; pts.push([x + lean + Math.cos(t) * a * q * 1.14, cy + Math.sin(t) * b * q * 1.14], [x + lean + Math.cos(t + TAU / n / 2) * a * q * 0.9, cy + Math.sin(t + TAU / n / 2) * b * q * 0.9]); }
          loop(g, pts, fill); scribble(g, r, x + lean, cy, a * 0.86, b * 0.86, s * 0.13, deep, 2.2);
          loop(g, pts.map(([u, v]) => [u + (r() - 0.5) * 4 + 1.5, v + (r() - 0.5) * 4 - 1]), null, edge, 2);
        } else if (kind < 0.66) {   // a pine with ragged skirts
          for (let i = 2; i >= 0; i--) {
            const w = s * (0.32 + i * 0.17), t = y - s * 1.12 + i * s * 0.44, b = t + s * 0.72, pts = [[x + lean, t], [x + w * 1.05, b - r() * 5]]; const n = 5;
            for (let q = 1; q < n * 2; q++) pts.push([x + w - q * w / n, b + (q % 2 ? 5 + r() * 5 : -4 - r() * 3)]); pts.push([x - w * 1.05, b - r() * 5]);
            g.beginPath(); trail(g, r, [...pts, pts[0]], 0.7); g.fillStyle = fill; g.fill(); g.strokeStyle = edge; g.lineWidth = 2; g.stroke();
            for (let q = 0; q < 4; q++) { const u = x + (r() - 0.5) * w * 1.1; pen(g, r, [[u, b - s * 0.12], [u + (x - u) * 0.4, b - s * 0.36]], 2, deep); }
          }
        } else if (kind < 0.84) {   // a poplar like a leaf, with veins
          const a = s * 0.32, b = s * 0.98, cy = y - s * 0.42;
          loop(g, round(r, x + lean, cy, a * 1.1, b * 1.06, 11, 0.14), fill); scribble(g, r, x + lean, cy, a * 0.8, b * 0.86, s * 0.15, deep, 2);
          loop(g, round(r, x + lean + 1, cy, a * 1.1, b * 1.06, 11, 0.16), null, edge, 2); pen(g, r, [[x + lean, cy - b * 0.6], [x + lean, y + s * 0.5]], 2, edge);
        } else {   // branches first, a few loose leaves after
          for (const [u, v] of [[-0.55, -0.55], [-0.2, -0.95], [0.25, -0.9], [0.6, -0.5]]) {
            pen(g, r, [[x + lean, y + s * 0.25], [x + lean + u * s * 0.75, y + v * s * 0.8]], 3, trunk);
            loop(g, round(r, x + lean + u * s * 0.8, y + v * s * 0.85, s * 0.34, s * 0.3, 8, 0.25), fill); scribble(g, r, x + lean + u * s * 0.8, y + v * s * 0.85, s * 0.24, s * 0.2, s * 0.11, deep, 1.9);
            loop(g, round(r, x + lean + u * s * 0.8 + 1, y + v * s * 0.85, s * 0.34, s * 0.3, 8, 0.25), null, edge, 1.9);
          }
        }
      }
      // the shore, with grass
      g.beginPath(); g.moveTo(0, 262); for (let x = 0; x <= T; x += 20) g.lineTo(x, 246 - 7 * (Math.sin(x / T * TAU * 4) * 0.6 + Math.sin(x / T * TAU * 9 + 1.3) * 0.4)); g.lineTo(T, 262); g.fillStyle = ground; g.fill();
      for (let x = 6; x < T - 6; x += 7 + r() * 16) pen(g, r, [[x, 256], [x + (r() - 0.5) * 9, 240 - r() * 9]], 1.9, r() < 0.5 ? edge : deep);
    });
    tiles.far = grove(17, 40, 44, 92, ['#E3F0E4', '#DCEDE0', '#E9F3E6'], '#EADFD2', '#E3F0E4', 'rgba(120,170,140,.34)', 'rgba(140,190,158,.26)');
    tiles.near = grove(9, 32, 36, 84, ['#B9E1C6', '#A9D9BA', '#CBE9D3', '#9DD2B0'], '#CDB59C', '#A9D8BA', 'rgba(38,120,84,.5)', 'rgba(46,140,96,.26)');
    tiles.cloud = [0, 1].map(n => sheet(220, 96, g => {
      g.lineJoin = g.lineCap = 'round'; const r = seeded(31 + n * 8), pts = [];
      for (const [x, y] of n ? [[22, 72], [20, 50], [44, 46], [54, 22], [86, 10], [112, 24], [140, 18], [158, 40], [186, 46], [192, 72], [150, 78], [100, 74], [60, 79]] : [[18, 74], [24, 50], [52, 46], [66, 20], [100, 8], [130, 20], [146, 40], [178, 46], [184, 72], [140, 77], [90, 74], [52, 79]]) pts.push([x + (r() - 0.5) * 5, y + (r() - 0.5) * 5]);
      loop(g, pts, '#E1EAF8'); g.save(); loop(g, pts); g.clip(); for (let x = 10; x < 210; x += 11) pen(g, r, [[x, 84], [x + 26, 48 + r() * 12]], 2.2, 'rgba(143,180,242,.3)'); g.restore();
      loop(g, pts.map(([x, y]) => [x + (r() - 0.5) * 4, y + (r() - 0.5) * 4]), null, '#A9C0E6', 2.2);
    }));
    tiles.sun = [32, 38].map(q => sheet(q * 2 + 64, q * 2 + 64, g => {
      g.lineJoin = g.lineCap = 'round'; const r = seeded(5), m = q + 32;
      loop(g, round(r, m, m, q * 1.03, q * 1.03, 12, 0.05), '#F9D77E'); scribble(g, r, m, m, q * 0.9, q * 0.9, 7, 'rgba(240,160,62,.5)', 2.4);
      loop(g, round(r, m + 1, m - 1, q * 1.05, q * 1.05, 12, 0.06), null, '#E9A83C', 2.4);
      for (let i = 0; i < 13; i++) { const a = i / 13 * TAU + r() * 0.2, u = q + 9 + r() * 4, v = u + 7 + r() * 8; pen(g, r, [[m + Math.cos(a) * u, m + Math.sin(a) * u], [m + Math.cos(a) * v, m + Math.sin(a) * v]], 2.7, '#E9A83C'); }
    }));
    sea = c.createPattern(tooth, 'repeat'); sea.setTransform && sea.setTransform(new DOMMatrix().scale(1 / k));
  };
  const strip = (tile, y, offset, alpha = 1) => {
    if (alpha <= 0.01) return; c.globalAlpha = alpha;
    for (let x = -(((offset % T) + T) % T); x < W; x += T) stamp(tile, x, y);
    c.globalAlpha = 1;
  };

  /* small pieces: petals, feathers, drops, dust */
  const bit = (x, y, vx, vy, size, fill, life, g = 500, shape = 'petal') => { if (bits.length < 140) bits.push({ x, y, vx, vy, size, fill, life, max: life, g, shape, a: Math.random() * 6, spin: (Math.random() - 0.5) * 9 }); };
  const burst = (x, y, n, fills, power, g, shape) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = power * (0.4 + Math.random() * 0.6); bit(x, y, Math.cos(a) * v, Math.sin(a) * v - power * 0.3, 4 + Math.random() * 4, fills[i % fills.length], 0.6 + Math.random() * 0.5, g, shape); } };

  const creature = (g, i, t) => {
    if (i.kind === 'bird') return smallBird(g, Math.sin(t * 15 + i.phase));
    if (i.kind === 'pelican') return pelican(g, Math.sin(t * 7 + i.phase));
    const size = { tree: 2.1, reeds: 1.8, flamingo: 1.95, flower: 1.55, lily: 1.400, butterfly: 1.120, fish: 1.250 }[i.kind];
    const sp = kept('item-' + i.kind, 58 * size, 58 * size, q => { q.scale(size, size); q.translate(5, 5); doodle(q, i.kind, true, 2.7 / size); });
    g.save();
    if (i.kind === 'butterfly') { g.rotate(0.25 + Math.sin(t * 2 + i.phase) * 0.15); g.scale(0.35 + 0.65 * Math.abs(Math.sin(t * 9 + i.phase)), 1); }
    else if (i.kind === 'fish') { const s = Math.sin(t * 1.900 + i.phase), up = Math.cos(t * 1.900 + i.phase) * Math.sign(s); g.scale(-1, 1); g.rotate(up * 0.9); }
    else if (i.rooted) { g.translate(0, 22 * size); g.rotate(Math.sin(t * 1.600 + i.phase) * (i.kind === 'flamingo' ? 0.02 : 0.05)); g.translate(0, -22 * size); }
    g.drawImage(sp.s, -sp.w / 2, -sp.h / 2, sp.w, sp.h); g.restore();
  };

  const obstacle = (o, t) => {
    const sp = kept('o' + o.id, o.w + 24, o.h + 96, g => { g.translate(12, 58); BUILD[o.kind](g, o.w, o.h + 36, seeded(o.seed + 7)); });
    if (o.kind === 'chimney') for (let i = 0; i < 4; i++) {   // smoke
      const p = (t * 0.32 + i / 4) % 1; c.globalAlpha = (1 - p) * 0.75; const u = o.x + o.w / 2 + p * 46, v = o.top - 4 - p * 66, q = 6 + p * 15;
      ink(c, null, g => { g.moveTo(u, v); for (let a = 0; a < 15; a++) g.lineTo(u + Math.cos(a * 0.9 + i) * q * a / 14, v + Math.sin(a * 0.9 + i) * q * a / 14 * 0.86); }, 2.2, '#9A93A6'); c.globalAlpha = 1;
    }
    stamp(sp, o.x - 12, o.top - 58);
    const g = o.hang; if (!g) return;
    const lp = kept('l' + o.id, g.w + 16, g.h + 16, q => { q.translate(8, 8); LOAD[g.load](q, g.w, g.h, seeded(o.seed + 3)); });
    const x = o.x + o.w / 2, hook = Math.max(-20, g.y - 30);
    c.save(); c.translate(x, 0); c.rotate(calm ? 0 : Math.sin(t * 1.3 + o.id) * 0.006); c.translate(-x, 0);
    line(c, [[x, -10], [x, hook]], 3.4);
    line(c, [[x, hook + 8], [x - g.w * 0.36, g.y + 5], [x, hook + 8], [x + g.w * 0.36, g.y + 5]], 2.4);
    ink(c, C.yellow, q => q.arc(x, hook + 3, 7, 0, TAU)); stamp(lp, o.x + g.x - 8, g.y - 8);
    c.restore();
  };

  const wave = (x, t) => water + Math.sin(x * 0.021 + t * 1.4) * 2.6 + Math.sin(x * 0.047 - t * 0.9) * 1.6;
  const lagoon = (world, t) => {
    const s = world.dist, path = g => { g.moveTo(-10, wave(s - 10, t)); for (let x = 0; x <= W + 20; x += 16) g.lineTo(x, wave(x + s, t)); };
    c.beginPath(); path(c); c.lineTo(W + 20, H + 10); c.lineTo(-10, H + 10); c.closePath(); c.fillStyle = C.blue; c.fill();
    c.fillStyle = C.deep; c.beginPath(); c.moveTo(-10, H + 10); for (let x = -10; x <= W + 20; x += 20) c.lineTo(x, water + 50 + Math.sin((x + s) * 0.013 + t * 0.6) * 5); c.lineTo(W + 20, H + 10); c.fill();
    // paper grain that travels with the water
    c.save(); c.beginPath(); path(c); c.lineTo(W + 20, H + 10); c.lineTo(-10, H + 10); c.closePath(); c.clip(); c.translate(-(s % 320), 0); c.fillStyle = sea; c.fillRect(-10, water - 10, W + 350, H - water + 30); c.restore();
    // rows of small waves, each one a quick turn of the wrist
    c.lineJoin = c.lineCap = 'round';
    for (let row = 0; row < 4; row++) {
      const gap = 74 + row * 13, y0 = water + 18 + row * 17, drift = s + t * (5 + row * 3) * (row % 2 ? -1 : 1);
      for (let i = Math.floor(drift / gap) - 1; i * gap - drift < W + 60; i++) {
        const q = Math.abs(Math.sin(i * 12.9 + row * 4.1)), z = q * 97 % 1; if (z < 0.24) continue;
        const x = i * gap - drift + q * 34, y = y0 + z * 7 + Math.sin(t * 1.7 + i) * 1.3, l = 8 + q * 7, turns = z > 0.66 ? 3 : 2;
        c.beginPath(); c.moveTo(x, y); for (let n = 0; n < turns; n++) c.quadraticCurveTo(x + (n + 0.5) * l, y + (n % 2 ? 4 : -6) * (0.7 + z * 0.4), x + (n + 1) * l, y + (z - 0.5) * 2);
        c.strokeStyle = z > 0.55 ? 'rgba(255,255,255,.85)' : 'rgba(58,92,178,.5)'; c.lineWidth = z > 0.55 ? 2.3 : 2; c.stroke();
      }
    }
    ink(c, null, path, 2.7);
    c.save(); c.globalAlpha = 0.5; ink(c, null, g => { g.moveTo(-10, wave(s - 10, t) + 4); for (let x = 0; x <= W + 20; x += 16) g.lineTo(x, wave(x + s, t) + 4 + Math.sin((x + s) * 0.09) * 1.8); }, 1.2); c.restore();
    for (const o of world.obstacles) ink(c, null, g => { for (const [u, v, y] of [[-8, o.w * 0.42, 10], [o.w * 0.52, o.w + 8, 14]]) { g.moveTo(o.x + u, water + y); g.bezierCurveTo(o.x + u + (v - u) * 0.35, water + y - 4, o.x + u + (v - u) * 0.6, water + y + 4, o.x + v, water + y - 1); } }, 2.3, 'rgba(255,255,255,.75)');
  };

  // Plants that come back to the shore as the score grows. Flat, no ink: company, not targets.
  const regrowth = (world, t) => {
    const s = world.dist * 1.08, gap = 88;
    for (let i = Math.floor(s / gap) - 1; i * gap - s < W + 60; i++) {
      const q = Math.abs(Math.sin(i * 78.233 + 2)), grown = clamp((life * 1.15 + 0.14 - q) * 5); if (!grown) continue;
      const x = i * gap - s + q * 40, y = H + 6, sway = Math.sin(t * 1.3 + i) * 3;
      if (i % 3) {
        for (let j = 0; j < 4; j++) { const hgt = (28 + ((q * 37 + j * 0.37) % 1) * 30) * grown, lx = x + j * 9; ink(c, null, g => { g.moveTo(lx, y); g.quadraticCurveTo(lx, y - hgt * 0.6, lx + (j - 1.5) * 4 + sway, y - hgt); }, 5, j % 2 ? '#55B37F' : C.leaf); }
      } else {
        ink(c, '#6DBF8B', g => g.ellipse(x + 20, y - 24, 26 * grown, 7 * grown, 0, 0.3, TAU - 0.25), 0);
        if (q < 0.5) ink(c, '#FBD3E2', g => { for (const a of [-0.7, 0, 0.7]) g.ellipse(x + 20 + a * 12, y - 32, 4.500 * grown, 9 * grown, a, 0, TAU); }, 0);
      }
    }
  };

  const flocks = (world, t) => {   // more birds in the sky, and pink neighbours on the far shore
    const n = Math.round(2 + life * 9);
    for (let i = 0; i < n; i++) {
      const span = W + 200, x = span - ((t * (16 + i % 3 * 5) + world.dist * 0.12 + i * 163) % span) - 100, y = 70 + (i * 61 % 150) + Math.sin(t + i) * 6, f = Math.sin(t * 6 + i) * 4;
      ink(c, null, g => { g.moveTo(x - 9, y - 3 - f); g.quadraticCurveTo(x - 3, y - 4, x, y); g.quadraticCurveTo(x + 3, y - 4, x + 9, y - 3 - f); }, 2.2, 'rgba(22,22,26,.32)');
    }
    const s = world.dist * 0.45;
    for (let i = Math.floor(s / 150) - 1; i * 150 - s < W + 40; i++) {
      const q = Math.abs(Math.sin(i * 41.7)); if (q > life * 1.200 - 0.05) continue;
      const x = i * 150 - s + q * 90, y = water - 4, col = '#F3BFD3';
      ink(c, null, g => { g.moveTo(x, y); g.lineTo(x, y - 15); }, 2, col); ink(c, col, g => g.ellipse(x, y - 19, 9, 5, 0, 0, TAU), 0);
      ink(c, null, g => { g.moveTo(x + 6, y - 20); g.bezierCurveTo(x + 15, y - 24, x + 3, y - 31, x + 10, y - 35); g.lineTo(x + 14, y - 32); }, 3, col);
    }
  };

  const pose = (world, t) => {
    const b = world.bird, f = b.sinceFlap;
    if (world.state === 'ready' || world.waiting) return { flap: Math.sin(t * 5.200), fall: 0, look: 'fly', t };
    if (world.state === 'crashed') return { flap: 0.6, fall: 0.6, look: b.afloat ? 'float' : 'hit', t };
    const flap = f < 0.07 ? lerp(0.3, 1, f / 0.07) : f < 0.2 ? lerp(1, -0.85, (f - 0.07) / 0.13) : f < 0.42 ? lerp(-0.85, 0.55, (f - 0.2) / 0.22) : 0.55 + 0.35 * clamp((f - 0.42) * 3) + Math.sin(t * 24) * 0.04;
    return { flap, fall: clamp((b.vy - 120) / 380), look: 'fly', t };
  };

  return {
    resize(w, h, scale) { W = w; H = h; water = h - 84; if (Math.abs(scale - k) > 0.001 || !tiles.near) { k = scale; sprites.clear(); makeTiles(); } },
    react(e) {
      if (e.type === 'pick') {
        const i = e.item; pops.push({ item: i, x: i.x, y: i.y, points: e.points, age: 0 });
        burst(i.x, i.y, e.points > 1 ? 16 : 8, [C.pink, C.yellow, C.green, '#fff'], e.points > 1 ? 240 : 170, 320);
      }
      if (e.type === 'pass') pops.push({ x: -1, points: 1, age: 0 });
      if (e.type === 'hit') { shake = calm ? 0 : 1; burst(e.x, e.y, 12, [C.pink, C.rose], 260, 260, 'feather'); burst(e.x, e.y, 9, C.concrete, 210, 700, 'dust'); }
      if (e.type === 'splash' || e.type === 'skim') { const n = e.type === 'splash' ? 14 : 7; for (let i = 0; i < n; i++) bit(e.x + (Math.random() - 0.5) * 40, water, (Math.random() - 0.5) * 220, -120 - Math.random() * (n * 16), 3 + Math.random() * 3, i % 2 ? '#fff' : C.blue, 0.8, 900, 'drop'); }
    },
    celebrate(seconds) { crowd = calm ? Math.min(seconds, 0.6) : seconds; },
    forget() { bits = []; pops = []; crowd = 0; shake = 0; life = 0; sprites.forEach((_, key) => { if (key[0] === 'o' || key[0] === 'l') sprites.delete(key); }); },

    draw(world, t, dt) {
      life += (clamp(world.score / 40) - life) * Math.min(1, dt * 1.5);
      const alive = new Set(world.obstacles.map(o => String(o.id)));
      for (const key of sprites.keys()) if ((key[0] === 'o' || key[0] === 'l') && !alive.has(key.slice(1))) sprites.delete(key);

      c.setTransform(k, 0, 0, k, 0, 0);
      c.clearRect(-2, -2, W + 4, H + 4);   // no sky of its own: the page shows through
      if (shake > 0) { shake = Math.max(0, shake - dt * 3.200); c.translate(Math.sin(t * 90) * 6 * shake, Math.cos(t * 70) * 4 * shake); }
      const s = world.dist, tall = H > 700, sun = W * (tall ? 0.5 : 0.885);
      { const sp = tiles.sun[tall ? 0 : 1]; stamp(sp, sun - sp.w / 2, H * (tall ? 0.072 : 0.25) - sp.h / 2); }
      [0.17, 0.82, 0.95].forEach((from, i) => { const span = W + 300; stamp(tiles.cloud[i % 2], span - ((t * 4 + s * 0.06 + from * span) % span) - 220, 14 + (i * 47 % 96)); });
      flocks(world, t);
      strip(tiles.far, water - 252, s * 0.18 + 500);
      strip(tiles.near, water - 254 + (1 - clamp(life * 1.4)) * 40, s * 0.42);   // the shore wood grows with the score

      for (const i of world.items) if (i.kind === 'fish') { c.save(); c.translate(i.x, i.y); creature(c, i, t); c.restore(); }
      for (const o of world.obstacles) obstacle(o, t);
      const b = world.bird;
      for (const i of world.items) if (i.rooted && i.kind !== 'fish') { c.save(); c.translate(i.x, i.y); creature(c, i, t); c.restore(); }
      if (!b.afloat) lagoon(world, t);
      for (const i of world.items) if (!i.rooted) { c.save(); c.translate(i.x, i.y); creature(c, i, t); c.restore(); }

      if (world.state !== 'gone') {
        const bob = world.state === 'ready' ? Math.sin(t * 2) * 9 : b.afloat ? Math.sin(t * 1.8) * 2 : 0;
        c.save(); c.translate(b.x, b.y + bob); c.rotate(b.angle + (b.afloat ? Math.sin(t * 1.4) * 0.04 : 0)); flamingo(c, pose(world, t)); c.restore();
      }
      if (b.afloat) lagoon(world, t);
      regrowth(world, t);

      if (crowd > 0) {   // a new record: the lagoon comes out to celebrate
        crowd -= dt;
        if (Math.random() < dt * 15) { const side = Math.random(), x = side < 0.5 ? Math.random() * W * 0.24 : W - Math.random() * W * 0.24; bit(x, H, (W / 2 - x) * 0.12 + (Math.random() - 0.5) * 80, -420 - Math.random() * 330, 15 + Math.random() * 9, '', 2.6, 260, ['flower', 'butterfly', 'bird', 'lily'][Math.floor(Math.random() * 4)]); }
      }
      bits = bits.filter(p => (p.life -= dt) > 0);
      for (const p of bits) {
        p.vy += p.g * dt; p.vx *= 1 - dt * 0.8; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.spin * dt * 0.6;
        c.save(); c.translate(p.x, p.y); c.globalAlpha = clamp(p.life * 3);
        if (paths[p.shape] || p.shape === 'bird') { const z = p.size / 24; c.rotate(Math.sin(p.a) * 0.4); c.scale(z * 1.2, z * 1.2); creature(c, { kind: p.shape, phase: p.a, rooted: false }, t); }
        else if (p.shape === 'feather') { c.rotate(p.a); ink(c, p.fill, g => { g.moveTo(-9, 0); g.quadraticCurveTo(0, -7, 10, 0); g.quadraticCurveTo(0, 6, -9, 0); }, 2); }
        else if (p.shape === 'petal') { c.rotate(p.a); ink(c, p.fill, g => g.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, TAU), 1.8); }
        else ink(c, p.fill, g => g.arc(0, 0, p.size, 0, TAU), 1.8);
        c.restore();
      }

      pops = pops.filter(p => (p.age += dt) < 0.9);
      c.textAlign = 'center'; c.lineJoin = 'round';
      for (const p of pops) {
        const q = p.age / 0.9, x = p.x < 0 ? b.x : p.x, y = p.x < 0 ? b.y - 40 : p.y;
        if (p.item) {
          const z = 1 + Math.sin(Math.min(1, q * 2) * Math.PI) * 0.35;
          c.save(); c.globalAlpha = clamp(1.4 - q * 2.400); c.translate(x + q * 30, y - q * q * 160); c.scale(z, z); creature(c, p.item, t); c.restore();
          if (q < 0.4) for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.3, r1 = 36 + q * 60, r2 = r1 + 11 * (1 - q * 2.5); line(c, [[x + Math.cos(a) * r1, y + Math.sin(a) * r1], [x + Math.cos(a) * r2, y + Math.sin(a) * r2]], 3); }
        }
        c.globalAlpha = clamp(2.600 - q * 2.8); c.font = (p.points > 1 ? 44 : p.item ? 34 : 26) + 'px Schoolbell, "Comic Sans MS", cursive';
        c.strokeStyle = C.paper; c.lineWidth = 8; c.fillStyle = INK;
        const ty = y - 38 - q * 46; c.strokeText('+' + p.points, x, ty); c.fillText('+' + p.points, x, ty); c.globalAlpha = 1;
      }
    }
  };
}
