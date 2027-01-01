// Turns a course description into three.js scenery.
(function (root) {
  const T = root.THREE, W = root.World, C = root.Craft, { mix, smooth, clamp } = W;
  const SIZE = 2900, SEG = 290, col = c => new T.Color(c);

  function scatter(scene, parts, list) {     // parts: [geometry, colour, options]; list: {x,y,z,s,r,sy}
    const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s = new T.Vector3();
    return parts.map(([geo, c, o]) => {
      const im = new T.InstancedMesh(geo, C.mat(c, o), list.length);
      list.forEach((p, i) => { e.set(p.tilt || 0, p.r || 0, 0); m.compose(v.set(p.x, p.y, p.z), q.setFromEuler(e), s.set(p.s, p.s * (p.sy || 1), p.s)); im.setMatrixAt(i, m); });
      im.frustumCulled = false; scene.add(im); return im;
    });
  }
  const moved = (g, x, y, z, rx = 0, rz = 0) => { g.rotateX(rx); g.rotateZ(rz); g.translate(x, y, z); return g; };
  function crumple(geo, k, seed) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const n = W.noise(p.getX(i) * 2.3 + seed, p.getZ(i) * 2.3 + p.getY(i) * 1.7 + seed); p.setXYZ(i, p.getX(i) * (1 + (n - .5) * k), p.getY(i) * (1 + (n - .5) * k), p.getZ(i) * (1 + (n - .5) * k)); } geo.computeVertexNormals(); return geo; }
  function palmLeaves() { const pos = []; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .3, ca = Math.cos(a), sa = Math.sin(a), P = (r, w, y) => [ca * r - sa * w, y, sa * r + ca * w]; const A = P(0, 0, 6.1), B = P(1.5, .45, 6.6), D = P(1.5, -.45, 6.6), E = P(3.1, 0, 5.3); pos.push(...A, ...D, ...B, ...B, ...D, ...E); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; }
  const PLANTS = {
    palm: () => [[moved(new T.CylinderGeometry(.13, .24, 6.2, 6), 0, 3.1, 0), '#9a7448'], [palmLeaves(), '#3f9a4a', { side: 2 }]],
    leaf: () => [[moved(new T.CylinderGeometry(.18, .28, 2.4, 6), 0, 1.2, 0), '#7a5a3c'], [crumple(moved(new T.IcosahedronGeometry(2.2, 1), 0, 4, 0), .35, 3), '#4f9444']],
    pine: () => [[moved(new T.CylinderGeometry(.16, .24, 1.6, 6), 0, .8, 0), '#6b4c34'], [moved(new T.ConeGeometry(1.9, 3.6, 7), 0, 3, 0), '#2f6b4a'], [moved(new T.ConeGeometry(1.35, 3, 7), 0, 5, 0), '#397a52']],
    mangrove: () => [[moved(new T.ConeGeometry(1.1, 2.6, 6, 1, true), 0, .7, 0), '#6d5138', { side: 2 }], [crumple(moved(new T.IcosahedronGeometry(2.6, 1), 0, 3.5, 0), .4, 8), '#47803a']],
    rock: () => [[crumple(new T.IcosahedronGeometry(1.5, 1), .7, 5), '#7d8486']],
  };

  function build(course, line) {
    const L = W.LOOKS[course.look], scene = new T.Scene(), rand = W.rng(20 + course.name.length * 7), anim = [];
    scene.fog = new T.Fog(col(L.low), 60, L.fog);
    const sunDir = new T.Vector3(...L.sunAt).normalize();
    const sun = new T.DirectionalLight(L.sun, .72); sun.position.copy(sunDir); scene.add(sun, new T.HemisphereLight('#ffffff', L.low, L.ambient * .78));

    // Sky dome with a sun
    const sky = new T.Mesh(new T.SphereGeometry(3600, 24, 14), new T.ShaderMaterial({ side: 1, depthWrite: false, fog: false, uniforms: { a: { value: col(L.sky) }, b: { value: col(L.low) }, s: { value: sunDir }, c: { value: col(L.sun) } },
      vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec3 d;uniform vec3 a,b,s,c;void main(){vec3 n=normalize(d);float h=clamp(n.y*1.9,0.,1.);vec3 k=mix(b,a,pow(h,.6));float q=max(dot(n,s),0.);k+=c*(pow(q,900.)*1.4+pow(q,14.)*.22);gl_FragColor=vec4(k,1.);}' }));
    scene.add(sky);

    // Ground
    const geo = new T.PlaneGeometry(SIZE, SIZE, SEG, SEG); geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position, hs = new Float32Array(p.count), near = new Array(p.count), depth = new Uint8Array(p.count);
    for (let i = 0; i < p.count; i++) { const h = W.heightAt(course, line, p.getX(i), p.getZ(i)); hs[i] = h; p.setY(i, h); depth[i] = clamp(-h / 14, 0, 1) * 255; }
    geo.computeVertexNormals();
    const pal = L.ground.map(col), cols = new Float32Array(p.count * 3), t = new T.Color(), nrm = geo.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      const h = hs[i], steep = 1 - nrm.getY(i), n = W.noise(p.getX(i) / 24, p.getZ(i) / 24);
      if (h < 2.2 + n * 1.6) t.copy(pal[0]); else t.copy(pal[1]).lerp(pal[2], clamp(n * 1.3 - .15 + h / 300, 0, 1));
      if (course.look === 'canyon' && steep > .2) t.copy(pal[3]).lerp(pal[4], Math.sin(h * .55) * .5 + .5);
      else if (steep > .3) t.lerp(pal[3], smooth(.3, .45, steep));
      if (course.look === 'arctic') t.lerp(pal[4], (course.terrain ? smooth(6, 26, h + n * 14) : smooth(28, 75, h + n * 30)) * (1 - smooth(.45, .7, steep) * .6));
      if (course.look === 'solmara' && h > 150) t.lerp(pal[4], smooth(150, 215, h + n * 20));
      const s = .93 + n * .12; cols.set([t.r * s, t.g * s, t.b * s], i * 3);
    }
    geo.setAttribute('color', new T.BufferAttribute(cols, 3));
    scene.add(new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true })));
    const hAt = (x, z) => W.heightAt(course, line, x, z);

    // Water: colour from the depth under it, moving ripples, sun glints and shore foam
    const tex = new T.DataTexture(depth, SEG + 1, SEG + 1, T.LuminanceFormat); tex.minFilter = tex.magFilter = T.LinearFilter; tex.unpackAlignment = 1; tex.needsUpdate = true;
    const wmat = new T.ShaderMaterial({ transparent: true, uniforms: { tm: { value: 0 }, dp: { value: tex }, deep: { value: col(L.water[0]) }, shal: { value: col(L.water[1]) }, sky: { value: col(L.sky) }, low: { value: col(L.low) }, sd: { value: sunDir }, sc: { value: col(L.sun) }, fg: { value: L.fog }, size: { value: SIZE } },
      vertexShader: 'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
      fragmentShader: `varying vec3 w;uniform float tm,fg,size;uniform sampler2D dp;uniform vec3 deep,shal,sky,low,sd,sc;
        vec2 rip(vec2 p){vec2 g=vec2(0.);float a=.09,f=.35;for(int i=0;i<5;i++){float k=float(i)*2.4+.6;vec2 d=vec2(cos(k),sin(k));g+=d*cos(dot(p,d)*f+tm*(1.1+.35*float(i)))*a;f*=1.75;a*=.72;}return g;}
        void main(){vec2 uv=w.xz/size+.5;float d=(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.)?texture2D(dp,uv).r:1.;float far=length(w-cameraPosition);
        vec2 r=rip(w.xz)/(1.+far*.008);vec3 n=normalize(vec3(-r.x,1.,-r.y)),v=normalize(cameraPosition-w);float f=pow(1.-max(dot(n,v),0.),4.);
        vec3 c=mix(shal,deep,smoothstep(0.,.75,d));c=mix(c,mix(low,sky,.45),clamp(f*.75+.05,0.,.8));float s=pow(max(dot(reflect(-sd,n),v),0.),160.);c+=sc*s*.9;
        float fo=smoothstep(.055,.0,d+.02*sin(tm*1.3+w.x*.12+w.z*.1)+r.x*.05);c=mix(c,vec3(1.),fo*.7);
        gl_FragColor=vec4(mix(c,low,smoothstep(60.,fg,far)),mix(.72,.97,smoothstep(0.,.35,d)));}` });
    const sea = new T.Mesh(new T.CircleGeometry(3500, 48), wmat); sea.rotation.x = -Math.PI / 2; scene.add(sea); anim.push(s => { wmat.uniforms.tm.value = s; });

    // A ribbon that follows the course
    const N = line.S.length;
    function ribbon(half, lift, c, from = 0, to = N, every = 0, off = 0) {
      const v = [], ix = []; let n = 0;
      for (let i = from; i < to; i++) { if (every && i % every > every / 2) continue; const a = line.S[i % N], b = line.S[(i + 1) % N]; for (const s of [a, b]) for (const k of [-1, 1]) v.push(s.x - s.tz * (off + k * half), s.y + lift, s.z + s.tx * (off + k * half)); ix.push(n, n + 2, n + 1, n + 1, n + 2, n + 3); n += 4; }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); scene.add(new T.Mesh(g, new T.MeshLambertMaterial({ color: c, side: 2 })));
    }
    if (course.on === 'road') {
      ribbon(4, .02, course.track ? '#c4573a' : course.gravel ? '#c8a878' : '#565b60');
      if (course.track) for (const s of [-3.9, -1.95, 0, 1.95, 3.9]) ribbon(.045, .05, '#ffffff', 0, N, 0, s); else
      if (!course.gravel) { ribbon(.07, .05, '#ffffff', 0, N, 4); for (const s of [-3.7, 3.7]) ribbon(.07, .05, '#ffffff', 0, N, 0, s); } else for (const s of [-1.3, 1.3]) ribbon(.45, .05, '#b28f60', 0, N, 0, s);
    }

    // Start and finish arch
    { const s = line.S[0], g = new T.Group(), wide = course.on === 'air' ? 0 : course.on === 'water' ? 9 : 5.5; g.position.set(s.x, s.y, s.z); g.rotation.y = Math.atan2(s.tx, s.tz);
      if (wide) { for (const k of [-1, 1]) C.add(g, new T.CylinderGeometry(.35, .45, 6.4, 8), '#ef5a2a', k * wide, 3, 0); C.add(g, C.box(wide * 2 + 1, 1.3, .5), '#ffc93c', 0, 6, 0); for (let i = 0; i < wide * 2; i++) C.add(g, C.box(.5, .42, .54), i % 2 ? '#0c3340' : '#fff6e2', i - wide + .5, 5.8, 0); }
      scene.add(g); }

    // Plants, off the course and above the waterline
    const place = (count, ok, make) => { const out = []; for (let k = 0; k < count * 14 && out.length < count; k++) { const x = (rand() - .5) * 2500, z = (rand() - .5) * 2500, q = W.nearest(line.S, x, z); if (q.d < 9) continue; const h = hAt(x, z); if (ok(h, q, x, z)) out.push(make(x, h, z, q)); } return out; };
    const flat = (x, z) => Math.abs(hAt(x + 3, z) - hAt(x - 3, z)) + Math.abs(hAt(x, z + 3) - hAt(x, z - 3)) < 5.5;
    L.plants.forEach(kind => {
      const list = place(Math.round(L.count / L.plants.length), (h, q, x, z) => h > (kind === 'mangrove' ? -.4 : 1.3) && h < (kind === 'palm' ? 26 : kind === 'rock' ? 240 : 165) && (q.d < 260 || rand() < .35) && flat(x, z), (x, h, z) => ({ x, y: h - .15, z, s: .75 + rand() * .8, r: rand() * 6.3 }));
      if (list.length) scatter(scene, PLANTS[kind](), list);
    });

    // Ice
    if (L.ice) {
      const list = place(L.ice, (h, q) => h < -6 && q.d > 24 && q.d < 420, (x, h, z, q) => ({ x, y: 0, z, s: (3 + rand() * rand() * 26) * (q.d < 60 ? .55 : 1), r: rand() * 6.3, sy: .6 + rand() * .9 }));
      const ice = scatter(scene, [[crumple(new T.IcosahedronGeometry(1, 1), .75, 2), '#e4f4fc', { shininess: 60, emissive: '#3f6f8c' }]], list), under = list.map(o => ({ ...o, y: -.25, s: o.s * 1.25, sy: .12 }));
      scatter(scene, [[new T.CylinderGeometry(1, .8, 1, 9), '#6fd3df', { transparent: true, opacity: .75 }]], under);
      scatter(scene, [[new T.CylinderGeometry(1, 1, .3, 7), '#ffffff']], place(140, (h, q) => h < -4 && q.d > 14 && q.d < 200, (x, h, z) => ({ x, y: .05, z, s: .6 + rand() * 2.8, r: rand() * 6 })));
    }
    if (L.penguins) { const list = place(L.penguins, (h, q) => h > 20 && h < 48 && q.d < 170, (x, h, z) => ({ x, y: h, z, s: 1.5 + rand() * .5, r: rand() * 6.3 })); scatter(scene, [[moved(new T.SphereGeometry(.24, 8, 8).scale(1, 1.75, 1), 0, .42, 0), '#1c2a35'], [moved(new T.SphereGeometry(.2, 8, 8).scale(1, 1.75, .7), 0, .4, .11), '#ffffff'], [moved(new T.ConeGeometry(.05, .18, 5), 0, .7, .27, Math.PI / 2), '#ffb02e']], list); }

    // Village and lighthouse
    if (course.look === 'solmara' || course.look === 'coast') {
      const list = place(70, (h, q, x, z) => h > 3 && h < 55 && q.d > 14 && q.d < 95 && flat(x, z), (x, h, z, q) => ({ x, y: h, z, s: 1 + rand() * .5, r: Math.atan2(line.S[q.i].x - x, line.S[q.i].z - z) }));
      const cs = ['#fff6e2', '#ffd9b0', '#bfe3e0']; cs.forEach((c, i) => { const l = list.filter((_, k) => k % 3 === i); if (l.length) scatter(scene, [[moved(C.box(7, 4.4, 6), 0, 1.7, 0), c], [moved(new T.ConeGeometry(5.6, 2.4, 4).rotateY(Math.PI / 4), 0, 5.1, 0), i === 2 ? '#2b6f86' : '#d9532c'], [moved(C.box(1.2, 2.2, .2), 0, 1.2, 3), '#0c3340'], [moved(C.box(4.8, 1, .2).translate(0, 0, 0), 0, 2.7, 3), '#5aa7b8']], l); });
      const spot = place(1, (h, q) => h > 4 && h < 40 && q.d > 30 && q.d < 150 && q.sd > 0, (x, h, z) => ({ x, h, z }))[0];
      if (spot) { const g = new T.Group(); g.position.set(spot.x, spot.h, spot.z); for (let i = 0; i < 6; i++) C.add(g, new T.CylinderGeometry(3 - i * .25 - .25, 3 - i * .25, 4, 12), i % 2 ? '#d9402c' : '#ffffff', 0, i * 4, 0); C.add(g, C.ball(1.7), '#ffe58a', 0, 23.4, 0, 0, 0, 0, { emissive: '#ffcf5a' }); scene.add(g); }
    }
    // Course buoys on open water
    if (course.on === 'water') { const list = []; const w = course.look === 'canyon' || course.look === 'mangrove' ? 0 : 11; if (w) for (let i = 6; i < N; i += 16) for (const s of [-w, w]) { const a = line.S[i]; list.push({ x: a.x - a.tz * s, y: 0, z: a.z + a.tx * s, s: 1, side: s }); }
      for (const [sgn, c] of [[-1, '#ef5a2a'], [1, '#ffc93c']]) { const l = list.filter(o => o.side * sgn > 0); if (l.length) scatter(scene, [[moved(new T.SphereGeometry(.5, 8, 6), 0, .15, 0), c], [moved(new T.ConeGeometry(.25, .9, 6), 0, .9, 0), c]], l); } }

    // Clouds drift
    { const list = []; for (let i = 0; i < 46; i++) { const a = rand() * 6.3, r = 700 + rand() * 1900, y = 330 + rand() * 260, s = 28 + rand() * 45; for (let k = 0; k < 4; k++) list.push({ x: Math.cos(a) * r + (k - 1.5) * s * .9, y: y + rand() * 10, z: Math.sin(a) * r + rand() * s * .6, s: s * (1 - Math.abs(k - 1.5) * .28), sy: .42 }); }
      const c = scatter(scene, [[new T.IcosahedronGeometry(1, 1), '#ffffff', { emissive: '#8fa4b0', fog: false }]], list)[0]; anim.push(s => { c.rotation.y = s * .0012; }); }
    // Snow
    if (L.flakes) { const n = 1400, a = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) a[i] = (rand() - .5) * 80; const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3)); const m = new T.Points(g, new T.PointsMaterial({ color: '#fff', size: .13, transparent: true, opacity: .85 })); m.frustumCulled = false; scene.add(m); anim.push((s, dt, cam) => { for (let i = 0; i < n; i++) { a[i * 3 + 1] -= dt * 1.5; if (a[i * 3 + 1] < -40) a[i * 3 + 1] += 80; a[i * 3] += Math.sin(s + i) * dt * .5; } g.attributes.position.needsUpdate = true; m.position.copy(cam.position); }); }

    // Dolphins, or whales where it is cold, that surface near the course
    if (course.on !== 'road') { const big = L.ice ? 3 : 1; for (let k = 0; k < (L.ice ? 2 : 5); k++) { const g = new T.Group(), c = L.ice ? '#33506a' : '#6d93a8'; C.add(g, new T.SphereGeometry(.42, 10, 8).scale(1, 1, 3.1), c); C.add(g, new T.ConeGeometry(.2, .6, 4), c, 0, .55, -.1, -.5); C.add(g, C.box(1.1, .07, .4), c, 0, 0, -1.45); g.scale.setScalar(big); scene.add(g);
      let at = Math.floor(rand() * N), side = 1, seen = -k * 1.4; anim.push((s, dt, cam, d) => { seen += dt / (big > 1 ? 1.9 : 1); const u = seen % 7; if (u < dt * 1.1) { at = Math.floor(((d + 25 + rand() * 90) / line.len % 1) * N); side = (rand() < .5 ? -1 : 1) * (8 + rand() * 14 * Math.sqrt(big)); } const q = line.S[((at % N) + N) % N], x = q.x - q.tz * side, z = q.z + q.tx * side, w = u / 1.7; g.visible = w < 1 && hAt(x, z) < -2.5; if (g.visible) { g.position.set(x + q.tx * w * 7 * big, Math.sin(w * Math.PI) * 1.7 * Math.min(big, 1.2) - .8 * big * .6, z + q.tz * w * 7 * big); g.rotation.set(-(Math.cos(w * Math.PI)) * .8, Math.atan2(q.tx, q.tz), 0, 'YXZ'); } }); } }
    // Birds
    { const wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute([0, 0, .25, 1.1, .1, -.1, 0, 0, -.25], 3)); wg.computeVertexNormals(); const m = new T.MeshBasicMaterial({ color: L.ice ? '#ffffff' : '#f7f7f2', side: 2 });
      for (let k = 0; k < 14; k++) { const g = new T.Group(), a = new T.Mesh(wg, m), b = new T.Mesh(wg, m); b.scale.x = -1; g.add(a, b); scene.add(g); const r = 16 + rand() * 45, y = 12 + rand() * 25, o = rand() * 6.3, sp = .16 + rand() * .14; anim.push((s, dt, cam, d) => { const q = line.at(d + 60 + k * 9), t2 = s * sp + o; g.position.set(q.x + Math.cos(t2) * r, (course.on === 'air' ? q.y : Math.max(q.y, 0)) + y, q.z + Math.sin(t2) * r); g.rotation.y = -t2; a.rotation.z = Math.sin(s * 7 + k) * .5; b.rotation.z = -a.rotation.z; }); } }

    // Rings for the aircraft
    const rings = []; if (course.on === 'air') { const g = new T.TorusGeometry(13, .9, 8, 36), step = Math.round(235 / line.ds); for (let i = step; i < N - 8; i += step) { const s = line.S[i], m = new T.Mesh(g, new T.MeshPhongMaterial({ color: '#ffc93c', emissive: '#b0600a' })); m.position.set(s.x, s.y, s.z); m.rotation.y = Math.atan2(s.tx, s.tz); scene.add(m); rings.push({ m, d: i * line.ds, s, got: false }); } }
    return { scene, hAt, rings, sky, sea, tick: (s, dt, cam, d) => { sky.position.copy(cam.position); sky.position.y = 0; anim.forEach(f => f(s, dt, cam, d)); }, dispose() { scene.traverse(o => { if (o.geometry) o.geometry.dispose(); }); tex.dispose(); } };
  }
  root.Scenery = { build };
})(self);
