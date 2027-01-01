// Movement models. Pure functions with no drawing, so they can be tested in Node.
// Bike and boats use real-world formulas; the aircraft are deliberately generous so flying is fun.
(function (root) {
  const G = 9.81;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const CRAFT = {
    bike:  { name: 'Road bike',      medium: 'road',  mass: 8.5, crr: 0.004, cda: 0.32, eff: 0.975 },
    plane: { name: 'Pedal plane',    medium: 'air',   mass: 0, hoverWkg: 1.7 },
    copter:{ name: 'Pedal copter',   medium: 'air',   mass: 0, hoverWkg: 1.5 },
    shell: { name: 'Rowing shell',   medium: 'water', mass: 14, k: 2.8 },   // P = 2.8 v^3, the usual rowing-machine pace law
    kayak: { name: 'Sea kayak',      medium: 'water', mass: 24, k: 8.0 },   // a touring kayak: about 2.3 m/s at 100 W
    walker:{ name: 'Walk or jog',    medium: 'foot',  mass: 0 },            // the treadmill's own speed moves you
  };

  // One time step on the road. grade is a fraction (0.05 = 5%).
  function stepBike(s, p, dt) {
    const c = CRAFT.bike, m = p.riderKg + c.mass, v = Math.max(s.v, 0);
    const th = Math.atan(p.grade || 0);
    const cda = c.cda * (p.draft ? 0.72 : 1);
    const drive = Math.min((p.watts * c.eff) / Math.max(v, 1.2), m * G * 0.6);
    const roll = v > 0.05 || p.watts > 0 ? c.crr * m * G * Math.cos(th) : 0;
    const air = 0.5 * 1.225 * cda * v * v;
    let f = drive - roll - air - m * G * Math.sin(th);
    if (p.brake) f -= m * 4;
    s.v = clamp(v + (f / (m * 1.01)) * dt, 0, 27);
    return s;
  }

  // Water drag grows with speed squared, so power grows with speed cubed. v is speed through the water.
  function stepBoat(s, p, dt) {
    const c = CRAFT[p.craft], m = p.riderKg + c.mass, v = Math.max(s.v, 0);
    const drive = Math.min(p.watts / Math.max(v, 0.8), 260);
    let f = drive - c.k * v * v;
    if (p.brake) f -= m * 1.2;
    s.v = clamp(v + (f / m) * dt, 0, 9);
    return s;
  }

  // Aircraft: watts per kilo above the hover figure climbs, below it sinks gently.
  function stepAir(s, p, dt) {
    const c = CRAFT[p.craft], need = c.hoverWkg * p.riderKg;
    const excess = (p.watts - need) / need;
    const climb = clamp(excess * 5, -3.5, 7);
    s.vy += (climb - s.vy) * Math.min(1, dt * 0.9);
    let want = p.craft === 'plane' ? 15 + 11 * clamp(p.watts / need, 0, 2.2) : 5 + 12 * clamp(p.watts / need, 0, 1.8);
    if (p.brake) want = p.craft === 'copter' ? 0 : want * 0.65;
    if (p.boost > 0) want *= 1.35;
    s.v += (want - s.v) * Math.min(1, dt * 0.55);
    s.y += s.vy * dt;
    if (s.y < p.floor) { s.y = p.floor; s.vy = Math.max(s.vy, 0); }
    if (s.y > p.ceiling) { s.y = p.ceiling; s.vy = Math.min(s.vy, 0); }
    return s;
  }

  // On foot there is no engine to model: you go as fast as the belt, or the speed you set by hand.
  function stepFoot(s, p, dt) {
    const want = p.brake ? 0 : clamp(p.kmh / 3.6, 0, 7);
    s.v += (want - s.v) * Math.min(1, dt * 1.5); if (s.v < .02 && !want) s.v = 0;
    return s;
  }
  const stepsPerMinute = v => v < .2 ? 0 : v < 2 ? 62 + 36 * v : 138 + 9 * v;   // typical walking and jogging rhythm

  // The gradient a smart trainer should imitate for each craft, in percent.
  function trainerGrade(craft, s, grade, difficulty) {
    if (CRAFT[craft].medium === 'foot') return clamp(grade * 100 * difficulty, 0, 8);   // treadmill incline: never downhill, never steep
    if (CRAFT[craft].medium === 'road') return clamp(grade * 100 * difficulty, -10, 16);
    if (CRAFT[craft].medium === 'air') return clamp((1.5 + s.vy * 0.9) * difficulty, -4, 12);
    return 0;
  }

  const WORKOUTS = {
    free:    { name: 'Free session', steps: [] },
    minutes: { name: 'Five one-minute efforts', steps: [[300, .55], ...Array(5).fill([[60, 1.1], [120, .5]]).flat(), [300, .45]] },
    steady:  { name: 'Two ten-minute tempos', steps: [[300, .55], [600, .85], [300, .5], [600, .85], [300, .45]] },
    pyramid: { name: 'Pyramid', steps: [[240, .5], [60, .9], [120, .95], [180, 1], [120, .95], [60, .9], [240, .45]] },
  };
  // The part of a made game you are in. effort is a share of one-hour power, or of your own top speed on foot.
  function segmentAt(segments, t) {
    let at = 0;
    for (let i = 0; i < segments.length; i++) { const g = segments[i]; if (t < at + g.seconds) return { index: i, effort: g.effort, label: g.label, left: at + g.seconds - t, of: segments.length }; at += g.seconds; }
    return { done: true };
  }
  function workoutAt(id, t, ftp) {
    const w = WORKOUTS[id]; let at = 0;
    if (!w || !w.steps.length) return null;
    for (let i = 0; i < w.steps.length; i++) {
      const [d, f] = w.steps[i];
      if (t < at + d) return { index: i, watts: Math.round(f * ftp), left: at + d - t, of: w.steps.length };
      at += d;
    }
    return { done: true };
  }

  const api = { CRAFT, WORKOUTS, clamp, stepBike, stepBoat, stepAir, stepFoot, stepsPerMinute, segmentAt, trainerGrade, workoutAt };
  if (typeof module !== 'undefined') module.exports = api; else root.Physics = api;
})(typeof self !== 'undefined' ? self : this);
