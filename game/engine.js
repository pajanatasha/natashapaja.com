// Save the lagoon: the rules. No drawing and no DOM here, so it can be tested on its own.
// Distances are in "world units": the scene is always 640 units high (760 on tall screens).

export const RULES = {
  step: 1 / 120,
  special: 3
};
// How the flight feels. Fingers are slower than a space bar: softer fall, wider gaps, calmer pace, kinder edges.
export const FEEL = {
  keys:  { gravity: 1500, flap: -432, maxFall: 620, gap: 1,    pace: 1,    slim: 0,   reach: 29 },
  touch: { gravity: 1080, flap: -365, maxFall: 430, gap: 1.14, pace: 0.88, slim: 2.5, reach: 38 }
};
// Each pair runs from the start of a flight to its hardest moment
export const LEVELS = {
  //        free space between concrete, seconds between obstacles, chance of a hanging load, pace, how much faster it gets, obstacles until it gets hard
  easy:   { gap: [300, 236], every: [2.35, 1.75], loads: [0.12, 0.55], pace: 0.86, speedUp: 1.25, climb: 30 },
  medium: { gap: [262, 190], every: [2.0, 1.36],  loads: [0.35, 0.9],  pace: 1,    speedUp: 1.5,  climb: 20 },
  hard:   { gap: [222, 168], every: [1.6, 1.14],  loads: [0.65, 1],    pace: 1.18, speedUp: 1.55, climb: 14 }
};

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Obstacles that stand in the water. boxes(w, h) are the solid parts, measured from the top left corner.
export const KINDS = {
  tower:     { w: [92, 116],  h: [120, 999], boxes: (w, h) => [[5, 3, w - 10, h]] },
  frame:     { w: [104, 128], h: [120, 999], boxes: (w, h) => [[5, 3, w - 10, h]] },
  scaffold:  { w: [96, 120],  h: [120, 999], boxes: (w, h) => [[5, 3, w - 10, h]] },
  block:     { w: [156, 184], h: [120, 280], boxes: (w, h) => [[6, 3, w - 12, h]] },
  chimney:   { w: [72, 80],   h: [210, 999], boxes: (w, h) => [[16, 4, w - 32, h]] },
  crane:     { w: [204, 204], h: [230, 999], boxes: (w, h) => [[62, 6, 16, 44], [6, 46, 190, 14], [56, 46, 28, h]] },
  excavator: { w: [172, 172], h: [120, 230], boxes: (w, h) => [[24, 72, 82, 70], [92, 14, 34, 74], [120, 18, 34, 36], [16, 134, 140, h]] }
};
// Things that hang from a crane cable
export const LOADS = { panel: [98, 66], beams: [132, 36], pipes: [112, 42], bucket: [62, 62], loo: [48, 74] };

const AIR = ['butterfly', 'bird', 'butterfly', 'bird'];
const GROUND = ['lily', 'reeds', 'tree', 'flower', 'fish', 'lily'];
export const SPECIAL = { pelican: true, flamingo: true };
// How far above the water the middle of each rooted plant or animal sits
const RISE = { lily: 20, reeds: 42, tree: 48, flower: 36, flamingo: 46, fish: 0 };

