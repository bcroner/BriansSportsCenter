const P = require('../js/physics.js'), D = require('../js/devices.js'), A = require('assert');
const settle = (fn, o, n = 6000) => { const s = { v: 1, vy: 0, y: 50 }; for (let i = 0; i < n; i++) fn(s, o, .1); return s; };
const near = (a, b, t, m) => A(Math.abs(a - b) <= t, `${m}: ${a} vs ${b}`);
// flat road, 200 W, 75 kg: solve P = v(roll+drag) independently
let v = 5; for (let i = 0; i < 100; i++) { const F = .004 * 83.5 * 9.81 + .5 * 1.225 * .32 * v * v; v += (200 * .975 / v - F) * .02; }
near(settle(P.stepBike, { watts: 200, riderKg: 75, grade: 0 }).v, v, .05, 'flat speed');
A(settle(P.stepBike, { watts: 200, riderKg: 75, grade: .08 }).v < 3.2); A(settle(P.stepBike, { watts: 0, riderKg: 75, grade: .08 }).v === 0);
A(settle(P.stepBike, { watts: 200, riderKg: 75, grade: 0, draft: true }).v > v);
near(settle(P.stepBoat, { watts: 203, riderKg: 75, craft: 'shell' }).v, 500 / 120, .02, '2:00 pace at 203 W');
near(settle(P.stepBoat, { watts: 100, riderKg: 75, craft: 'kayak' }).v, 2.32, .02, 'kayak');
for (const c of ['plane', 'copter']) { const h = P.CRAFT[c].hoverWkg * 75, o = { craft: c, riderKg: 75, floor: 2, ceiling: 400 };
  near(settle(P.stepAir, { ...o, watts: h }).y, 50, .01, c + ' holds'); A(settle(P.stepAir, { ...o, watts: h * 1.5 }).y > 300); A(settle(P.stepAir, { ...o, watts: 0 }).y === 2); }
near(settle(P.stepAir, { craft: 'copter', riderKg: 75, floor: 2, ceiling: 400, watts: 113, brake: true }).v, 0, .01, 'hover');
A(P.workoutAt('minutes', 310, 200).watts === 220 && P.workoutAt('minutes', 1e5, 200).done && P.workoutAt('free', 0, 200) === null);
const dv = (...b) => new DataView(Uint8Array.from(b).buffer);
let r = D.parseIndoorBike(dv(0x44, 0x02, 0xB8, 0x0B, 0xB4, 0x00, 0xFA, 0x00, 0x8C)); // speed, cadence, power, heart
A.deepStrictEqual([Math.round(r.speed), r.cadence, r.watts, r.heart], [30, 90, 250, 140]);
r = D.parseRower(dv(0x2C, 0x00, 48, 10, 0, 100, 0, 0, 120, 0, 203, 0)); A.deepStrictEqual([r.cadence, r.strokes, r.pace, r.watts], [24, 10, 120, 203]);
r = D.parseRower(dv(0x08, 0x00, 48, 10, 0, 120, 0)); near(r.watts, 202.5, .1, 'watts from pace');
const l = {}; D.parsePower(dv(0x20, 0, 200, 0, 10, 0, 0, 4), l); r = D.parsePower(dv(0x20, 0, 210, 0, 12, 0, 0, 10), l); near(r.cadence, 80, .1, 'crank cadence'); // 2 revs in 1.5 s
A(D.parseHeart(dv(0, 151)).heart === 151);
const b = D.msgSimulation(-5.25); A(b.getUint8(0) === 0x11 && b.getInt16(3, true) === -525 && b.getUint8(5) === 40 && b.getUint8(6) === 51);
A(D.msgTargetPower(250).getInt16(1, true) === 250);
console.log('All physics and device tests passed');
{ // on foot, treadmill messages, made-game segments
  const s = { v: 0 }; for (let i = 0; i < 100; i++) P.stepFoot(s, { kmh: 5.4 }, .1); near(s.v, 1.5, .01, 'belt speed'); for (let i = 0; i < 100; i++) P.stepFoot(s, { kmh: 0 }, .1); A(s.v === 0);
  A(P.trainerGrade('walker', s, .3, 1) === 8 && P.trainerGrade('walker', s, -.1, 1) === 0);
  const t = D.parseTreadmill(dv(0x0C, 0, 0x1C, 2, 1, 0, 0, 25, 0, 0, 0)); near(t.speed, 5.4, .001, 'belt'); near(t.incline, 2.5, .001, 'incline');
  A.deepStrictEqual([...new Uint8Array(D.msgIncline(2.5).buffer)], [3, 25, 0]);
  for (const g of require('../js/samples.js')) { A(P.segmentAt(g.segments, 0).label === 'Warm up' && P.segmentAt(g.segments, g.minutes * 60 - 1).label === 'Cool down' && P.segmentAt(g.segments, g.minutes * 60).done); }
  console.log('Foot and made-game tests passed');
}
