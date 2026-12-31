const W = require('../js/world.js'); let bad = 0;
for (const [id, c] of [...Object.entries(W.COURSES), ...require("../js/samples.js").map(g => ["made " + g.id, g.course]), ...(process.argv[2] ? JSON.parse(require("fs").readFileSync(process.argv[2])).map(g => ["made " + g.id, g.course]) : [])]) {
  const L = W.makeLine(c); let g = 0, block = 0, close = 1e9;
  L.S.forEach((s, i) => { g = Math.max(g, Math.abs(s.grade)); const h = W.heightAt(c, L, s.x, s.z);
    if (c.on === 'water') for (const o of [-5, 0, 5]) if (W.heightAt(c, L, s.x + s.tz * o, s.z - s.tx * o) > -1) block++;
    if (c.on === 'road' && h > s.y) block++;
    if (c.on === 'air' && h > s.y - 8) block++;
    for (let k = 40; k < L.S.length - 40; k += 4) { const q = L.S[(i + k) % L.S.length]; close = Math.min(close, Math.hypot(q.x - s.x, q.z - s.z)); } });
  if ((c.on === 'road' && g > .125) || block || (c.on !== 'air' && close < 36)) bad++;
  console.log(id.padEnd(10), (L.len / 1000).toFixed(2) + ' km', 'climb', L.climb.toFixed(0), 'max grade', (g * 100).toFixed(1), 'blocked', block, 'self gap', close.toFixed(0));
}
process.exitCode = bad ? 1 : 0;