export function createWorld(w, h, rand = Math.random, name = 'medium', touch = false) {
  let mode = LEVELS[name];
  const feel = touch ? FEEL.touch : FEEL.keys;
  const world = {
    w, h, water: h - 84, time: 0, speed: 0, dist: 0, state: 'ready',
    score: 0, passed: 0, picked: 0, level: 0,
    bird: { x: 0, y: 0, vx: 0, vy: 0, angle: 0, sinceFlap: 9, afloat: false },
    obstacles: [], items: [], events: []
  };
  let nextAt = 0, lastGapY = 0, lastKind = '', lastRight = 0, id = 0, sinceSpecial = 0;
  const pick = list => list[Math.floor(rand() * list.length)];
  const between = (a, b) => a + (b - a) * rand();
  const home = () => world.w * (world.w < 700 ? 0.24 : 0.22);
  const base = () => clamp(150 + world.w * 0.075, 178, 240) * mode.pace * feel.pace;
  const say = (type, data) => world.events.push({ type, ...data });

  const obstacle = (kind, x, height, hang) => {
    const k = KINDS[kind], width = Math.round(between(...k.w));
    const o = { id: ++id, kind, x, w: width, top: world.water - height, h: height, seed: Math.floor(rand() * 1e6), hang: null, passed: false };
    if (hang) { const [lw, lh] = LOADS[hang.load]; o.hang = { load: hang.load, w: lw, h: lh, x: width / 2 - lw / 2, y: hang.bottom - lh }; }
    world.obstacles.push(o);
    return o;
  };

  const item = (kind, x, y, rooted) => world.items.push({ id: ++id, kind, x, y, y0: y, rooted, phase: rand() * 6.28, taken: false });

  // The start screen: nature on the left, concrete on the right. The buildings are also the first obstacles.
  world.reset = () => {
    Object.assign(world, { state: 'ready', time: 0, speed: 0, dist: 0, score: 0, passed: 0, picked: 0, level: 0, obstacles: [], items: [] });
    const wide = world.w >= 700;
    Object.assign(world.bird, { x: world.w * (wide ? 0.15 : 0.3), y: world.h * (wide ? 0.42 : 0.735), vx: 0, vy: 0, angle: 0, sinceFlap: 9, afloat: false });
    let last;
    if (wide) { obstacle('tower', world.w * 0.78, 262); last = obstacle('crane', world.w * 0.78 + 124, 292); }
    else last = obstacle('tower', world.w * 0.79, 150);
    for (const [k, x] of wide ? [['reeds', 0.055], ['flamingo', 0.31], ['lily', 0.42]] : [['reeds', 0.09], ['lily', 0.5]]) item(k, world.w * x, world.water - RISE[k], true);
    lastKind = last.kind; lastRight = last.x + last.w; lastGapY = wide ? world.water * 0.5 : last.top - 130;
    nextAt = last.x + base() * mode.every[0] * (wide ? 1.25 : 1.05);
    sinceSpecial = 0;
  };

  world.resize = (nw, nh) => {
    const tall = nh !== world.h;
    world.w = nw; world.h = nh; world.water = nh - 84;
    if (world.state === 'ready' || tall) world.reset();
  };

  world.setLevel = next => { mode = LEVELS[next]; if (world.state === 'ready') world.reset(); };

  // With wait, the flamingo hovers until the first tap
  world.start = (wait = false) => { world.reset(); world.state = 'flying'; world.speed = base(); world.waiting = wait; if (!wait) world.flap(); };

  world.flap = () => {
    if (world.state !== 'flying') return;
    world.waiting = false; world.bird.vy = feel.flap; world.bird.sinceFlap = 0; say('flap');
  };

  const spawn = () => {
    const d = world.level, water = world.water;
    const gap = lerp(...mode.gap, d) * feel.gap * between(0.96, 1.08);
    // On narrow or touch screens, never ask for a bigger climb than there is time for
    const time = (nextAt - lastRight) / Math.max(world.speed, 1), narrow = touch || world.w < 700;
    const reach = Math.min(lerp(110, 190, d), narrow ? 135 * time : 999);
    const gapY = clamp(lastGapY + between(-reach, reach), gap / 2 + 56, water - gap / 2 - 124);
    const height = water - (gapY + gap / 2);
    const fits = Object.keys(KINDS).filter(k => k !== lastKind && height >= KINDS[k].h[0] && height <= KINDS[k].h[1] && (world.passed > 3 || k !== 'block'));
    const kind = pick(fits), roof = gapY - gap / 2;
    const loads = Object.keys(LOADS).filter(l => roof - LOADS[l][1] > 24);
    const hang = world.passed > 0 && loads.length && rand() < lerp(...mode.loads, d) ? { load: pick(loads), bottom: roof } : null;
    const o = obstacle(kind, nextAt, height, hang);

    // One living thing between two obstacles, most of the time
    const x = (lastRight + o.x) / 2, room = o.x - lastRight;
    if (room > 110 && rand() < 0.88) {
      const low = Math.min(lastGapY, gapY) > water * 0.42;   // only ask for a dive when there is time to climb again
      sinceSpecial++;
      const airY = clamp((lastGapY + gapY) / 2 + between(-50, 50), 70, water - 90);
      if (sinceSpecial > 4 && rand() < 0.3) {
        sinceSpecial = 0;
        if (low && rand() < 0.55) item('flamingo', x, water - RISE.flamingo, true); else item('pelican', x, airY, false);
      } else if (low && rand() < 0.62) { const k = pick(GROUND); item(k, x, water - RISE[k], true); }
      else item(pick(AIR), x, airY, false);
    }
    lastGapY = gapY; lastKind = kind; lastRight = o.x + o.w;
    nextAt = o.x + o.w / 2 + world.speed * lerp(...mode.every, d) * between(0.94, 1.12);
    // Never closer than the flamingo can manage, even after a wide building
    nextAt = Math.max(nextAt, lastRight + 120);
  };

  // The flamingo is two circles: body and head. Legs and wing tips never count.
  const parts = () => {
    const b = world.bird, s = Math.sin(b.angle), c = Math.cos(b.angle);
    return [[b.x, b.y + 1, 14 - feel.slim], [b.x + 34 * c + 25 * s, b.y + 34 * s - 25 * c, 8 - feel.slim]];
  };
  const touches = (x, y, w, h) => parts().some(([cx, cy, r]) => {
    const dx = cx - clamp(cx, x, x + w), dy = cy - clamp(cy, y, y + h);
    return dx * dx + dy * dy < r * r;
  });
  const hits = o => {
    if (KINDS[o.kind].boxes(o.w, o.h).some(([x, y, w, h]) => touches(o.x + x, o.top + y, w, h))) return true;
    const g = o.hang; if (!g) return false;
    return touches(o.x + g.x + 4, g.y + 2, g.w - 8, g.h - 5) || touches(o.x + o.w / 2 - 2, -200, 4, g.y + 200);
  };

  const step = dt => {
    const b = world.bird;
    world.time += dt; b.sinceFlap += dt;
    if (world.state === 'ready') return;
    if (world.waiting) { b.x += (home() - b.x) * Math.min(1, dt * 2.2); b.y += Math.cos(world.time * 3) * 14 * dt; return; }

    if (world.state === 'flying') {
      world.level = 1 - Math.exp(-world.passed / mode.climb);
      world.speed += (base() * lerp(1, mode.speedUp, world.level) - world.speed) * Math.min(1, dt * 0.8);
      b.x += (home() - b.x) * Math.min(1, dt * 2.2);
    } else world.speed *= Math.exp(-dt * 6);   // after a crash the world glides to a stop

    const move = world.speed * dt;
    world.dist += move; nextAt -= move; lastRight -= move;
    for (const o of world.obstacles) o.x -= move;
    for (const i of world.items) {
      i.x -= move;
      const t = world.time * (i.kind === 'fish' ? 1.9 : 2.4) + i.phase;
      if (i.kind === 'fish') i.y = i.y0 + 26 - Math.abs(Math.sin(t)) * 118;
      else if (!i.rooted) i.y = i.y0 + Math.sin(t) * 9;
    }
    world.obstacles = world.obstacles.filter(o => o.x + o.w > -80);
    world.items = world.items.filter(i => i.x > -80 && !i.taken);

    b.vy = Math.min(feel.maxFall, b.vy + feel.gravity * dt);
    if (!b.afloat) b.y += b.vy * dt;

    if (world.state === 'crashed') {
      b.x += b.vx * dt; b.vx *= Math.exp(-dt * 2);
      b.x = Math.max(56, b.x);
      if (!b.afloat) b.angle -= dt * 5.5;
      if (!b.afloat && b.vy > 0 && b.y > world.water - 8) { b.afloat = true; b.angle = 0; b.y = world.water - 8; say('splash', { x: b.x }); }
      return;
    }

    const lean = clamp(b.vy / 620, -0.45, 0.8);
    b.angle += (lean * 0.75 - b.angle) * Math.min(1, dt * 9);
    if (b.y < 44) { b.y = 44; b.vy = Math.max(b.vy, 0); }
    // The lagoon is on the flamingo's side: touching the water is a soft bounce, not the end
    if (b.y > world.water - 16) { b.y = world.water - 16; b.vy = -330; b.sinceFlap = 0; say('skim', { x: b.x }); }

    if (nextAt < world.w + 60) spawn();

    for (const i of world.items) {
      if (!parts().some(([x, y, r]) => Math.hypot(x - i.x, y - i.y) < r + feel.reach)) continue;
      const points = SPECIAL[i.kind] ? RULES.special : 1;
      i.taken = true; world.picked++; world.score += points;
      say('pick', { item: i, points });
    }
    for (const o of world.obstacles) {
      if (hits(o)) {
        world.state = 'crashed'; b.vy = -330; b.vx = -90;
        say('hit', { x: b.x + 22, y: b.y - 6 });
        return;
      }
      if (!o.passed && o.x + o.w < b.x) { o.passed = true; world.passed++; world.score++; say('pass', { points: 1 }); }
    }
  };

  // Fixed steps, so the flight feels the same on every screen
  let rest = 0;
  world.update = seconds => {
    rest += Math.min(seconds, 0.1);
    while (rest >= RULES.step) { step(RULES.step); rest -= RULES.step; }
  };

  world.reset();
  return world;
}
