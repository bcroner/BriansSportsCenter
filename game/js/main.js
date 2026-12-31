// The session: menu, controls, movement, pace partners, camera and dashboard.
{
  const T = THREE, $ = id => document.getElementById(id), { clamp } = Physics;
  const ICON = {
    bike: '<circle cx="14" cy="28" r="9"/><circle cx="48" cy="28" r="9"/><path d="M14 28 24 12h18l6 16M24 12l8 16h-18M32 28 42 12l-2-6h6M20 9h8"/>',
    plane: '<path d="M4 12h54M31 12v10M22 22h18l-6 8h-8zM31 12l24 20M50 32h10M12 6v12"/><circle cx="30" cy="34" r="3"/>',
    copter: '<path d="M4 6h50M29 6v8M18 14h20c6 6 6 12 0 14H22c-6-4-6-10-4-14zM38 20h20M58 13v14M18 34h26M24 28v6M38 28v6"/>',
    shell: '<path d="M4 26c14 8 40 8 54 0zM31 26 12 10M31 26l19-16M8 12l7-5M54 12l-7-5"/><circle cx="31" cy="14" r="4"/>',
    walker: '<circle cx="33" cy="6" r="4"/><path d="M32 13 29 24l7 5 1 9M29 24l-4 7-7 3M32 13l8 5 5-2M32 14l-7 3-2 6"/>',
    kayak: '<path d="M4 24c10 10 44 10 54 0-16 4-38 4-54 0zM16 6l30 14M12 8l6-5M44 23l6-5"/><circle cx="31" cy="9" r="4"/>',
  };
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('solmara.' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('solmara.' + k, JSON.stringify(v)); } catch (e) { /* private window */ } } };
  const cfg = Object.assign({ craft: 'bike', course: 'coastroad', kg: 75, ftp: 200, pace: 6, minutes: 20, workout: 'free', diff: '0.5' }, store.get('cfg', {}));
  if (!Physics.CRAFT[cfg.craft]) cfg.craft = 'bike';
  const framed = (() => { try { return self !== top; } catch (e) { return true; } })();

  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas: $('view'), antialias: true }); } catch (e) { $('fail').hidden = false; $('fail').textContent = 'This browser could not start 3D graphics. Try another browser, or turn on hardware acceleration.'; throw e; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6));
  const cam = new T.PerspectiveCamera(58, 1, .1, 5200), eye = new T.Vector3(0, 40, 0), look = new T.Vector3();

  let world, line, course, me, others = [], S = null, playing = false, clock = 0, view = 0, keys = {}, log = [];
  const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), foot = () => Physics.CRAFT[cfg.craft].medium === 'foot';
  let game = null;                                // the automatically made game, if one is loaded
  const live = { at: -1e9 }, NAMES = [['Koa', 1.6, '#ffc93c', 4.6], ['Mira', 2.1, '#1d9a8f', 5.6], ['Tavi', 2.6, '#7a4fb0', 7.5], ['Suri', 3.1, '#e0407b', 9.5]];

  // ---- Menu -------------------------------------------------------------
  const coursesFor = c => Object.entries(World.COURSES).filter(([, k]) => World.mediumOf(k) === Physics.CRAFT[c].medium);
  function menu() {
    if (!coursesFor(cfg.craft).some(([id]) => id === cfg.course)) cfg.course = coursesFor(cfg.craft)[0][0];
    $('crafts').innerHTML = Object.entries(Physics.CRAFT).map(([id, c]) => `<button type="button" data-id="${id}" aria-pressed="${id === cfg.craft}"><svg viewBox="0 0 62 40" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[id]}</svg>${c.name}</button>`).join('');
    $('courses').innerHTML = coursesFor(cfg.craft).map(([id, c]) => { const L = lines[id] || (lines[id] = World.makeLine(c)); return `<button type="button" data-id="${id}" aria-pressed="${id === cfg.course}">${esc(c.name)}<small>${(L.len / 1000).toFixed(L.len < 1000 ? 2 : 1)} km${c.on === 'road' ? ', ' + Math.round(L.climb) + ' m up' : ''}. ${esc(c.note)}.</small></button>`; }).join('');
    $('workout').innerHTML = Object.entries(Physics.WORKOUTS).map(([id, w]) => `<option value="${id}">${w.name}</option>`).join('');
    for (const k of ['kg', 'ftp', 'pace', 'minutes', 'workout', 'diff']) $(k).value = cfg[k];
    $('ftpBox').hidden = $('workoutBox').hidden = foot(); $('paceBox').hidden = $('slopeBox').hidden = !foot(); $('diffBox').hidden = Physics.CRAFT[cfg.craft].medium === 'water';
    $('make').textContent = { road: 'Make me a biking game', air: 'Make me a biking game', water: 'Make me a rowing game', foot: 'Make me a walking game' }[Physics.CRAFT[cfg.craft].medium];
    const on = game && cfg.course === 'made'; $('made').hidden = !on; if (on) $('made').textContent = game.title + '. ' + game.goal + ' ' + game.minutes + ' minutes.';
  }
  const lines = {};
  const save = () => store.set('cfg', cfg);
  $('crafts').onclick = e => { const b = e.target.closest('button'); if (b) { cfg.craft = b.dataset.id; menu(); save(); load(); } };
  $('courses').onclick = e => { const b = e.target.closest('button'); if (b) { cfg.course = b.dataset.id; menu(); save(); load(); } };
  for (const k of ['kg', 'ftp', 'pace', 'minutes', 'workout', 'diff']) $(k).onchange = () => { const v = $(k).value, lim = { kg: [75, 30, 200], ftp: [200, 50, 500], pace: [6, 2, 16], minutes: [20, 5, 90] }[k]; cfg[k] = lim ? clamp(+v || lim[0], lim[1], lim[2]) : v; $(k).value = cfg[k]; save(); };

  // ---- Machines ---------------------------------------------------------
  const status = t => { $('link').textContent = t; if (playing) say(t, 4); };
  const machine = new Devices.Machine(d => { if (d.lost) { live.at = -1e9; return; } if (d.watts !== undefined) { live.watts = Math.max(0, d.watts); live.at = performance.now(); } if (d.speed !== undefined && machine.kind === 'treadmill') { live.speed = d.speed; live.at = performance.now(); live.belt = true; } if (d.cadence !== undefined) { live.cadence = d.cadence; live.cadAt = performance.now(); } if (d.heart) live.heart = d.heart; }, status);
  if (!Devices.Machine.available()) {
    $('pair').disabled = $('strap').disabled = true; $('pair').style.opacity = $('strap').style.opacity = .45;
    $('link').textContent = (framed ? 'Machines cannot connect inside this preview. Run the copy in the project repository in Chrome or Edge to pair one.' : 'This browser has no Web Bluetooth. Use Chrome or Edge to pair a trainer or rower.') + ' Meanwhile, set your power with the up and down arrows or the on-screen buttons.';
  }
  const attempt = async f => { try { return await f(); } catch (e) { status(e.name === 'NotFoundError' ? 'No machine chosen.' : e.name === 'SecurityError' ? 'Machines cannot connect inside this preview. Run the copy in the project repository in Chrome or Edge.' : 'Could not connect: ' + e.message); } };
  $('pair').onclick = () => attempt(async () => { status('Looking for a machine…'); const k = await machine.connect(), want = { rower: ['shell', 'water'], treadmill: ['walker', 'foot'] }[k] || ['bike', 'road', 'air'], had = Physics.CRAFT[cfg.craft].medium; live.belt = false; if (!want.includes(had)) { cfg.craft = want[0]; game = null; } $('slope').disabled = !(k === 'treadmill' && machine.footControl); if (!playing) { menu(); load(); await make(); } });
  $('strap').onclick = () => attempt(async () => status(await Devices.Machine.heart(d => live.heart = d.heart) + ' connected'));

  // ---- Made games -------------------------------------------------------
  // GenerativeGaming makes the game. Without it, one of a few it made earlier is used, and the page says so.
  const HOME = location.pathname.startsWith('/play') ? '' : 'http://localhost:8081';
  let online = false;
  const sportOf = () => ({ water: 'row', foot: cfg.pace > 7 ? 'jog' : 'walk' })[Physics.CRAFT[cfg.craft].medium] || 'bike';
  async function make() {
    const sport = sportOf(), stop = new AbortController(), late = setTimeout(() => stop.abort(), 12000); $('make').disabled = true;
    try {
      const last = store.get('last.' + sport, null), r = await fetch(HOME + '/fitness/game', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: stop.signal, body: JSON.stringify({ sport, minutes: Math.round(cfg.minutes), last_effort: last }) });
      if (!r.ok) throw new Error('refused'); game = await r.json(); online = true; status('A new game is ready: ' + game.title + '.');
    } catch (e) {
      const all = (self.SAMPLES || []).filter(g => g.sport === sport), at = all.indexOf(game); online = false; if (!all.length) { status('Start GenerativeGaming on this computer to make a new game.'); $('make').disabled = false; clearTimeout(late); return; }
      game = all[(at + 1 + (at < 0 ? Math.floor(Math.random() * all.length) : 0)) % all.length]; status('GenerativeGaming is not running here, so this is a ready-made example. Start it on this computer to get a new game each time.');
    }
    clearTimeout(late); $('make').disabled = false;
    if (sport === 'bike' && Physics.CRAFT[cfg.craft].medium === 'air') cfg.craft = 'bike';
    World.COURSES.made = game.course; delete lines.made; cfg.course = 'made'; menu(); load();
  }
  $('make').onclick = () => attempt(make);
  $('slope').onchange = () => attempt(async () => { await machine.allowIncline($('slope').checked); });

  // Lights to gather. The craft drifts toward the next one by itself while you hold your effort, so nobody has to press keys while moving.
  let orbs = [];
  function hang() {
    const P = game.pickups, geo = new T.IcosahedronGeometry(course.on === 'water' ? .75 : .42, 1), mat = new T.MeshPhongMaterial({ color: P.color, emissive: P.color, emissiveIntensity: .55 }), rand = World.rng(P.seed), wide = foot() ? 1.2 : course.on === 'water' ? 5 : 2.4;
    orbs = Array.from({ length: 12 }, (_, i) => { const m = new T.Mesh(geo, mat); world.scene.add(m); return { m, k: i }; });
    const seat = o => { o.d = (o.k + 1) * P.spacing; o.off = (rand() - .5) * 2 * wide; const q = line.at(o.d); o.x = q.x - q.tz * o.off; o.z = q.z + q.tx * o.off; o.y = (course.on === 'water' ? 1 : q.y + 1.1); o.m.position.set(o.x, o.y, o.z); };
    orbs.seat = seat; orbs.forEach(seat);
  }
  function play(dt, linked) {
    const g = Physics.segmentAt(game.segments, S.t), mine = foot() ? S.v * 3.6 / cfg.pace : S.watts / cfg.ftp; S.seg = g; S.mine = mine;
    if (g.done) { if (!S.over) { S.over = true; say(S.got >= game.pickups.goal ? 'Goal reached. Beautifully done.' : `Session done with ${S.got} gathered. Carry on or finish.`, 8); } }
    else if (g.index !== S.segAt) { S.segAt = g.index; say(`${g.label}: ${aimText(g.effort)} for ${time(g.left)}`, 5); }
    S.zone = g.done || mine >= g.effort * .9; if (!g.done) { S.aimed += g.effort * dt; S.made += mine * dt; }
    const beat = game.beats.filter(b => S.t >= b.at * game.minutes * 60).length; if (beat > S.beat && performance.now() > sayTill) { S.beat = beat; say(game.beats[beat - 1].text, 7); }
    let next = null;
    for (const o of orbs) { const gap = o.d - S.dist; o.m.rotation.y += dt * 2; o.m.position.y = o.y + Math.sin(clock * 2 + o.k) * .12;
      if (Math.hypot(S.x - o.x, S.z - o.z) < { road: foot() ? .9 : 1.3, water: 3 }[course.on] + S.v * dt) { S.got++; if (S.got === game.pickups.goal) say(`Goal reached: ${S.got} ${game.pickups.thing}s. Everything now is extra.`, 5); o.k += orbs.length; orbs.seat(o); }
      else if (gap < -6) { o.k += orbs.length; orbs.seat(o); } else if (gap > 0 && (!next || o.d < next.d)) next = o; }
    if (next && S.zone && !S.free && next.d - S.dist < Math.max(12, S.v * 6)) S.off += clamp(next.off - S.off, -1, 1) * dt * Math.min(1.6, S.v * .5);
    if (game.chase && !g.done) { S.lead = Math.min(60, S.lead + clamp(mine / g.effort - 1, -.6, .4) * dt); if (S.lead <= 0) { const n = Math.min(3, S.got); S.got -= n; S.lead = 20; say(`${game.chase.name} caught up${n ? ` and took ${n}` : ''}. You are clear again.`, 4); } }
    if (online && S.t - S.told > 5) { S.told = S.t; fetch(HOME + '/fitness/telemetry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game_id: game.id, seconds: S.t, effort: clamp(mine, 0, 5), target: g.effort || 0, collected: S.got }) }).then(r => { if (!r.ok) online = false; }).catch(() => { online = false; }); }
  }
  const aimText = e => foot() ? `about ${(e * cfg.pace).toFixed(1)} km/h` : `${Math.round(e * cfg.ftp)} W`;

  // ---- World ------------------------------------------------------------
  function load() {
    if (world) world.dispose();
    course = World.COURSES[cfg.course]; line = lines[cfg.course] || (lines[cfg.course] = World.makeLine(course));
    world = Scenery.build(course, line);
    me = Craft[cfg.craft](); world.scene.add(me.group);
    others = NAMES.map(([name, wkg, c, kmh], i) => { const m = Craft[cfg.craft](c); world.scene.add(m.group); return { name, wkg, kmh, m, st: fresh(12 + i * (cfg.craft === 'shell' ? 13 : 9), (i % 2 ? 1 : -1) * lane() * (.5 + (i >> 1) * .35)), seed: i * 40 }; });
    S = fresh(playing ? 0 : 46, 0);
    if (!playing) others.forEach((o, i) => { o.st.dist = 58 + i * 9; });
  }
  const lane = () => ({ road: 2, water: cfg.craft === 'shell' ? 9.5 : 6, air: 15 })[course.on];
  function fresh(d, off) { const q = line.at(d); return { v: 0, vy: 0, y: course.on === 'air' ? q.y : 0, dist: d, off, lean: 0, x: 0, z: 0, h: 0, cadence: 0, watts: 0, free: false }; }
  const pose = s => { const q = line.at(s.dist); s.x = q.x - q.tz * s.off; s.z = q.z + q.tx * s.off; s.h = Math.atan2(q.tx, q.tz); if (course.on === 'road') s.y = q.y; if (course.on === 'water') s.y = 0; return q; };
  const cadenceFor = w => ({ road: w > 5 ? 62 + w / 9 : 0, air: w > 5 ? 60 + w / 9 : 0, water: w > 5 ? (cfg.craft === 'kayak' ? 34 + w / 9 : 17 + w / 22) : 0 })[course.on];

  function advance(s, o, dt) {                    // move one craft; o: { watts, kg, turn, brake, draft }
    const q = line.at(s.dist), p = { watts: o.watts, riderKg: o.kg, craft: cfg.craft, grade: q.grade, brake: o.brake, draft: o.draft, boost: s.boost || 0, floor: 0, ceiling: 420 };
    p.kmh = o.kmh; if (foot()) Physics.stepFoot(s, p, dt);
    else if (course.on === 'road') Physics.stepBike(s, p, dt);
    else if (course.on === 'water') Physics.stepBoat(s, p, dt);
    else { p.floor = Math.max(0, world.hAt(s.x, s.z)) + 3.5; Physics.stepAir(s, p, dt); }
    s.boost = Math.max(0, (s.boost || 0) - dt);
    const go = s.v + (course.current || 0) * (s.free ? 0 : 1);
    if (!s.free) {
      const w = { road: 3.1, water: 7.5, air: 42 }[course.on]; s.off = clamp(s.off + o.turn * dt * Math.min(s.v, { road: 2.4, water: 2, air: 13 }[course.on]), -w, w);
      s.dist += go * dt; pose(s);
      const b = line.at(s.dist + 14), a = Math.atan2(b.tx, b.tz) - s.h, bend = foot() ? 0 : Math.atan2(Math.sin(a), Math.cos(a)); s.lean += (clamp(-bend * s.v * .09 + o.turn * .35, -.55, .55) - s.lean) * Math.min(1, dt * 2.5);
    } else {
      s.lean += (o.turn * .5 - s.lean) * Math.min(1, dt * 2.5); s.h -= s.lean * dt * (course.on === 'air' ? 1.1 : 1.3);
      const nx = s.x + Math.sin(s.h) * go * dt, nz = s.z + Math.cos(s.h) * go * dt, edge = Math.hypot(nx, nz) > 1380;
      if (edge) { s.h += dt * 1.2; if (s === S) say('Edge of the map. Turning you back.', 1); }
      if (course.on === 'water' && world.hAt(nx, nz) > -.6) { s.v *= .9; s.h += dt * .8; if (s === S) say('Shallow water. Steer away from the shore.', 1); }
      else { s.x = nx; s.z = nz; }
      const k = World.nearest(line.S, s.x, s.z).i * line.ds, lap = Math.round((s.dist - k) / line.len); s.dist = k + lap * line.len;
    }
    return q;
  }
  const place = (m, s, dt) => { m.group.position.set(s.x, s.y + (course.on === 'water' ? .05 + Math.sin(clock * 1.3 + s.x * .1) * .05 : course.on === 'road' ? .03 : 0), s.z); m.group.rotation.set(0, s.h, 0, 'YXZ'); m.move(s, dt); };

  // ---- Session ----------------------------------------------------------
  function start() {
    playing = true; clock = 0; log = []; $('menu').hidden = true; $('done').hidden = true; $('hud').hidden = false;
    load(); Object.assign(S, { t: 0, joules: 0, climb: 0, lapAt: 0, laps: 0, rings: 0, manual: foot() ? cfg.pace * .55 : Math.round(cfg.ftp * .75), got: 0, beat: 0, segAt: -1, told: 0, aimed: 0, made: 0, lead: game?.chase?.lead || 0, last: 0, peak: 0, travelled: 0 });
    if (game && cfg.course === 'made') hang(); else orbs = [];
    pose(S); eye.set(S.x - Math.sin(S.h) * 12, S.y + 6, S.z - Math.cos(S.h) * 12);
    $('auto').hidden = course.on === 'road'; $('auto').textContent = 'Free steering'; $('stop').textContent = cfg.craft === 'copter' ? 'Hover' : 'Brake';
    $('profile').hidden = course.on === 'water'; size();
    $('stop').hidden = foot();
    say(foot() ? (live.belt ? 'Set the belt speed on the treadmill itself, and keep its safety clip on.' : 'Up and down arrows set your speed.') : { road: 'Up and down arrows set power, left and right move across the road.', air: 'Push above your hover power to climb through the rings, ease off to sink.', water: 'Find your rhythm. Left and right arrows move you across the channel.' }[course.on], 7);
    $('view').focus?.();
  }
  function finish() {
    playing = false; $('hud').hidden = true; $('done').hidden = false; const m = Math.max(1, S.t);
    $('doneTitle').textContent = course.name;
    const km = S.travelled / 1000, rows = [['Time', time(S.t)], ['Distance', km.toFixed(2) + ' km'], ['Average power', Math.round(S.joules / m) + ' W'], course.on === 'water' ? ['Average pace', pace(S.travelled / m)] : ['Average speed', (km / m * 3600).toFixed(1) + ' km/h'], course.on === 'air' ? ['Rings', S.rings] : course.on === 'road' ? ['Climbed', Math.round(S.climb) + ' m'] : ['Peak power', Math.round(S.peak) + ' W'], ['Work', Math.round(S.joules / 1000) + ' kJ']];
    if (foot()) { rows.splice(2, 1); rows.pop(); }
    if (game && cfg.course === 'made' && S.seg) { rows.unshift([game.pickups.thing[0].toUpperCase() + game.pickups.thing.slice(1) + 's gathered', `${S.got} of ${game.pickups.goal}`]); if (S.t > 240 && S.aimed) store.set('last.' + game.sport, clamp(S.made / S.aimed, 0, 3)); }
    $('sum').innerHTML = rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
    $('tcx').hidden = framed || log.length < 2;
  }
  $('go').onclick = start; $('quit').onclick = finish; $('again').onclick = () => { $('done').hidden = true; $('menu').hidden = false; load(); };
  $('tcx').onclick = () => {
    const pts = log.map(p => `<Trackpoint><Time>${new Date(p.at).toISOString()}</Time><DistanceMeters>${p.d.toFixed(1)}</DistanceMeters><AltitudeMeters>${p.y.toFixed(1)}</AltitudeMeters>${p.hr ? `<HeartRateBpm><Value>${p.hr}</Value></HeartRateBpm>` : ''}<Cadence>${Math.min(254, Math.round(p.c))}</Cadence><Extensions><TPX xmlns="http://www.garmin.com/xmlschemas/ActivityExtension/v2"><Watts>${Math.round(p.w)}</Watts></TPX></Extensions></Trackpoint>`).join('');
    const id = new Date(log[0].at).toISOString(), xml = `<?xml version="1.0" encoding="UTF-8"?><TrainingCenterDatabase xmlns="http://www.garmin.com/xmlschemas/TrainingCenterDatabase/v2"><Activities><Activity Sport="${foot() ? 'Running' : course.on === 'water' ? 'Other' : 'Biking'}"><Id>${id}</Id><Lap StartTime="${id}"><TotalTimeSeconds>${S.t.toFixed(0)}</TotalTimeSeconds><DistanceMeters>${S.travelled.toFixed(0)}</DistanceMeters><Calories>${Math.round(S.joules / 1000)}</Calories><Intensity>Active</Intensity><TriggerMethod>Manual</TriggerMethod><Track>${pts}</Track></Lap></Activity></Activities></TrainingCenterDatabase>`;
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([xml], { type: 'application/xml' })); a.download = `solmara-${id.slice(0, 10)}.tcx`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  const time = s => `${s >= 3600 ? Math.floor(s / 3600) + ':' : ''}${String(Math.floor(s / 60) % 60).padStart(s >= 3600 ? 2 : 1, '0')}:${String(Math.floor(s) % 60).padStart(2, '0')}`;
  const pace = v => v > .3 ? time(500 / v) + ' /500 m' : 'resting';
  let sayTill = 0; const say = (t, s = 3) => { $('say').textContent = t; $('say').hidden = false; sayTill = performance.now() + s * 1000; };

  function step(dt) {
    clock += dt; const now = performance.now(), linked = now - live.at < 4000;
    const f = foot(), hi = f ? 16 : 1500, up = f ? 1.5 : 90; if (keys.ArrowUp || keys.w || keys.more) S.manual = Math.min(hi, S.manual + up * dt); if (keys.ArrowDown || keys.s || keys.less) S.manual = Math.max(0, S.manual - up * 1.4 * dt);
    const kmh = live.belt ? (linked ? live.speed : 0) : S.manual, aim = f ? 0 : linked && live.watts !== undefined ? live.watts : S.manual; S.watts += (aim - S.watts) * Math.min(1, dt * 3);
    S.cadence = f ? Physics.stepsPerMinute(S.v) : linked && now - live.cadAt < 4000 ? live.cadence : cadenceFor(S.watts);
    const turn = (keys.ArrowRight || keys.d || keys.right ? 1 : 0) - (keys.ArrowLeft || keys.a || keys.left ? 1 : 0), brake = !!(keys[' '] || keys.brake);
    const draft = course.on === 'road' && !f && others.some(o => { const g = o.st.dist - S.dist; return g > 1 && g < 8 && Math.abs(o.st.off - S.off) < 1.2; });
    const x0 = S.x, y0 = S.y, z0 = S.z, d0 = S.dist, q = advance(S, { watts: S.watts, kmh, kg: cfg.kg, turn, brake, draft }, dt);
    S.t += dt; S.joules += S.watts * dt; S.peak = Math.max(S.peak, S.watts); S.travelled += Math.hypot(S.x - x0, S.z - z0); S.climb += Math.max(0, S.y - y0); S.draft = draft;
    others.forEach(o => { const h = Physics.CRAFT[cfg.craft].hoverWkg || 0, w = 75 * (o.wkg + .25 * Math.sin((S.t + o.seed) / 23)); o.st.watts = course.on === 'air' ? 75 * h * (.72 + o.wkg * .13) : w; o.st.cadence = f ? Physics.stepsPerMinute(o.st.v) : cadenceFor(o.st.watts) * (.95 + o.seed / 1200); advance(o.st, { watts: o.st.watts, kmh: o.kmh, kg: 75, turn: 0 }, dt); if (course.on === 'air') o.st.y += (line.at(o.st.dist).y + 5 - o.st.y) * Math.min(1, dt); });
    // rings, laps, workout, trainer
    for (const r of world.rings) { r.m.rotation.z += dt; if (r.near === undefined) r.near = 1e9; const dx = S.x - r.s.x, dy = S.y + .6 - r.s.y, dz = S.z - r.s.z, along = dx * r.s.tx + dz * r.s.tz; if (!r.got && Math.abs(along) < Math.max(2.5, S.v * dt * 1.5) && Math.hypot(dx - along * r.s.tx, dy, dz - along * r.s.tz) < 13) { r.got = true; r.m.visible = false; S.rings++; S.boost = 3.5; say('Ring ' + S.rings + '! Tailwind.', 1.6); } }
    const lap = Math.floor(S.dist / line.len); if (lap > S.laps) { const lt = S.t - S.lapAt, key = 'best.' + cfg.craft + '.' + cfg.course, best = store.get(key, null); S.laps = lap; S.lapAt = S.t; world.rings.forEach(r => { r.got = false; r.m.visible = true; }); if (!best || lt < best) store.set(key, lt); say(`Lap in ${time(lt)}${!best ? '' : lt < best ? ', a new best' : ', best ' + time(best)}`, 5); }
    const made = game && cfg.course === 'made'; if (made) play(dt, linked);
    const job = f || made ? null : Physics.workoutAt(cfg.workout, S.t, cfg.ftp); S.job = job;
    if (job && !job.done && job.index !== S.jobAt) { S.jobAt = job.index; say(`Hold ${job.watts} W for ${time(job.left)}`, 4); } if (job?.done && !S.jobDone) { S.jobDone = true; say('Workout complete. Carry on or finish.', 6); }
    if (f) machine.incline(Physics.trainerGrade(cfg.craft, S, q.grade, +cfg.diff), now); else if (job && !job.done) machine.target(job.watts, now); else machine.grade(Physics.trainerGrade(cfg.craft, S, q.grade, +cfg.diff), now);
    if (S.t - S.last >= 1) { S.last = S.t; log.push({ at: Date.now(), d: S.travelled, y: S.y, w: S.watts, c: S.cadence, hr: live.heart }); }
  }

  // ---- Camera and dashboard ----------------------------------------------
  function camera(dt, menuTime) {
    const r = { road: 5.6, water: 7.5, air: 11 }[course.on], h = me.eye;
    if (menuTime !== undefined) { const a = S.h + 2.5 + Math.sin(menuTime * .07) * .35, k = r * 1.15; eye.set(S.x + Math.sin(a) * k, S.y + .9 + h * .4, S.z + Math.cos(a) * k); look.set(S.x + Math.sin(S.h) * 2, S.y + (course.on === 'road' ? -.1 : -.6), S.z + Math.cos(S.h) * 2); }
    else {
      const [a, k, up] = [[Math.PI, r, h * 1.15 + 1], [Math.PI * .62, r * .9, h], [0.35, r * 1.05, h * .8], [Math.PI, r * 3.2, r * 1.5]][view], w = new T.Vector3(S.x + Math.sin(S.h + a) * k, S.y + up, S.z + Math.cos(S.h + a) * k);
      eye.lerp(w, 1 - Math.exp(-dt * 4)); const ah = view === 0 || view === 3 ? 7 : 0; look.set(S.x + Math.sin(S.h) * ah, S.y + h * .62, S.z + Math.cos(S.h) * ah);
    }
    eye.y = Math.max(eye.y, Math.max(world.hAt(eye.x, eye.z), 0) + .7); cam.position.copy(eye); cam.lookAt(look);
  }
  const px = c => { const d = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight; if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = w * d; c.height = h * d; } const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); return [g, w, h]; };
  function dash() {
    const water = course.on === 'water', go = S.v + (S.free ? 0 : course.current || 0), rel = ((S.dist % line.len) + line.len) % line.len, g = line.at(S.dist).grade;
    const next = world.rings.find(r => !r.got && r.d > rel);
    $('main').innerHTML = foot() ? `<div class="big"><b>${(go * 3.6).toFixed(1)}</b> <span>km/h</span></div><div><b>${go > .3 ? time(1000 / go) : '0:00'}</b> <span>/km</span></div><div><b>${Math.round(S.cadence)}</b> <span>steps/min</span></div>` : `<div class="big"><b>${Math.round(S.watts)}</b> <span>W</span></div><div><b>${water ? (go > .3 ? time(500 / go) : '0:00') : (go * 3.6).toFixed(1)}</b> <span>${water ? '/500 m' : 'km/h'}</span></div><div><b>${Math.round(S.cadence)}</b> <span>${water ? 'spm' : 'rpm'}</span></div>`;
    const rows = [['Time', time(S.t)], ['Distance', (S.travelled / 1000).toFixed(2) + ' km'], ...(foot() ? [['Average', (S.travelled / Math.max(1, S.t) * 3.6).toFixed(1) + ' km/h']] : [['Per kilo', (S.watts / cfg.kg).toFixed(1) + ' W/kg'], ['Average', Math.round(S.joules / Math.max(1, S.t)) + ' W']])];
    if (S.seg) { rows.unshift([game.pickups.thing[0].toUpperCase() + game.pickups.thing.slice(1) + 's', `${S.got} of ${game.pickups.goal}`]); if (!S.seg.done) rows.unshift([S.seg.label, time(S.seg.left)], ['Target', aimText(S.seg.effort).replace('about ', '')]); if (game.chase) rows.push([game.chase.name, Math.round(S.lead) + ' s behind']); }
    if (course.on === 'road') rows.push(['Gradient', (g * 100).toFixed(1) + '%'], ['Climbed', Math.round(S.climb) + ' m'], ...(foot() ? [] : [['Drafting', S.draft ? 'yes' : 'no']]));
    if (course.on === 'air') rows.push(['Height', Math.round(S.y) + ' m'], ['Hover power', Math.round(Physics.CRAFT[cfg.craft].hoverWkg * cfg.kg) + ' W'], ['Rings', S.rings], ['Next ring', next ? (d => Math.abs(d) < 6 ? 'level' : Math.abs(d) + (d > 0 ? ' m up' : ' m down'))(Math.round(next.s.y - S.y)) : 'at the start']);
    if (live.heart) rows.push(['Heart rate', live.heart + ' bpm']); if (S.job && !S.job.done) rows.push(['Target', S.job.watts + ' W'], ['Step ' + (S.job.index + 1) + ' of ' + S.job.of, time(S.job.left)]);
    $('stats').innerHTML = rows.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');
    const all = [{ name: 'You', d: S.dist, me: 1 }, ...others.map(o => ({ name: o.name, d: o.st.dist }))].sort((a, b) => b.d - a.d);
    $('gaps').innerHTML = all.map(o => `<li class="${o.me ? 'me' : ''}"><span>${o.name}</span><span>${o.me ? '' : (o.d > S.dist ? '+' : '−') + Math.round(Math.abs(o.d - S.dist)) + ' m'}</span></li>`).join('');
    { const [c, w, h] = px($('map')), k = Math.min(w, h) / 2050, X = x => w / 2 - x * k, Y = z => h / 2 - z * k; c.lineWidth = 4; c.strokeStyle = '#8fc7cf'; c.lineJoin = 'round'; c.beginPath(); line.S.forEach((s, i) => i % 5 ? 0 : c.lineTo(X(s.x), Y(s.z))); c.closePath(); c.stroke();
      others.forEach((o, i) => { c.fillStyle = NAMES[i][2]; c.beginPath(); c.arc(X(o.st.x), Y(o.st.z), 3, 0, 7); c.fill(); }); c.fillStyle = '#ffc93c'; c.beginPath(); c.arc(X(S.x), Y(S.z), 5.5, 0, 7); c.fill(); }
    if (!$('profile').hidden) { const [c, w, h] = px($('profile')), n = 90, span = line.len, ys = Array.from({ length: n + 1 }, (_, i) => line.at(i / n * span).y), top = Math.max(...ys, course.on === 'air' ? S.y : 0) + 5, Y = y => h - 5 - (y / top) * (h - 14); c.fillStyle = '#4f94a6'; c.beginPath(); c.moveTo(0, h); ys.forEach((y, i) => c.lineTo(i / n * w, Y(y))); c.lineTo(w, h); c.fill(); c.fillStyle = '#ffc93c'; c.beginPath(); c.arc(rel / span * w, Y(S.y), 5, 0, 7); c.fill(); }
    if (performance.now() > sayTill) $('say').hidden = true;
  }

  // ---- Input ------------------------------------------------------------
  const typing = e => /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName);
  addEventListener('keydown', e => { if (typing(e) || !playing) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (/^Arrow/.test(k) || (k === ' ' && e.target.tagName !== 'BUTTON')) e.preventDefault(); if (k === ' ' && e.target.tagName === 'BUTTON') return; keys[k] = true; if (k === 'c' && !e.repeat) $('cam').click(); if (k === 'f' && !e.repeat && course.on !== 'road') $('auto').click(); if (k === 'Escape') finish(); });
  addEventListener('keyup', e => { keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = false; }); addEventListener('blur', () => { keys = {}; });
  for (const [id, k] of [['less', 'less'], ['more', 'more'], ['steerL', 'left'], ['steerR', 'right'], ['stop', 'brake']]) { const b = $(id); b.onpointerdown = e => { keys[k] = true; b.setPointerCapture?.(e.pointerId); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => { keys[k] = false; }; b.oncontextmenu = e => e.preventDefault(); }
  $('cam').onclick = () => { view = (view + 1) % 4; };
  $('auto').onclick = () => { S.free = !S.free; if (!S.free) { const q = World.nearest(line.S, S.x, S.z); S.dist = q.i * line.ds + Math.round((S.dist - q.i * line.ds) / line.len) * line.len; S.off = clamp(q.sd, -40, 40); } $('auto').textContent = S.free ? 'Follow the course' : 'Free steering'; say(S.free ? 'You have the controls: left and right arrows turn.' : 'Following the course again.', 3); };

  // ---- Loop -------------------------------------------------------------
  function size() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; const up = !playing && h < 1000 && w > 680 ? .17 : 0; if (up) cam.setViewOffset(w, h, 0, h * up, w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix(); }
  addEventListener('resize', size);
  let before = 0, slow = 0, dashAt = 0;
  function frame(ms) {
    requestAnimationFrame(frame); let dt = Math.min(.25, (ms - before) / 1000 || 0); before = ms; tick(dt, ms);
  }
  function tick(dt, ms) {
    if (playing) { let left = dt; while (left > 0) { step(Math.min(left, .05)); left -= .05; } } else { clock += dt; if (!$('done').hidden) dt = 0; if (machine.kind === 'treadmill') machine.incline(0, ms); S.watts = 160; S.cadence = foot() ? 0 : cadenceFor(160); S.v = 0; pose(S); if (course.on === 'air') S.y = line.at(S.dist).y; }
    place(me, S, dt); if (!playing) S.v = 0;
    others.forEach(o => { if (!playing) pose(o.st); place(o.m, o.st, playing ? dt : dt * .7); });
    camera(dt, playing ? undefined : clock); world.tick(clock, dt, cam, S.dist); renderer.render(world.scene, cam);
    if (playing && ms - dashAt > 120) { dashAt = ms; dash(); }
    if (dt > .045 && ++slow === 90) renderer.setPixelRatio(1), size();   // slow machine: draw fewer pixels
  }
  menu(); load(); size(); requestAnimationFrame(frame);
  self.solmara = { get state() { return S; }, start, finish, tick, set: o => { Object.assign(cfg, o); menu(); load(); size(); }, view: v => { view = v; }, get course() { return course; }, get line() { return line; }, get world() { return world; }, get game() { return game; }, make, live, machine, others: () => others };
  const keep = () => ({ cfg, on: playing, s: playing ? { dist: S.dist, t: S.t, joules: S.joules, travelled: S.travelled, climb: S.climb, manual: S.manual, y: S.y, v: S.v, rings: S.rings, laps: S.laps, lapAt: S.lapAt } : null });
  self.claude?.hot?.snapshot?.(keep);
  const back = d => { if (d?.cfg && World.COURSES[d.cfg.course]) { Object.assign(cfg, d.cfg); menu(); load(); if (d.on && d.s) { start(); Object.assign(S, d.s); pose(S); } } };
  self.claude?.hot?.ready ? self.claude.hot.ready(back) : back(self.claude?.hot?.data);
}
