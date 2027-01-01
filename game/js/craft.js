// Low-poly models built from simple shapes. Each craft returns { group, move(state, dt) }.
// Models face +Z. Sizes are in metres.
(function (root) {
  const T = root.THREE;
  const mats = {};
  const mat = (c, o) => mats[c + JSON.stringify(o || 0)] || (mats[c + JSON.stringify(o || 0)] = new T.MeshPhongMaterial({ color: c, flatShading: true, shininess: 18, ...o }));
  const add = (g, geo, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, o) => { const m = new T.Mesh(geo, typeof c === 'string' ? mat(c, o) : c); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; g.add(m); return m; };
  const box = (x, y, z) => new T.BoxGeometry(x, y, z), ball = (r, n = 10) => new T.SphereGeometry(r, n, Math.max(6, n - 2));
  const up = new T.Vector3(0, 1, 0), va = new T.Vector3(), vb = new T.Vector3();
  // A rod between two points; reused each frame for limbs.
  function rod(g, r, c) { return add(g, new T.CylinderGeometry(r, r, 1, 8), c); }
  function span(m, a, b) { va.set(...a); vb.set(...b); m.position.copy(va).lerp(vb, .5); vb.sub(va); const l = vb.length() || .001; m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(up, vb.divideScalar(l)); }
  const tube = (g, a, b, r, c) => { const m = rod(g, r, c); span(m, a, b); return m; };
  // Middle joint of a two-part limb, bending toward dir.
  function joint(a, b, l1, l2, dir) {
    const d = [0, 1, 2].map(i => b[i] - a[i]), L = Math.min(Math.hypot(...d), l1 + l2 - .002), q = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - q * q));
    const u = d.map(v => v / (Math.hypot(...d) || 1)), k = dir[0] * u[0] + dir[1] * u[1] + dir[2] * u[2], w = dir.map((v, i) => v - k * u[i]), n = Math.hypot(...w) || 1;
    return a.map((v, i) => v + u[i] * q + w[i] / n * h);
  }

  function person(g, kit, skin = '#c98d63') {
    const p = { limbs: {} };
    p.trunk = rod(g, .15, kit); p.head = add(g, ball(.115), skin); p.hat = add(g, new T.SphereGeometry(.135, 10, 6, 0, 7, 0, 1.7), '#f4f1e8');
    for (const s of [-1, 1]) p.limbs[s] = { thigh: rod(g, .07, '#23303a'), shin: rod(g, .05, skin), arm: rod(g, .045, kit), fore: rod(g, .036, skin), foot: add(g, box(.09, .07, .26), '#f4f1e8'), hand: add(g, ball(.05, 6), skin) };
    p.pose = (hip, neck, feet, hands, knee = [0, 1, .6], elbow = [0, -1, 0]) => {
      span(p.trunk, hip, neck); const lean = neck[2] - hip[2];
      p.head.position.set(neck[0], neck[1] + .19, neck[2] + .05 + lean * .12); p.hat.position.copy(p.head.position).y += .03;
      for (const s of [-1, 1]) {
        const L = p.limbs[s], h = [hip[0] + s * .09, hip[1], hip[2]], sh = [neck[0] + s * .18, neck[1] - .04, neck[2]], f = feet[s], k = joint(h, f, .44, .45, knee), H = hands[s], e = joint(sh, H, .3, .28, [elbow[0] + s * .5, elbow[1], elbow[2]]);
        span(L.thigh, h, k); span(L.shin, k, f); span(L.arm, sh, e); span(L.fore, e, H); L.foot.position.set(f[0], f[1] - .03, f[2] + .07); L.hand.position.set(...H);
      }
    };
    return p;
  }
  function wheel(g, z, r, c = '#1d2226') {
    const w = new T.Group(); w.position.set(0, r, z); g.add(w);
    add(w, new T.TorusGeometry(r - .02, .022, 6, 28), c, 0, 0, 0, 0, Math.PI / 2);
    for (let i = 0; i < 6; i++) add(w, box(.008, r * 1.9, .008), '#c9d0d4', 0, 0, 0, i * Math.PI / 6);
    return w;
  }

  function bike(kit = '#ef5a2a') {
    const g = new T.Group(), al = '#cfd6da', R = .34, rear = wheel(g, -.5, R), front = wheel(g, .5, R);
    const bb = [0, .28, -.07], seat = [0, .82, -.24], hs = [0, .86, .3], hb = [0, .72, .35];
    tube(g, bb, seat, .018, al); tube(g, seat, hs, .018, al); tube(g, bb, hb, .024, al); tube(g, hb, hs, .022, al);
    for (const s of [-.05, .05]) { tube(g, [s * .6, .28, -.07], [s, R, -.5], .01, al); tube(g, [s * .4, .8, -.23], [s, R, -.5], .009, al); tube(g, [s, .7, .36], [s, R, .5], .012, '#33383c'); }
    tube(g, seat, [0, .95, -.28], .014, '#33383c'); add(g, box(.13, .04, .26), '#1d2226', 0, .97, -.27);
    tube(g, [0, .9, .29], [0, .93, .4], .014, '#33383c'); tube(g, [-.21, .93, .4], [.21, .93, .4], .015, '#1d2226');
    for (const s of [-1, 1]) { tube(g, [s * .21, .93, .4], [s * .21, .92, .5], .015, '#1d2226'); tube(g, [s * .21, .92, .5], [s * .21, .8, .42], .015, '#1d2226'); }
    const crank = new T.Group(); crank.position.set(...bb); g.add(crank);
    add(crank, new T.CylinderGeometry(.095, .095, .008, 20), kit, .05, 0, 0, 0, 0, Math.PI / 2); for (const s of [-1, 1]) { add(crank, box(.018, .19, .025), '#33383c', s * .085, s * .085, 0); add(crank, box(.09, .02, .07), '#1d2226', s * .13, s * .17, 0); }
    const man = person(g, kit); let a = 0;
    return { group: g, eye: 1.5, move(s, dt) {
      a += (s.cadence / 60) * Math.PI * 2 * dt; rear.rotation.x += s.v / R * dt; front.rotation.x = rear.rotation.x; crank.rotation.x = a;
      const feet = {}; for (const q of [-1, 1]) feet[q] = [q * .12, bb[1] + Math.cos(a) * q * .17 + .04, bb[2] + Math.sin(a) * q * .17];
      man.pose([0, 1.02, -.25], [0, 1.42, .1], feet, { [-1]: [-.21, .95, .47], 1: [.21, .95, .47] });
      g.rotation.z = -s.lean * .5;
    } };
  }
  // Shared recumbent pedalling pod for the two aircraft.
  function pod(g, kit) {
    const man = person(g, kit); let a = 0; add(g, box(.4, .06, .42), '#33383c', 0, -.02, -.3); add(g, box(.4, .5, .06), '#33383c', 0, .24, -.52, -.25);
    return (s, dt) => { a += (s.cadence / 60) * Math.PI * 2 * dt; const f = {}; for (const q of [-1, 1]) f[q] = [q * .12, .2 + Math.cos(a) * q * .15, .42 + Math.sin(a) * q * .15];
      man.pose([0, .12, -.28], [0, .66, -.42], f, { [-1]: [-.24, .34, .08], 1: [.24, .34, .08] }); return a; };
  }
  function plane(kit = '#ef5a2a') {
    const g = new T.Group(), skin = '#fbf4df', frame = '#cfd6da', ride = pod(g, kit);
    const wing = new T.Group(); wing.position.set(0, 1.25, -.1); g.add(wing);
    for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) add(wing, box(1.35, .06, 1.15 - i * .16), i === 3 ? kit : skin, s * (.68 + i * 1.33), i * .07 + .02, -i * .05, 0, 0, s * .06); tube(g, [s * .2, .05, 0], [s * 2.2, 1.28, -.1], .02, frame); }
    tube(g, [0, 1.15, .3], [0, .95, -3.4], .05, frame); tube(g, [0, 0, .7], [0, 1.2, .35], .025, frame); tube(g, [0, .1, -.55], [0, 1.15, -.3], .025, frame);
    add(g, box(2.1, .05, .5), skin, 0, .98, -3.4); add(g, box(.05, .95, .55), kit, 0, 1.4, -3.4);
    for (const [x, z] of [[-.45, .1], [.45, .1], [0, -3.2]]) { const w = wheel(g, z, .16); w.position.set(x, z < -1 ? .6 : -.38, z); }
    const prop = new T.Group(); prop.position.set(0, 1.12, .75); g.add(prop); add(prop, ball(.11), kit); for (const s of [-1, 1]) add(prop, box(.13, 1.15, .035), '#8a5a33', 0, s * .6, 0, 0, s * .35);
    return { group: g, eye: 1.7, move(s, dt) { const a = ride(s, dt); prop.rotation.z = a * 3.2; g.rotation.z = -s.lean * 1.1; g.rotation.x = -Math.max(-.3, Math.min(.35, s.vy * .06)); wing.rotation.z = Math.sin(a * .5) * .004; } };
  }
  function copter(kit = '#ef5a2a') {
    const g = new T.Group(), frame = '#cfd6da', ride = pod(g, kit);
    tube(g, [0, 0, .75], [0, 1.6, .1], .025, frame); tube(g, [0, .05, -.55], [0, 1.6, -.1], .025, frame); tube(g, [0, 1.35, -.1], [0, 1.15, -2.9], .045, frame);
    add(g, new T.SphereGeometry(.62, 12, 8, 0, Math.PI, .3, 1.5), new T.MeshPhongMaterial({ color: '#bfe9f2', transparent: true, opacity: .32, side: 2, depthWrite: false }), 0, .3, .35);
    for (const s of [-1, 1]) { tube(g, [s * .55, -.42, -.9], [s * .55, -.42, 1], .03, '#33383c'); for (const z of [-.5, .55]) tube(g, [s * .55, -.42, z], [s * .16, 0, z * .7], .02, frame); }
    const rotor = new T.Group(); rotor.position.set(0, 1.72, 0); g.add(rotor); add(rotor, new T.CylinderGeometry(.09, .09, .2, 8), '#33383c');
    for (let i = 0; i < 4; i++) { const b = new T.Group(); b.rotation.y = i * Math.PI / 2; rotor.add(b); add(b, box(.24, .03, 2.7), '#fbf4df', 0, .04, 1.45, 0, 0, .12); add(b, box(.25, .035, .3), kit, 0, .04, 2.7, 0, 0, .12); }
    const tail = new T.Group(); tail.position.set(.12, 1.2, -2.9); g.add(tail); for (let i = 0; i < 3; i++) add(tail, box(.02, .85, .09), kit, 0, 0, 0, i * Math.PI / 3); add(g, box(.04, .7, .35), kit, 0, 1.45, -2.75);
    return { group: g, eye: 1.8, move(s, dt) { const a = ride(s, dt); rotor.rotation.y = a * 2.1; tail.rotation.x = a * 5; g.rotation.z = -s.lean * .8; g.rotation.x = Math.min(.3, s.v * .012); } };
  }
  function hull(g, len, w, h, c, deck) {
    const geo = new T.CylinderGeometry(1, 1, 1, 10, 12), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const t = p.getY(i) * 2, k = Math.pow(Math.max(0, 1 - t * t), .55); const x = p.getX(i), y = p.getZ(i); p.setXYZ(i, x * k * w / 2, (y > 0 ? y * .25 : y) * k * h + Math.pow(Math.abs(t), 4) * h * .45, t * len / 2); }
    geo.computeVertexNormals(); add(g, geo, new T.MeshPhongMaterial({ color: c, side: 2, shininess: 60 })); add(g, box(w * .5, .03, len * .32), deck, 0, h * .24, 0);
  }
  function shell(kit = '#ef5a2a') {
    const g = new T.Group(); hull(g, 7.6, .44, .2, '#f4f1e8', '#23303a'); add(g, box(.46, .02, 1.1), kit, 0, .09, 3.0); for (const s of [-1, 1]) { tube(g, [s * .2, .12, .1], [s * .8, .24, 0], .015, '#cfd6da'); tube(g, [s * .2, .12, -.35], [s * .8, .24, 0], .015, '#cfd6da'); }
    const oars = {}; for (const s of [-1, 1]) { const o = new T.Group(); o.position.set(s * .8, .28, 0); g.add(o); tube(o, [-s * .82, 0, 0], [s * 1.95, 0, 0], .022, '#e9e2d0'); add(o, box(.46, .2, .025), kit, s * 2.1, 0, 0); oars[s] = o; }
    const man = person(g, kit), seat = add(g, box(.28, .04, .24), '#1d2226'); let a = 0;
    // A rower faces the stern: feet toward -Z, body moving back toward the bow on the drive.
    return { group: g, eye: 1.2, move(s, dt) {
      a = (a + (s.cadence / 60) * dt) % 1; const drive = a < .4, u = drive ? .5 - .5 * Math.cos(a / .4 * Math.PI) : .5 + .5 * Math.cos((a - .4) / .6 * Math.PI);
      const hipZ = -.12 + .52 * Math.min(1, u * 1.25), lean = -.2 + .5 * u, reach = u; seat.position.set(0, .2, hipZ);
      const ang = .95 - 1.75 * reach; for (const q of [-1, 1]) { oars[q].rotation.y = q * ang; oars[q].rotation.z = q * (drive ? -.13 : .05); }
      const hz = q => [q * (.8 - .82 * Math.cos(ang)) + q * .03, .3 + (drive ? .05 : -.03), Math.sin(ang) * .82 * -1];
      man.pose([0, .3, hipZ], [0, .86, hipZ + lean], { [-1]: [-.1, .2, -.62], 1: [.1, .2, -.62] }, { [-1]: hz(-1), 1: hz(1) }, [0, 1, .3], [0, -1, .6]);
      man.head.position.z -= .05; g.position.y += .02 * Math.sin(a * 6.28);
    } };
  }
  function kayak(kit = '#ef5a2a') {
    const g = new T.Group(); hull(g, 5, .6, .3, kit, '#23303a'); add(g, new T.TorusGeometry(.27, .035, 6, 16), '#1d2226', 0, .13, -.15, Math.PI / 2);
    const pad = new T.Group(); g.add(pad); tube(pad, [-1.05, 0, 0], [1.05, 0, 0], .018, '#23303a'); for (const s of [-1, 1]) add(pad, box(.42, .17, .02), '#ffd23c', s * 1.2, 0, 0);
    const man = person(g, '#1d6f86'); let a = 0;
    return { group: g, eye: 1.1, move(s, dt) {
      a += (s.cadence / 60) * Math.PI * dt; const roll = Math.sin(a) * .62, yaw = Math.cos(a) * .5; pad.position.set(0, .62, .32); pad.rotation.set(0, yaw, roll);
      const H = q => { const x = q * .36; return [x * Math.cos(roll) * Math.cos(yaw), .62 + x * Math.sin(roll), .32 - x * Math.sin(yaw)]; };
      man.pose([0, .14, -.18], [Math.sin(a) * .03, .68, -.08], { [-1]: [-.12, .08, .62], 1: [.12, .08, .62] }, { [-1]: H(-1), 1: H(1) }, [0, 1, 0]); g.rotation.z = Math.sin(a) * .03 - s.lean * .3;
    } };
  }
  function walker(kit = '#ef5a2a') {
    const g = new T.Group(), man = person(g, kit); let a = 0;
    return { group: g, eye: 1.6, move(s, dt) {
      a += (s.cadence / 60) * Math.PI * dt; const run = Math.max(0, Math.min(1, (s.v - 1.8) / 1.2)), go = Math.min(1, s.v / 1.2), F = {}, H = {}, bob = Math.abs(Math.sin(a)) * .05 * go * (1 + run);
      for (const q of [-1, 1]) { const w = a + (q > 0 ? Math.PI : 0), c = Math.cos(w), up = Math.max(0, -Math.sin(w)); F[q] = [q * .1, .07 + up * (.12 + .2 * run) * go, c * (.3 + .12 * run) * go]; H[q] = [q * (.27 - .05 * run), .92 + .22 * run + Math.abs(c) * .05, -c * .24 * go + .08 + .1 * run]; }
      man.pose([0, .9 + bob, 0], [0, 1.43 + bob, .04 + .1 * run], F, H, [0, .2, 1], [0, -.6, -1]);
    } };
  }
  root.Craft = { walker, bike, plane, copter, shell, kayak, mat, box, ball, add, tube };
})(self);
