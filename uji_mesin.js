// node uji_mesin.js: bandingkan mesin halaman dengan e7c_rancangan_akhir.py (nilai acuan dari 2.000 ulangan Python)
const fs = require('fs'), L = 20000, UKUR = JSON.parse(fs.readFileSync(__dirname + '/ukur.json')), A = JSON.parse(fs.readFileSync(__dirname + '/acuan.json'));
const rng = (s) => { let a = s >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const {tahun, geografi} = new Function('L', 'UKUR', fs.readFileSync(__dirname + '/mesin.js', 'utf8') + ';return {tahun, geografi};')(L, UKUR);
let gagal = 0;
for (const a of A){ const n = 1500; let f = 0, q = 0, f2 = 0; for (let i = 0; i < n; i++){ const r = rng(1e6 + i * 7919), R = tahun(r, {b:200, aud:.15, ...a.P}, geografi(r)), e = R.M[11]; f += e.found; f2 += e.found ** 2; q += e.rfound; }
  f /= n; q /= n; const se = Math.sqrt((f2 / n - f * f) / n + a.se ** 2), z = (f - a.temu) / se, ok = Math.abs(z) < 3.3 && Math.abs(q - a.acak) < .35; if (!ok) gagal++;
  console.log(JSON.stringify(a.P), 'temu', f.toFixed(2), 'vs', a.temu.toFixed(2), 'acak', q.toFixed(2), 'vs', a.acak.toFixed(2), 'z', z.toFixed(1), ok ? 'OK' : 'BEDA'); }
if (gagal) process.exit(1);
