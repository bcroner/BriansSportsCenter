// Bluetooth fitness devices: smart trainers, bikes, rowers and treadmills that speak the standard
// Fitness Machine Service (FTMS), plus plain power meters and heart-rate straps.
// Needs a browser with Web Bluetooth (Chrome or Edge) on https:// or http://localhost.
(function (root) {
  const u16 = (d, o) => d.getUint16(o, true), s16 = (d, o) => d.getInt16(o, true);

  // Each reader walks the optional fields in the order the specification lists them.
  function parseIndoorBike(d) {
    const f = u16(d, 0), r = {}; let o = 2;
    if (!(f & 1)) { r.speed = u16(d, o) * 0.01; o += 2; }
    if (f & 2) o += 2;
    if (f & 4) { r.cadence = u16(d, o) * 0.5; o += 2; }
    if (f & 8) o += 2;
    if (f & 16) o += 3;
    if (f & 32) o += 2;
    if (f & 64) { r.watts = s16(d, o); o += 2; }
    if (f & 128) o += 2;
    if (f & 256) o += 5;
    if (f & 512) { r.heart = d.getUint8(o); }
    return r;
  }
  function parseRower(d) {
    const f = u16(d, 0), r = {}; let o = 2;
    if (!(f & 1)) { r.cadence = d.getUint8(o) * 0.5; r.strokes = u16(d, o + 1); o += 3; }
    if (f & 2) o += 1;
    if (f & 4) o += 3;
    if (f & 8) { r.pace = u16(d, o); o += 2; }
    if (f & 16) o += 2;
    if (f & 32) { r.watts = s16(d, o); o += 2; }
    if (f & 64) o += 2;
    if (f & 128) o += 2;
    if (f & 256) o += 5;
    if (f & 512) { r.heart = d.getUint8(o); }
    if (r.watts === undefined && r.pace) r.watts = r.pace < 65535 ? 2.8 / Math.pow(r.pace / 500, 3) : 0;
    return r;
  }
  function parseTreadmill(d) {                     // speed and incline come first, so nothing after them is read
    const f = u16(d, 0), r = {}; let o = 2;
    if (!(f & 1)) { r.speed = u16(d, o) * 0.01; o += 2; }
    if (f & 2) o += 2;
    if (f & 4) o += 3;
    if (f & 8) { r.incline = s16(d, o) * 0.1; o += 4; }
    return r;
  }
  function parsePower(d, last) {
    const f = u16(d, 0), r = { watts: s16(d, 2) }; let o = 4;
    if (f & 1) o += 1;
    if (f & 4) o += 2;
    if (f & 16) o += 6;
    if (f & 32) {
      const revs = u16(d, o), time = u16(d, o + 2);
      if (last && last.time !== undefined) {
        const dr = (revs - last.revs) & 0xffff, dt = ((time - last.time) & 0xffff) / 1024;
        if (dt > 0 && dr < 20) r.cadence = (dr / dt) * 60;
      }
      if (last) { last.revs = revs; last.time = time; }
    }
    return r;
  }
  const parseHeart = d => ({ heart: d.getUint8(0) & 1 ? u16(d, 1) : d.getUint8(1) });

  // Control messages. Grade in percent; the rest are the specification's resolutions.
  function msgSimulation(gradePct, crr = 0.004, cw = 0.51, wind = 0) {
    const b = new DataView(new ArrayBuffer(7));
    b.setUint8(0, 0x11); b.setInt16(1, Math.round(wind * 1000), true);
    b.setInt16(3, Math.round(gradePct * 100), true);
    b.setUint8(5, Math.round(crr * 10000)); b.setUint8(6, Math.round(cw * 100));
    return b;
  }
  function msgTargetPower(watts) {
    const b = new DataView(new ArrayBuffer(3));
    b.setUint8(0, 0x05); b.setInt16(1, Math.round(watts), true);
    return b;
  }

  function msgIncline(pct) {
    const b = new DataView(new ArrayBuffer(3));
    b.setUint8(0, 0x03); b.setInt16(1, Math.round(pct * 10), true);
    return b;
  }

  // A treadmill's belt is only ever started, stopped or sped up by the person on it, using its own buttons.
  // This file has no message that does so, and must not gain one.
  class Machine {
    constructor(onData, onStatus) { this.onData = onData; this.onStatus = onStatus; this.control = null; this.busy = false; this.sent = 0; }
    static available() { return typeof navigator !== 'undefined' && !!navigator.bluetooth; }

    async connect() {
      const dev = await navigator.bluetooth.requestDevice({
        filters: [{ services: [0x1826] }, { services: [0x1818] }], optionalServices: [0x1826, 0x1818],
      });
      this.dev = dev; this.control = this.footControl = null; this.slope = 0; this.kind = null;
      dev.addEventListener('gattserverdisconnected', () => { this.control = null; this.onData({ lost: true }); this.onStatus('Lost the connection to ' + (dev.name || 'the machine')); });
      const gatt = await dev.gatt.connect();
      let kind = null;
      try {
        const svc = await gatt.getPrimaryService(0x1826);
        for (const [id, parse, k] of [[0x2ad2, parseIndoorBike, 'bike'], [0x2ad1, parseRower, 'rower'], [0x2acd, parseTreadmill, 'treadmill']]) {
          try { await this.listen(await svc.getCharacteristic(id), parse); kind = k; break; } catch (e) { /* not this kind of machine */ }
        }
        if (kind === 'bike') try {
          const cp = await svc.getCharacteristic(0x2ad9);
          await cp.startNotifications();
          await cp.writeValue(Uint8Array.of(0x00));   // ask for control
          await cp.writeValue(Uint8Array.of(0x07));   // start
          this.control = cp;
        } catch (e) { /* reports power but cannot be controlled */ }
        // For the incline alone. The start command (0x07) is never sent to a treadmill.
        if (kind === 'treadmill') try { const cp = await svc.getCharacteristic(0x2ad9); await cp.startNotifications(); this.footControl = cp; } catch (e) { /* speed only */ }
      } catch (e) { /* no fitness service: try a power meter */ }
      if (!kind) {
        const svc = await gatt.getPrimaryService(0x1818), last = {};
        await this.listen(await svc.getCharacteristic(0x2a63), d => parsePower(d, last)); kind = 'power';
      }
      this.kind = kind;
      this.onStatus(`${dev.name || 'Machine'} connected${kind === 'bike' ? (this.control ? ', resistance follows the course' : ', resistance not controllable') : ''}`);
      return kind;
    }
    async listen(ch, parse) {
      ch.addEventListener('characteristicvaluechanged', e => { try { this.onData(parse(e.target.value)); } catch (x) { /* short packet */ } });
      await ch.startNotifications();
    }
    // At most one message a second, and never two at once.
    async send(view, now) {
      if (!this.control || this.busy || now - this.sent < 1000) return;
      this.busy = true; this.sent = now;
      try { await this.control.writeValue(view.buffer); } catch (e) { /* next one will do */ }
      this.busy = false;
    }
    grade(pct, now) { return this.kind === 'treadmill' ? undefined : this.send(msgSimulation(pct), now); }
    // Off until the player asks for it. Moves by at most half a percent every five seconds.
    async allowIncline(on) {
      if (!this.footControl) return false;
      if (on) await this.footControl.writeValue(Uint8Array.of(0x00));
      this.control = on ? this.footControl : null; this.slope = this.slope || 0; return true;
    }
    incline(pct, now) {
      if (this.kind !== 'treadmill' || !this.control || now - this.sent < 5000) return;
      const next = Math.max(0, Math.min(8, this.slope + Math.max(-.5, Math.min(.5, pct - this.slope))));
      if (Math.abs(next - this.slope) < .1) return;
      this.slope = next; return this.send(msgIncline(next), now);
    }
    target(w, now) { return this.kind === 'treadmill' ? undefined : this.send(msgTargetPower(w), now); }
    static async heart(onData) {
      const dev = await navigator.bluetooth.requestDevice({ filters: [{ services: [0x180d] }] });
      const svc = await (await dev.gatt.connect()).getPrimaryService(0x180d);
      const ch = await svc.getCharacteristic(0x2a37);
      ch.addEventListener('characteristicvaluechanged', e => onData(parseHeart(e.target.value)));
      await ch.startNotifications();
      return dev.name || 'Heart strap';
    }
  }
  const api = { parseTreadmill, msgIncline, parseIndoorBike, parseRower, parsePower, parseHeart, msgSimulation, msgTargetPower, Machine };
  if (typeof module !== 'undefined') module.exports = api; else root.Devices = api;
})(typeof self !== 'undefined' ? self : this);
