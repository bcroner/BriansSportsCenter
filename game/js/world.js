// Courses and scenery. Everything is generated from the lists below, so a new course is a few lines.
(function (root) {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
    return mix(mix(hash(i, j), hash(i + 1, j), a), mix(hash(i, j + 1), hash(i + 1, j + 1), a), b);
  }
  const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.1 + 9, y * 2.1) * .28 + noise(x * 4.3, y * 4.3 + 5) * .17;
  function rng(seed) { return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }

  // Closed loop from a radius function: n control points around a centre.
  const loop = (n, r, cx = 0, cz = 0) => Array.from({ length: n }, (_, i) => {
    const a = i / n * Math.PI * 2, q = r(a, i); return [cx + Math.cos(a) * q, cz + Math.sin(a) * q];
  });

  const DAY = { sky: '#3f9fe0', low: '#d9f0f4', fog: 2600, sun: '#fff3d6', sunAt: [.5, .75, .35], ambient: .62 };
  const LOOKS = {
    solmara: { ...DAY, water: ['#0a7fa0', '#45d2cc'], ground: ['#efd9a0', '#5fa34a', '#3d7f45', '#8a7d6a', '#5a4a48'], plants: ['palm', 'leaf', 'leaf'], count: 900 },
    canyon:  { ...DAY, sky: '#4a9ad8', low: '#ffe3bf', water: ['#2d6f62', '#69ab86'], ground: ['#c9a56e', '#7f9a4c', '#b56a3f', '#c4774a', '#d99a66'], plants: ['pine', 'leaf'], count: 800, fog: 1500 },
    mangrove:{ ...DAY, sky: '#7fb8c9', low: '#fbe6c0', water: ['#41685a', '#8cae83'], ground: ['#a58f63', '#5b8a45', '#467a3c', '#467a3c', '#467a3c'], plants: ['mangrove', 'mangrove', 'palm'], count: 1500, fog: 1000 },
    reef:    { ...DAY, sky: '#2f9be6', low: '#dff8f3', water: ['#07a3b5', '#7ff0dc'], ground: ['#fff0c8', '#73b65a', '#4b9550', '#7a8a62', '#7a8a62'], plants: ['palm'], count: 700 },
    arctic:  { sky: '#5c86b4', low: '#ffd9c4', fog: 2000, sun: '#ffd2a8', sunAt: [.8, .22, .3], ambient: .66, water: ['#0f4058', '#4f93a6'], ground: ['#6d7478', '#6a766c', '#8d979c', '#e8f1f6', '#ffffff'], plants: ['rock'], count: 260, ice: 90, flakes: true },
    antarctic:{ sky: '#3b7fc0', low: '#e6f4fb', fog: 2300, sun: '#fffaf0', sunAt: [-.4, .5, .6], ambient: .75, water: ['#0b3c63', '#4aa3c2'], ground: ['#dcebf4', '#f2f9fd', '#ffffff', '#ffffff', '#ffffff'], plants: [], count: 0, ice: 130, penguins: 160, flakes: true },
    coast:   { ...DAY, sky: '#6ba7cf', low: '#eef2ea', water: ['#17586f', '#5fa9a7'], ground: ['#d8c9a0', '#6d9c4f', '#5b8c49', '#8b8578', '#8b8578'], plants: ['pine', 'leaf', 'rock'], count: 700, fog: 1900 },
  };

  const COURSES = {
    // Roads on the island of Solmara
    coastroad: { name: 'Solmara coast road', on: 'road', look: 'solmara', note: 'Rolling, beach to headland', pts: loop(14, (a, i) => 800 + 90 * Math.sin(a * 3) + (i % 2) * 40) },
    volcano:   { name: 'Mount Ember climb', on: 'road', look: 'solmara', note: 'One long climb and a fast way down', pts: [[-760, 60], [-560, 330], [-250, 420], [40, 300], [180, 90], [120, -130], [-60, -120], [-150, 40], [-300, 60], [-380, -160], [-250, -420], [-420, -640], [-700, -430], [-820, -160]] },
    jungle:    { name: 'Jungle gravel loop', on: 'road', look: 'solmara', note: 'Short, twisty, steep in places', gravel: true, pts: loop(12, (a, i) => 330 + (i % 2 ? 75 : -55), -280, 330) },
    // On foot
    oval:      { name: 'Seaside track', on: 'road', foot: true, track: true, look: 'solmara', note: 'A flat 400 m running track', terrain: { seed: 12, relief: 5 }, pts: [[36.5, -42.2], [36.5, -21.1], [36.5, 0], [36.5, 21.1], [36.5, 42.2], [33.7, 56.2], [25.8, 68], [14, 75.9], [0, 78.7], [-14, 75.9], [-25.8, 68], [-33.7, 56.2], [-36.5, 42.2], [-36.5, 21.1], [-36.5, 0], [-36.5, -21.1], [-36.5, -42.2], [-33.7, -56.2], [-25.8, -68], [-14, -75.9], [0, -78.7], [14, -75.9], [25.8, -68], [33.7, -56.2]] },
    garden:    { name: 'Palm garden trail', on: 'road', foot: true, gravel: true, look: 'solmara', note: 'Gentle hills under the palms', terrain: { seed: 41, relief: 26 }, pts: loop(11, (a, i) => 260 + 40 * Math.sin(a * 2) + (i % 2) * 22) },
    clifftop:  { name: 'Clifftop path', on: 'road', foot: true, gravel: true, look: 'coast', note: 'Longer, with steady climbs', terrain: { seed: 77, relief: 55 }, pts: loop(12, (a, i) => 380 + 60 * Math.sin(a * 3) + (i % 2) * 25) },
    // Air
    airisland: { name: 'Island ring tour', on: 'air', look: 'solmara', note: 'Around the crater and out over the bay', alt: [60, 210], pts: loop(9, (a, i) => 620 + (i % 3) * 170) },
    airreef:   { name: 'Reef skimmer', on: 'air', look: 'reef', note: 'Low over the lagoon', alt: [18, 70], pts: loop(9, (a, i) => 560 + (i % 2) * 180) },
    airice:    { name: 'Glacier run', on: 'air', look: 'arctic', note: 'Between the peaks and the bergs', alt: [50, 170], pts: loop(9, (a, i) => 640 + 120 * Math.sin(a * 2)) },
    // Water
    creek:     { name: 'Copper Creek to the big river', on: 'water', look: 'canyon', note: 'A narrow creek that opens into a wide river', current: .35, pts: loop(16, (a, i) => 660 + 110 * Math.sin(a * 4) + (i % 2) * 70) },
    estuary:   { name: 'Mangrove estuary', on: 'water', look: 'mangrove', note: 'Winding channels, herons, still water', pts: loop(18, (a, i) => 520 + (i % 2 ? 110 : -70)) },
    lagoon:    { name: 'Tropical lagoon', on: 'water', look: 'reef', note: 'Palm islets over bright shallows', pts: loop(11, (a, i) => 610 + (i % 2) * 130) },
    fjord:     { name: 'Arctic fjord', on: 'water', look: 'arctic', note: 'Icebergs under steep walls at midnight sun', pts: loop(12, (a, i) => 640 + 110 * Math.sin(a * 3)) },
    southern:  { name: 'Antarctic ice shelf', on: 'water', look: 'antarctic', note: 'Along the ice cliffs, past the penguins', pts: loop(12, (a, i) => 660 + (i % 2) * 70) },
    headlands: { name: 'Headlands coast', on: 'water', look: 'coast', note: 'Sea cliffs, stacks and a gentle swell', pts: loop(13, (a, i) => 650 + (i % 3) * 45) },
  };

  // Natural ground height before a course is cut into it.
  function island(x, z) {
    const r = Math.hypot(x, z), edge = 1040 + 130 * (noise(x / 260 + 7, z / 260) - .5) * 2;
    const land = 1 - smooth(edge - 190, edge + 60, r);
    const v = Math.hypot(x - 60, z - 20), cone = 270 * Math.exp(-(v * v) / (2 * 190 * 190)), crater = 75 * Math.exp(-(v * v) / (2 * 42 * 42));
    return -14 + land * (20 + 62 * fbm(x / 210, z / 210) * smooth(0, .8, land) + cone - crater);
  }
  // Rolling land for made courses: hills from a seed, falling to the sea at the edge.
  function hills(T, x, z) {
    const r = Math.hypot(x, z), o = T.seed * 1.37, edge = 1060 + 120 * (noise(x / 260 + o, z / 260) - .5) * 2, land = 1 - smooth(edge - 190, edge + 60, r);
    return -14 + land * (21 + T.relief * Math.max(0, fbm(x / 230 + o, z / 230 + o) - .22) * 1.5);
  }
  const natural = (course, x, z) => course.terrain ? hills(course.terrain, x, z) : island(x, z);
  function ground(course, x, z, d, sd, t) {
    if (course.terrain) return hills(course.terrain, x, z);
    const n = fbm(x / 120, z / 120), big = fbm(x / 330 + 3, z / 330);
    switch (course.look) {
      case 'solmara': return island(x, z);
      case 'canyon': { const w = 13 + 42 * smooth(.25, .7, 1 - Math.abs(t * 2 - 1)), out = d - w; return out < 0 ? -4 : -1 + smooth(0, 14, out) * 4 + smooth(18, 95, out) * (46 + 80 * big) + n * 9 * smooth(0, 40, out); }
      case 'mangrove': return d < 17 ? -3 : -3 + smooth(17, 34, d) * (n * 11 - .7);
      case 'reef': { const isle = Math.pow(smooth(.56, .8, noise(x / 170 + 2, z / 170 + 8)), 1.2) * 24 * smooth(26, 80, d); const core = 60 * Math.exp(-(x * x + z * z) / (2 * 170 * 170)); return -5 + isle + (d > 60 ? core * (.6 + n) : 0); }
      case 'arctic': { const o = d - 95; return o < 0 ? -20 : -12 + smooth(0, 40, o) * 18 + smooth(20, 330, o) * (150 + 250 * big) + n * 34 * smooth(0, 90, o); }
      case 'antarctic': { const o = -sd - 46 - 34 * n; return o < 0 ? -20 : -20 + smooth(0, 9, o) * 47 + smooth(60, 420, o) * 70 * big; }
      case 'coast': { const o = -sd - 34 - 40 * n, stack = d > 40 && sd > 0 ? 42 * smooth(.8, .88, noise(x / 42, z / 42)) * (1 - smooth(150, 260, sd)) : 0; return o < 0 ? -12 + stack : -12 + smooth(0, 13, o) * (30 + 26 * n) + smooth(40, 300, o) * 70 * big; }
    }
    return -5;
  }

  // Turn control points into evenly spaced samples with heights, headings and distance.
  function makeLine(course) {
    const P = course.pts, n = P.length, raw = [];
    for (let i = 0; i < n; i++) for (let k = 0; k < 40; k++) {
      const [a, b, c, d] = [-1, 0, 1, 2].map(o => P[(i + o + n) % n]), t = k / 40;
      raw.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
    }
    let len = 0; const cum = raw.map((p, i) => { const l = len, q = raw[(i + 1) % raw.length]; len += Math.hypot(q[0] - p[0], q[1] - p[1]); return l; });
    const N = Math.round(len / 7), S = []; let j = 0;
    for (let i = 0; i < N; i++) {
      const at = i / N * len; while (j < raw.length - 1 && cum[j + 1] <= at) j++;
      const p = raw[j], q = raw[(j + 1) % raw.length], f = (at - cum[j]) / ((j + 1 < raw.length ? cum[j + 1] : len) - cum[j]);
      S.push({ x: mix(p[0], q[0], f), z: mix(p[1], q[1], f), y: 0 });
    }
    const ds = len / N;
    if (course.on === 'road') {
      let h = S.map(s => Math.max(3.5, natural(course, s.x, s.z))); const W = Math.round(55 / ds);
      for (let pass = 0; pass < 3; pass++) h = h.map((_, i) => { let q = 0; for (let k = -W; k <= W; k++) q += h[(i + k + N) % N]; return q / (2 * W + 1); });
      // Keep every gradient under 11%: average the highest and lowest profiles that obey the limit.
      const top = .11 * ds, lo = h.slice(), hi = h.slice();
      for (let k = 0; k < 2 * N; k++) { const i = k % N, j = (i + 1) % N; lo[j] = Math.min(lo[j], lo[i] + top); hi[j] = Math.max(hi[j], hi[i] - top); }
      for (let k = 2 * N; k > 0; k--) { const i = k % N, j = (i + N - 1) % N; lo[j] = Math.min(lo[j], lo[i] + top); hi[j] = Math.max(hi[j], hi[i] - top); }
      h = h.map((_, i) => (lo[i] + hi[i]) / 2);
      S.forEach((s, i) => s.y = Math.max(2.5, h[i]));
    }
    if (course.terrain) {                         // start a made course on its gentlest stretch, so the warm-up is easy
      const n = Math.min(N >> 1, Math.round(350 / ds)); let best = 1e9, k = 0;
      for (let i = 0; i < N; i++) { let up = 0; for (let j = 0; j < n; j++) up += Math.max(0, S[(i + j + 1) % N].y - S[(i + j) % N].y); if (up < best - .01) { best = up; k = i; } }
      S.push(...S.splice(0, k));
    }
    if (course.on === 'air') S.forEach((s, i) => { const a = i / N * Math.PI * 2, [lo, hi] = course.alt; s.y = mix(lo, hi, .5 + .3 * Math.sin(a * 2) + .15 * Math.sin(a * 3 + 1)); });
    S.forEach((s, i) => { const q = S[(i + 1) % N], p = S[(i + N - 1) % N], l = Math.hypot(q.x - p.x, q.z - p.z); s.tx = (q.x - p.x) / l; s.tz = (q.z - p.z) / l; s.grade = (q.y - p.y) / (2 * ds); });
    const at = d => {
      const u = ((d % len) + len) % len / ds, i = Math.floor(u) % N, f = u - Math.floor(u), a = S[i], b = S[(i + 1) % N];
      return { x: mix(a.x, b.x, f), y: mix(a.y, b.y, f), z: mix(a.z, b.z, f), tx: mix(a.tx, b.tx, f), tz: mix(a.tz, b.tz, f), grade: mix(a.grade, b.grade, f), i };
    };
    let climb = 0; S.forEach((s, i) => climb += Math.max(0, S[(i + 1) % N].y - s.y));
    return { S, len, ds, at, climb };
  }

  // Nearest point on the course: distance, side (positive outside the loop) and position along it.
  function nearest(S, x, z) {
    let best = 1e12, k = 0; for (let i = 0; i < S.length; i += 3) { const e = (S[i].x - x) ** 2 + (S[i].z - z) ** 2; if (e < best) { best = e; k = i; } }
    for (let o = -2; o <= 2; o++) { const i = (k + o + S.length) % S.length, e = (S[i].x - x) ** 2 + (S[i].z - z) ** 2; if (e < best) { best = e; k = i; } }
    const s = S[k], d = Math.sqrt(best), side = (x - s.x) * s.tz - (z - s.z) * s.tx;
    return { d, sd: side > 0 ? d : -d, i: k, t: k / S.length, y: s.y };
  }

  function heightAt(course, line, x, z) {
    const q = nearest(line.S, x, z), h = ground(course, x, z, q.d, q.sd, q.t);
    return course.on === 'road' ? mix(q.y - .35, h, smooth(17, 75, q.d)) : h;
  }

  const mediumOf = c => c.foot ? 'foot' : c.on;
  const api = { mediumOf, COURSES, LOOKS, makeLine, heightAt, nearest, noise, fbm, rng, mix, smooth, clamp };
  if (typeof module !== 'undefined') module.exports = api; else root.World = api;
})(typeof self !== 'undefined' ? self : this);
