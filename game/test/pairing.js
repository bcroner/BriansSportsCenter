// Pairs with a pretend trainer, rower and power meter to check the whole conversation.
const D = require('../js/devices.js'), A = require('assert');
const missing = () => { throw Object.assign(new Error('none'), { name: 'NotFoundError' }); };
function fake(services) {
  const wrote = [], chars = {};
  const dev = { name: 'Pretend', addEventListener() {}, gatt: { connect: async () => ({ getPrimaryService: async s => services[s] ? { getCharacteristic: async c => { if (!services[s].includes(c)) missing(); return chars[c] = { addEventListener: (_, f) => chars[c].fire = b => f({ target: { value: new DataView(Uint8Array.from(b).buffer) } }), startNotifications: async () => {}, writeValue: async v => wrote.push([...new Uint8Array(v.buffer || v)]) }; } } : missing() }) } };
  Object.defineProperty(globalThis, 'navigator', { value: { bluetooth: { requestDevice: async () => dev } }, configurable: true });
  return { wrote, chars };
}
(async () => {
  let got = {}, said = ''; const make = () => new D.Machine(d => got = d, s => said = s);
  let f = fake({ [0x1826]: [0x2ad2, 0x2ad9] }), m = make(); A.equal(await m.connect(), 'bike'); A.deepEqual(f.wrote, [[0], [7]]); A.match(said, /resistance follows/);
  f.chars[0x2ad2].fire([0x44, 0, 0xB8, 0x0B, 0xB4, 0, 0xFA, 0]); A.equal(got.watts, 250); A.equal(got.cadence, 90);
  await m.grade(5, 2000); await m.grade(6, 2500); await m.target(210, 3200); A.equal(f.wrote.length, 4); A.deepEqual(f.wrote[2].slice(0, 5), [0x11, 0, 0, 0xF4, 1]); A.deepEqual(f.wrote[3], [5, 210, 0]);
  f = fake({ [0x1826]: [0x2ad1] }); m = make(); A.equal(await m.connect(), 'rower'); f.chars[0x2ad1].fire([0x2C, 0, 48, 10, 0, 100, 0, 0, 120, 0, 203, 0]); A.equal(got.watts, 203);
  f = fake({ [0x1818]: [0x2a63] }); m = make(); A.equal(await m.connect(), 'power'); f.chars[0x2a63].fire([0, 0, 44, 1]); A.equal(got.watts, 300);
  // A treadmill: speed is read, the belt is never commanded, and the incline moves only when allowed, in half-percent steps.
  f = fake({ [0x1826]: [0x2acd, 0x2ad9] }); m = make(); A.equal(await m.connect(), 'treadmill'); f.chars[0x2acd].fire([0, 0, 0x1C, 2]); A.equal(Math.round(got.speed * 10), 54);
  await m.target(200, 9000); await m.grade(9, 18000); await m.incline(6, 27000); A.deepEqual(f.wrote, []);
  await m.allowIncline(true); for (let i = 1; i <= 40; i++) await m.incline(20, 30000 + i * 6000); await m.allowIncline(false); await m.incline(0, 9e6);
  A.deepEqual(f.wrote[0], [0]); A.deepEqual(f.wrote[1], [3, 5, 0]); A.deepEqual(f.wrote[f.wrote.length - 1], [3, 80, 0]); A(f.wrote.every(w => w[0] === 0 || w[0] === 3));
  console.log('Pairing tests passed');
})().catch(e => { console.error(e); process.exit(1); });
